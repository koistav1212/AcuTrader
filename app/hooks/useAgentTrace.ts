import { useCallback, useEffect, useRef, useState } from "react";
import {
  streamAsk,
  streamAskDesk,
  type AgentAskResult,
  type AgentStreamEvent,
  type DeskAskResult,
  type DeskStreamEvent,
} from "@/app/lib/api/agent";

export type TraceMode = "classic" | "desk";

// Must match the node order in agent/src/acutrader_agent/graph/builder.py's build_graph() exactly.
export const CLASSIC_NODE_ORDER = [
  "fetch_news",
  "widen_news_window",
  "fetch_market",
  "score_events",
  "rank_and_filter",
  "synthesize_answer",
  "verify_answer",
] as const;

// Must match build_desk_graph() exactly: three analysts run in parallel (a real LangGraph
// fan-out/fan-in superstep, not a fixed order), then researcher -> verify_draft -> skeptic,
// which can loop back to researcher once before finalize.
export const DESK_NODE_ORDER = [
  "fetch_news",
  "widen_news_window",
  "fetch_market",
  "score_events",
  "rank_and_filter",
  "technical_analyst",
  "fundamental_analyst",
  "news_analyst",
  "researcher",
  "verify_draft",
  "skeptic",
  "finalize",
] as const;

/** Backwards-compatible alias: existing imports of GRAPH_NODE_ORDER keep working. */
export const GRAPH_NODE_ORDER = CLASSIC_NODE_ORDER;

export type ClassicNodeName = (typeof CLASSIC_NODE_ORDER)[number];
export type DeskNodeName = (typeof DESK_NODE_ORDER)[number];
export type GraphNodeName = ClassicNodeName | DeskNodeName;

export type NodeStatus = "pending" | "running" | "done";

export interface NodeTraceState {
  node: GraphNodeName;
  status: NodeStatus;
  output?: Record<string, unknown>;
  startedAt?: number;
  finishedAt?: number;
  /** How many times this node has run (conditional edges can revisit a node). */
  runCount: number;
}

interface QueuedNodeEvent {
  node: GraphNodeName;
  output: Record<string, unknown>;
  arrivedAt: number;
}

const REVEAL_INTERVAL_MS = 1500;

function initialNodes(nodeOrder: readonly GraphNodeName[]): NodeTraceState[] {
  return nodeOrder.map((node) => ({ node, status: "pending", runCount: 0 }));
}

export function useAgentTrace(mode: TraceMode = "classic") {
  const nodeOrder: readonly GraphNodeName[] = mode === "desk" ? DESK_NODE_ORDER : CLASSIC_NODE_ORDER;

  const [queue, setQueue] = useState<QueuedNodeEvent[]>([]);
  const [revealedUpTo, setRevealedUpTo] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isStreaming, setIsStreaming] = useState(false);
  const [finalAnswer, setFinalAnswer] = useState<AgentAskResult | DeskAskResult | null>(null);
  const [streamDone, setStreamDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const nodes = buildNodeStates(queue, revealedUpTo, nodeOrder);

  // Auto-advance the reveal pointer while playing, at a fixed pace, never faster than
  // the real events that have actually arrived over the wire. Read the queue via a ref
  // so the interval always sees the latest length without having to be recreated.
  const queueRef = useRef(queue);
  queueRef.current = queue;
  useEffect(() => {
    if (!isPlaying) return;
    intervalRef.current = setInterval(() => {
      setRevealedUpTo((prev) => (prev < queueRef.current.length ? prev + 1 : prev));
    }, REVEAL_INTERVAL_MS);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isPlaying]);

  const reset = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setQueue([]);
    setRevealedUpTo(0);
    setIsPlaying(true);
    setIsStreaming(false);
    setFinalAnswer(null);
    setStreamDone(false);
    setError(null);
  }, []);

  const ask = useCallback(
    async (symbol: string, question: string, days?: number) => {
      reset();
      setIsStreaming(true);

      const controller = new AbortController();
      abortRef.current = controller;

      const onEvent = (event: AgentStreamEvent | DeskStreamEvent) => {
        if (event.type === "node") {
          if (!event.node) return;
          setQueue((prev) => [
            ...prev,
            {
              node: event.node as GraphNodeName,
              output: event.output || {},
              arrivedAt: Date.now(),
            },
          ]);
        } else if (event.type === "done") {
          setFinalAnswer(event.result);
          setStreamDone(true);
        } else if (event.type === "error") {
          setError(event.message);
        }
      };

      try {
        if (mode === "desk") {
          await streamAskDesk({ symbol, question, days }, onEvent, controller.signal);
        } else {
          await streamAsk({ symbol, question, days }, onEvent, controller.signal);
        }
      } catch (e: any) {
        if (e?.name !== "AbortError") {
          setError(e?.message || "Agent stream failed");
        }
      } finally {
        setIsStreaming(false);
      }
    },
    [reset, mode]
  );

  const play = useCallback(() => setIsPlaying(true), []);
  const pause = useCallback(() => setIsPlaying(false), []);
  const step = useCallback(() => {
    setIsPlaying(false);
    setRevealedUpTo((prev) => (prev < queueRef.current.length ? prev + 1 : prev));
  }, []);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  return {
    nodes,
    revealedUpTo,
    serverStepsArrived: queue.length,
    isPlaying,
    isStreaming,
    streamDone,
    finalAnswer,
    error,
    ask,
    play,
    pause,
    step,
    reset,
  };
}

function buildNodeStates(
  queue: QueuedNodeEvent[],
  revealedUpTo: number,
  nodeOrder: readonly GraphNodeName[]
): NodeTraceState[] {
  const states = new Map<GraphNodeName, NodeTraceState>(
    nodeOrder.map((node) => [node, { node, status: "pending", runCount: 0 }])
  );

  const revealed = queue.slice(0, revealedUpTo);
  revealed.forEach((event, idx) => {
    const existing = states.get(event.node) ?? { node: event.node, status: "pending", runCount: 0 };
    states.set(event.node, {
      node: event.node,
      status: "done",
      output: event.output,
      startedAt: existing.startedAt ?? event.arrivedAt,
      finishedAt: event.arrivedAt,
      runCount: existing.runCount + 1,
    });
  });

  // The "currently running" node is a UI nicety: between reveals, show the next
  // not-yet-revealed-but-already-arrived node as running so the diagram feels live
  // while paused/stepping rather than jumping straight from pending to done.
  if (revealedUpTo < queue.length) {
    const next = queue[revealedUpTo];
    const existing = states.get(next.node);
    if (existing && existing.status !== "done") {
      states.set(next.node, { ...existing, status: "running" });
    }
  }

  return nodeOrder.map((node) => states.get(node)!);
}
