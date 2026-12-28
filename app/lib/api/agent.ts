import { API_BASE_URL } from "./client";

export interface AgentAskResult {
  success: boolean;
  symbol: string;
  question: string;
  answer: string | null;
  status: string;
  low_confidence: boolean;
  price_move: Record<string, unknown> | null;
  ranked_events: unknown[] | null;
  article_count: number;
  news_window_days: number;
  widen_attempts: number;
  synth_attempts: number;
  llm_provider: string | null;
  thresholds_applied: Record<string, unknown> | null;
  error: string | null;
}

export interface DeskAskResult extends AgentAskResult {
  reports: Record<string, { findings: { claim: string; evidence_ids: string[] }[]; gaps: string[] }> | null;
  evidence: Record<string, unknown> | null;
  draft: Record<string, unknown> | null;
  check_errors: string[] | null;
  review: { approved: boolean; problems: string[] } | null;
  revisions: number | null;
  desk_status: string | null;
}

export type AgentStreamEvent =
  | { type: "node"; node: string; output: Record<string, unknown> }
  | { type: "done"; result: AgentAskResult }
  | { type: "error"; message: string };

export type DeskStreamEvent =
  | { type: "node"; node: string; output: Record<string, unknown> }
  | { type: "done"; result: DeskAskResult }
  | { type: "error"; message: string };

async function streamSSE<TEvent>(
  path: string,
  params: { symbol: string; question: string; days?: number },
  onEvent: (event: TEvent) => void,
  signal: AbortSignal
): Promise<void> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
    signal,
  });

  if (!res.ok || !res.body) {
    throw new Error(`Agent stream request failed: HTTP ${res.status}`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const events = buffer.split("\n\n");
    buffer = events.pop() ?? "";

    for (const rawEvent of events) {
      const line = rawEvent.split("\n").find((l) => l.startsWith("data: "));
      if (!line) continue;
      const jsonText = line.slice("data: ".length);
      try {
        onEvent(JSON.parse(jsonText) as TEvent);
      } catch {
        // Malformed chunk (shouldn't happen) — skip rather than crash the stream.
      }
    }
  }
}

/**
 * Streams a /ask/stream run over SSE-shaped chunks. Not EventSource-based: EventSource
 * cannot send a POST body, so this reads the fetch body stream directly.
 */
export async function streamAsk(
  params: { symbol: string; question: string; days?: number },
  onEvent: (event: AgentStreamEvent) => void,
  signal: AbortSignal
): Promise<void> {
  return streamSSE<AgentStreamEvent>("/ask/stream", params, onEvent, signal);
}

/**
 * Streams a /ask/desk/stream run: the multi-agent research desk (parallel technical,
 * fundamental and news analysts, a researcher, a deterministic verify check, an LLM
 * skeptic with one retry, then finalize). Same event shape as streamAsk.
 */
export async function streamAskDesk(
  params: { symbol: string; question: string; days?: number },
  onEvent: (event: DeskStreamEvent) => void,
  signal: AbortSignal
): Promise<void> {
  return streamSSE<DeskStreamEvent>("/ask/desk/stream", params, onEvent, signal);
}
