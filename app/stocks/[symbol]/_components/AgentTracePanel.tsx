"use client";

import { useEffect, useMemo, useState } from "react";
import { Play, Pause, SkipForward, RotateCcw, Sparkles, AlertTriangle } from "lucide-react";
import { useAgentTrace, type GraphNodeName, type NodeTraceState, type TraceMode } from "@/app/hooks/useAgentTrace";
import AgentGraphDiagram from "./AgentGraphDiagram";

export default function AgentTracePanel({ symbol }: { symbol: string }) {
  const [question, setQuestion] = useState("");
  const [selectedNode, setSelectedNode] = useState<GraphNodeName | null>(null);
  const [mode, setMode] = useState<TraceMode>("classic");
  const {
    nodes,
    revealedUpTo,
    serverStepsArrived,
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
  } = useAgentTrace(mode);

  // Auto-follow the most recently revealed node unless the user has clicked one themselves.
  const lastRevealedNode = nodes.filter((n) => n.status !== "pending").slice(-1)[0]?.node ?? null;
  const effectiveSelected = selectedNode ?? lastRevealedNode;

  useEffect(() => {
    // Reset the manual selection whenever a fresh run starts.
    if (!isStreaming && revealedUpTo === 0) setSelectedNode(null);
  }, [isStreaming, revealedUpTo]);

  const selectedState = useMemo(
    () => nodes.find((n) => n.node === effectiveSelected) ?? null,
    [nodes, effectiveSelected]
  );

  const allRevealed = revealedUpTo >= serverStepsArrived && streamDone;

  const handleAsk = () => {
    if (!question.trim() || isStreaming) return;
    setSelectedNode(null);
    ask(symbol, question.trim());
  };

  const handleModeChange = (next: TraceMode) => {
    if (isStreaming || next === mode) return;
    reset();
    setSelectedNode(null);
    setMode(next);
  };

  const started = serverStepsArrived > 0 || isStreaming || streamDone;

  return (
    <section className="rounded-lg border border-[var(--border)] bg-[var(--bg-primary)] p-5 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles size={18} className="text-[var(--accent)]" />
          <h2 className="text-sm font-semibold tracking-wide uppercase text-[var(--text-primary)]">
            Agent Trace
          </h2>
        </div>
        <div className="flex rounded-md border border-[var(--border)] p-0.5 text-xs">
          <button
            onClick={() => handleModeChange("classic")}
            disabled={isStreaming}
            className={`rounded px-3 py-1 font-medium transition-colors disabled:opacity-50 ${
              mode === "classic" ? "bg-[var(--accent)] text-white" : "text-[var(--text-secondary)]"
            }`}
          >
            Classic
          </button>
          <button
            onClick={() => handleModeChange("desk")}
            disabled={isStreaming}
            className={`rounded px-3 py-1 font-medium transition-colors disabled:opacity-50 ${
              mode === "desk" ? "bg-[var(--accent)] text-white" : "text-[var(--text-secondary)]"
            }`}
            title="Three parallel analysts (technical/fundamental/news) + researcher + skeptic"
          >
            Research Desk
          </button>
        </div>
      </div>

      <div className="flex gap-2">
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAsk()}
          placeholder={`Ask about ${symbol}'s recent price action...`}
          disabled={isStreaming}
          className="flex-1 rounded-md border border-[var(--border)] bg-[var(--bg-secondary)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] disabled:opacity-60"
        />
        <button
          onClick={handleAsk}
          disabled={isStreaming || !question.trim()}
          className="rounded-md bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          {isStreaming ? "Running…" : "Ask"}
        </button>
      </div>

      {started && (
        <>
          <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-secondary)]">
            <div className="flex items-center gap-1">
              <button
                onClick={isPlaying ? pause : play}
                disabled={!started}
                className="inline-flex items-center justify-center rounded-md border border-[var(--border)] p-1.5 hover:bg-[var(--bg-secondary)]"
                title={isPlaying ? "Pause reveal" : "Play reveal"}
              >
                {isPlaying ? <Pause size={14} /> : <Play size={14} />}
              </button>
              <button
                onClick={step}
                className="inline-flex items-center justify-center rounded-md border border-[var(--border)] p-1.5 hover:bg-[var(--bg-secondary)]"
                title="Step one node forward"
              >
                <SkipForward size={14} />
              </button>
              <button
                onClick={reset}
                className="inline-flex items-center justify-center rounded-md border border-[var(--border)] p-1.5 hover:bg-[var(--bg-secondary)]"
                title="Reset"
              >
                <RotateCcw size={14} />
              </button>
            </div>
            <span>
              Server already computed <strong className="text-[var(--text-primary)]">{serverStepsArrived}</strong> step{serverStepsArrived === 1 ? "" : "s"}
              {isStreaming && " (still running)"}
            </span>
            <span>
              · Showing step <strong className="text-[var(--text-primary)]">{Math.min(revealedUpTo, serverStepsArrived)}</strong> of {serverStepsArrived}
            </span>
            <span className="italic">
              Pause freezes only what you&apos;re shown — the agent itself runs at full speed on the server.
            </span>
          </div>

          <AgentGraphDiagram nodes={nodes} selectedNode={effectiveSelected} onSelect={setSelectedNode} mode={mode} />

          {selectedState && (
            <NodeDetails state={selectedState} />
          )}

          {error && (
            <div className="flex items-center gap-2 rounded-md border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-400">
              <AlertTriangle size={16} />
              {error}
            </div>
          )}

          {allRevealed && finalAnswer && (
            <FinalAnswer result={finalAnswer} />
          )}
        </>
      )}
    </section>
  );
}

function NodeDetails({ state }: { state: NodeTraceState }) {
  const { node, output, status } = state;

  return (
    <div className="rounded-md border border-[var(--border)] bg-[var(--bg-secondary)] p-4 space-y-2">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-[var(--text-primary)]">{node}</h3>
        <span className="text-xs text-[var(--text-secondary)] uppercase">{status}</span>
      </div>
      {status === "pending" && (
        <p className="text-xs italic text-[var(--text-secondary)]">Not reached yet.</p>
      )}
      {status !== "pending" && output && renderNodeOutput(node, output)}
    </div>
  );
}

function renderNodeOutput(node: GraphNodeName, output: Record<string, unknown>) {
  switch (node) {
    case "fetch_news":
    case "widen_news_window": {
      const articles = Array.isArray(output.articles) ? output.articles : [];
      const metadata = output.news_metadata as Record<string, unknown> | undefined;
      return (
        <div className="text-sm text-[var(--text-primary)] space-y-1">
          <div>Article count: <strong>{articles.length}</strong></div>
          {metadata && (
            <pre className="mt-1 overflow-x-auto rounded bg-black/20 p-2 text-xs">{JSON.stringify(metadata, null, 2)}</pre>
          )}
        </div>
      );
    }
    case "fetch_market": {
      const priceMove = output.price_move;
      return <pre className="overflow-x-auto rounded bg-black/20 p-2 text-xs">{JSON.stringify(priceMove, null, 2)}</pre>;
    }
    case "score_events": {
      const scored = Array.isArray(output.scored_events) ? output.scored_events : [];
      if (!scored.length) return <p className="text-xs italic text-[var(--text-secondary)]">No scored events.</p>;
      return (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-[var(--text-secondary)]">
              <tr>
                <th className="pr-3 py-1">Title</th>
                <th className="pr-3 py-1">Impact</th>
                <th className="pr-3 py-1">Relevance</th>
                <th className="pr-3 py-1">Sentiment</th>
              </tr>
            </thead>
            <tbody>
              {scored.slice(0, 10).map((ev: any, i: number) => (
                <tr key={i} className="border-t border-[var(--border)]">
                  <td className="pr-3 py-1 max-w-[260px] truncate">{ev.title ?? "—"}</td>
                  <td className="pr-3 py-1">{fmt(ev.impact_score)}</td>
                  <td className="pr-3 py-1">{fmt(ev.question_relevance_score)}</td>
                  <td className="pr-3 py-1">{fmt(ev.finbert_sentiment_score)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
    case "rank_and_filter": {
      const ranked = Array.isArray(output.ranked_events) ? output.ranked_events : [];
      if (!ranked.length) return <p className="text-xs italic text-[var(--text-secondary)]">No ranked events.</p>;
      return (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-[var(--text-secondary)]">
              <tr>
                <th className="pr-3 py-1">ID</th>
                <th className="pr-3 py-1">Title</th>
                <th className="pr-3 py-1">Impact</th>
                <th className="pr-3 py-1">Relevance</th>
              </tr>
            </thead>
            <tbody>
              {ranked.map((ev: any, i: number) => (
                <tr key={i} className="border-t border-[var(--border)]">
                  <td className="pr-3 py-1">{ev.short_id ?? i}</td>
                  <td className="pr-3 py-1 max-w-[260px] truncate">{ev.title ?? "—"}</td>
                  <td className="pr-3 py-1">{fmt(ev.impact_score ?? ev.impact)}</td>
                  <td className="pr-3 py-1">{fmt(ev.question_relevance_score ?? ev.relevance)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
    case "synthesize_answer": {
      return (
        <div className="space-y-1 text-sm text-[var(--text-primary)]">
          {output.llm_provider != null && (
            <div className="text-xs text-[var(--text-secondary)]">Provider: {String(output.llm_provider)}</div>
          )}
          <p className="whitespace-pre-wrap">{String(output.answer ?? "—")}</p>
        </div>
      );
    }
    case "verify_answer": {
      return (
        <div className="flex flex-wrap gap-2 text-xs">
          <Badge label={`citation_ok: ${String(output.citation_ok ?? "—")}`} />
          <Badge label={`low_confidence: ${String(output.low_confidence ?? "—")}`} tone={output.low_confidence ? "warn" : "default"} />
          <Badge label={`status: ${String(output.status ?? "—")}`} />
        </div>
      );
    }
    case "technical_analyst":
    case "fundamental_analyst":
    case "news_analyst": {
      const reports = (output.reports ?? {}) as Record<string, { findings?: { claim: string; evidence_ids: string[] }[]; gaps?: string[] }>;
      const key = Object.keys(reports)[0];
      const report = key ? reports[key] : undefined;
      const evidence = (output.evidence ?? {}) as Record<string, unknown>;
      return (
        <div className="space-y-2 text-sm text-[var(--text-primary)]">
          {report?.findings?.length ? (
            <ul className="list-disc space-y-1 pl-4">
              {report.findings.map((f, i) => (
                <li key={i}>
                  {f.claim}{" "}
                  <span className="text-xs text-[var(--text-secondary)]">({f.evidence_ids.join(", ") || "no evidence"})</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs italic text-[var(--text-secondary)]">No findings.</p>
          )}
          {!!report?.gaps?.length && (
            <div className="text-xs text-amber-500">Gaps: {report.gaps.join("; ")}</div>
          )}
          {Object.keys(evidence).length > 0 && (
            <details className="text-xs text-[var(--text-secondary)]">
              <summary className="cursor-pointer">Evidence ({Object.keys(evidence).join(", ")})</summary>
              <pre className="mt-1 overflow-x-auto rounded bg-black/20 p-2">{JSON.stringify(evidence, null, 2)}</pre>
            </details>
          )}
        </div>
      );
    }
    case "researcher": {
      const draft = (output.draft ?? {}) as Record<string, unknown>;
      return (
        <div className="space-y-1 text-sm text-[var(--text-primary)]">
          <div className="text-xs text-[var(--text-secondary)]">Revision #{String(output.revisions ?? "—")}</div>
          <pre className="overflow-x-auto rounded bg-black/20 p-2 text-xs">{JSON.stringify(draft, null, 2)}</pre>
        </div>
      );
    }
    case "verify_draft": {
      const errors = Array.isArray(output.check_errors) ? (output.check_errors as string[]) : [];
      if (!errors.length) return <Badge label="no deterministic errors" />;
      return (
        <ul className="list-disc space-y-1 pl-4 text-xs text-amber-500">
          {errors.map((e, i) => (
            <li key={i}>{e}</li>
          ))}
        </ul>
      );
    }
    case "skeptic": {
      const review = (output.review ?? {}) as { approved?: boolean; problems?: string[] };
      return (
        <div className="flex flex-col gap-2 text-xs">
          <Badge label={`approved: ${String(review.approved ?? "—")}`} tone={review.approved === false ? "warn" : "default"} />
          {!!review.problems?.length && (
            <ul className="list-disc space-y-1 pl-4 text-amber-500">
              {review.problems.map((p, i) => (
                <li key={i}>{p}</li>
              ))}
            </ul>
          )}
        </div>
      );
    }
    case "finalize": {
      return (
        <div className="flex flex-wrap gap-2 text-xs">
          <Badge label={`desk_status: ${String(output.desk_status ?? "—")}`} />
          <Badge label={`low_confidence: ${String(output.low_confidence ?? "—")}`} tone={output.low_confidence ? "warn" : "default"} />
        </div>
      );
    }
    default:
      return <pre className="overflow-x-auto rounded bg-black/20 p-2 text-xs">{JSON.stringify(output, null, 2)}</pre>;
  }
}

function Badge({ label, tone = "default" }: { label: string; tone?: "default" | "warn" }) {
  return (
    <span
      className={`rounded-full px-2.5 py-1 font-medium ${
        tone === "warn" ? "bg-amber-500/15 text-amber-500" : "bg-[var(--bg-primary)] text-[var(--text-secondary)] border border-[var(--border)]"
      }`}
    >
      {label}
    </span>
  );
}

function fmt(v: unknown) {
  if (typeof v === "number") return v.toFixed(2);
  return v == null ? "—" : String(v);
}

function FinalAnswer({ result }: { result: any }) {
  return (
    <div className="rounded-md border border-[var(--accent)]/40 bg-[var(--accent)]/5 p-4 space-y-2">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-[var(--text-primary)]">Final Answer</h3>
        {result.low_confidence && <Badge label="Low confidence" tone="warn" />}
      </div>
      <p className="text-sm text-[var(--text-primary)] whitespace-pre-wrap">{result.answer ?? "No answer produced."}</p>
      <div className="text-xs text-[var(--text-secondary)]">
        {result.llm_provider && <span>Provider: {result.llm_provider} · </span>}
        Status: {result.desk_status ?? result.status}
        {result.revisions != null && <span> · Revisions: {result.revisions}</span>}
      </div>
    </div>
  );
}
