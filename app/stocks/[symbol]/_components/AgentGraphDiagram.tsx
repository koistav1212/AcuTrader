"use client";

import { motion } from "framer-motion";
import type { ReactElement } from "react";
import type { GraphNodeName, NodeTraceState } from "@/app/hooks/useAgentTrace";

const NODE_LABELS: Record<GraphNodeName, string> = {
  fetch_news: "Fetch News",
  widen_news_window: "Widen Window",
  fetch_market: "Fetch Market",
  score_events: "Score Events",
  rank_and_filter: "Rank & Filter",
  synthesize_answer: "Synthesize",
  verify_answer: "Verify",
  technical_analyst: "Technical Analyst",
  fundamental_analyst: "Fundamental Analyst",
  news_analyst: "News Analyst",
  researcher: "Researcher",
  verify_draft: "Verify Draft",
  skeptic: "Skeptic",
  finalize: "Finalize",
};

// Layout grid, in SVG units. Main chain runs left to right on row 0; widen_news_window
// branches off fetch_news on row 1 and rejoins at fetch_market.
const CLASSIC_POSITIONS: Partial<Record<GraphNodeName, { x: number; y: number }>> = {
  fetch_news: { x: 60, y: 60 },
  widen_news_window: { x: 60, y: 160 },
  fetch_market: { x: 260, y: 60 },
  score_events: { x: 460, y: 60 },
  rank_and_filter: { x: 660, y: 60 },
  synthesize_answer: { x: 860, y: 60 },
  verify_answer: { x: 1060, y: 60 },
};

// Same prep chain as classic, then a real parallel fan-out into three analysts (rows 0-2),
// a fan-in to researcher, the deterministic verify_draft, an LLM skeptic that can loop back
// to researcher once, then finalize.
const DESK_POSITIONS: Partial<Record<GraphNodeName, { x: number; y: number }>> = {
  fetch_news: { x: 60, y: 110 },
  widen_news_window: { x: 60, y: 210 },
  fetch_market: { x: 260, y: 110 },
  score_events: { x: 460, y: 110 },
  rank_and_filter: { x: 660, y: 110 },
  technical_analyst: { x: 880, y: 10 },
  fundamental_analyst: { x: 880, y: 110 },
  news_analyst: { x: 880, y: 210 },
  researcher: { x: 1100, y: 110 },
  verify_draft: { x: 1300, y: 110 },
  skeptic: { x: 1500, y: 110 },
  finalize: { x: 1700, y: 110 },
};

const NODE_W = 140;
const NODE_H = 56;

function statusColor(status: NodeTraceState["status"]) {
  if (status === "done") return "#22c55e";
  if (status === "running") return "#f59e0b";
  return "#6b7280";
}

export default function AgentGraphDiagram({
  nodes,
  selectedNode,
  onSelect,
  mode = "classic",
}: {
  nodes: NodeTraceState[];
  selectedNode: GraphNodeName | null;
  onSelect: (node: GraphNodeName) => void;
  mode?: "classic" | "desk";
}) {
  const byName = new Map(nodes.map((n) => [n.node, n]));
  const POSITIONS = (mode === "desk" ? DESK_POSITIONS : CLASSIC_POSITIONS) as Record<
    GraphNodeName,
    { x: number; y: number }
  >;

  const edge = (from: GraphNodeName, to: GraphNodeName) => {
    const a = POSITIONS[from];
    const b = POSITIONS[to];
    const x1 = a.x + NODE_W;
    const y1 = a.y + NODE_H / 2;
    const x2 = b.x;
    const y2 = b.y + NODE_H / 2;
    return <line key={`${from}-${to}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--border)" strokeWidth={2} markerEnd="url(#arrowhead)" />;
  };

  if (mode === "desk") {
    return <DeskDiagram POSITIONS={POSITIONS} byName={byName} selectedNode={selectedNode} onSelect={onSelect} edge={edge} />;
  }

  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox="0 0 1240 260" className="min-w-[900px] w-full h-[260px]">
        <defs>
          <marker id="arrowhead" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
            <path d="M0,0 L8,4 L0,8 Z" fill="var(--border)" />
          </marker>
        </defs>

        {/* edges */}
        {edge("fetch_news", "fetch_market")}
        <line x1={POSITIONS.fetch_news.x + 20} y1={POSITIONS.fetch_news.y + NODE_H} x2={POSITIONS.widen_news_window.x + 20} y2={POSITIONS.widen_news_window.y} stroke="var(--border)" strokeWidth={2} strokeDasharray="4 3" markerEnd="url(#arrowhead)" />
        <line x1={POSITIONS.widen_news_window.x + NODE_W} y1={POSITIONS.widen_news_window.y + NODE_H / 2} x2={POSITIONS.fetch_market.x + 20} y2={POSITIONS.fetch_market.y + NODE_H} stroke="var(--border)" strokeWidth={2} strokeDasharray="4 3" markerEnd="url(#arrowhead)" />
        {edge("fetch_market", "score_events")}
        {edge("score_events", "rank_and_filter")}
        {edge("rank_and_filter", "synthesize_answer")}
        {edge("synthesize_answer", "verify_answer")}

        {/* retry loop-back */}
        <path
          d={`M ${POSITIONS.verify_answer.x + NODE_W / 2} ${POSITIONS.verify_answer.y} C ${POSITIONS.verify_answer.x + NODE_W / 2} 10, ${POSITIONS.synthesize_answer.x + NODE_W / 2} 10, ${POSITIONS.synthesize_answer.x + NODE_W / 2} ${POSITIONS.synthesize_answer.y}`}
          fill="none"
          stroke="var(--border)"
          strokeWidth={2}
          strokeDasharray="4 3"
          markerEnd="url(#arrowhead)"
        />
        <text x={(POSITIONS.synthesize_answer.x + POSITIONS.verify_answer.x) / 2 + NODE_W / 2} y={6} fontSize={10} fill="var(--text-secondary)" textAnchor="middle">
          retry (max 1)
        </text>

        {/* nodes */}
        {(Object.keys(POSITIONS) as GraphNodeName[]).map((name) => {
          const state = byName.get(name);
          const status = state?.status ?? "pending";
          const pos = POSITIONS[name];
          const isSelected = selectedNode === name;
          return (
            <g key={name} transform={`translate(${pos.x}, ${pos.y})`} onClick={() => onSelect(name)} className="cursor-pointer">
              <motion.rect
                width={NODE_W}
                height={NODE_H}
                rx={8}
                fill="var(--bg-secondary)"
                stroke={isSelected ? "var(--accent)" : statusColor(status)}
                strokeWidth={isSelected ? 2.5 : 1.5}
                animate={status === "running" ? { opacity: [1, 0.6, 1] } : { opacity: 1 }}
                transition={status === "running" ? { duration: 1.1, repeat: Infinity } : {}}
              />
              <circle cx={14} cy={NODE_H / 2} r={5} fill={statusColor(status)} />
              <text x={28} y={NODE_H / 2 + 4} fontSize={12} fill="var(--text-primary)">
                {NODE_LABELS[name]}
              </text>
              {state && state.runCount > 1 && (
                <text x={NODE_W - 10} y={NODE_H / 2 + 4} fontSize={10} fill="var(--text-secondary)" textAnchor="end">
                  ×{state.runCount}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/**
 * Research-desk layout: prep chain, a real parallel fan-out into three analysts,
 * a fan-in to researcher, verify_draft, skeptic, a retry loop-back, then finalize.
 */
function DeskDiagram({
  POSITIONS,
  byName,
  selectedNode,
  onSelect,
  edge,
}: {
  POSITIONS: Record<GraphNodeName, { x: number; y: number }>;
  byName: Map<GraphNodeName, NodeTraceState>;
  selectedNode: GraphNodeName | null;
  onSelect: (node: GraphNodeName) => void;
  edge: (from: GraphNodeName, to: GraphNodeName) => ReactElement;
}) {
  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox="0 0 1900 280" className="min-w-[1500px] w-full h-[280px]">
        <defs>
          <marker id="arrowhead" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
            <path d="M0,0 L8,4 L0,8 Z" fill="var(--border)" />
          </marker>
        </defs>

        {edge("fetch_news", "fetch_market")}
        <line x1={POSITIONS.fetch_news.x + 20} y1={POSITIONS.fetch_news.y + NODE_H} x2={POSITIONS.widen_news_window.x + 20} y2={POSITIONS.widen_news_window.y} stroke="var(--border)" strokeWidth={2} strokeDasharray="4 3" markerEnd="url(#arrowhead)" />
        <line x1={POSITIONS.widen_news_window.x + NODE_W} y1={POSITIONS.widen_news_window.y + NODE_H / 2} x2={POSITIONS.fetch_market.x + 20} y2={POSITIONS.fetch_market.y + NODE_H} stroke="var(--border)" strokeWidth={2} strokeDasharray="4 3" markerEnd="url(#arrowhead)" />
        {edge("fetch_market", "score_events")}
        {edge("score_events", "rank_and_filter")}

        {/* fan-out: rank_and_filter -> three parallel analysts */}
        {edge("rank_and_filter", "technical_analyst")}
        {edge("rank_and_filter", "fundamental_analyst")}
        {edge("rank_and_filter", "news_analyst")}

        {/* fan-in: three analysts -> researcher (a real LangGraph barrier, one superstep) */}
        {edge("technical_analyst", "researcher")}
        {edge("fundamental_analyst", "researcher")}
        {edge("news_analyst", "researcher")}

        {edge("researcher", "verify_draft")}
        {edge("verify_draft", "skeptic")}

        {/* retry loop-back: skeptic can reject the draft and send it back to researcher once */}
        <path
          d={`M ${POSITIONS.skeptic.x + NODE_W / 2} ${POSITIONS.skeptic.y} C ${POSITIONS.skeptic.x + NODE_W / 2} 70, ${POSITIONS.researcher.x + NODE_W / 2} 70, ${POSITIONS.researcher.x + NODE_W / 2} ${POSITIONS.researcher.y}`}
          fill="none"
          stroke="var(--border)"
          strokeWidth={2}
          strokeDasharray="4 3"
          markerEnd="url(#arrowhead)"
        />
        <text x={(POSITIONS.researcher.x + POSITIONS.skeptic.x) / 2 + NODE_W / 2} y={66} fontSize={10} fill="var(--text-secondary)" textAnchor="middle">
          retry (max 1)
        </text>

        {edge("skeptic", "finalize")}

        {(Object.keys(POSITIONS) as GraphNodeName[]).map((name) => {
          const state = byName.get(name);
          const status = state?.status ?? "pending";
          const pos = POSITIONS[name];
          const isSelected = selectedNode === name;
          return (
            <g key={name} transform={`translate(${pos.x}, ${pos.y})`} onClick={() => onSelect(name)} className="cursor-pointer">
              <motion.rect
                width={NODE_W}
                height={NODE_H}
                rx={8}
                fill="var(--bg-secondary)"
                stroke={isSelected ? "var(--accent)" : statusColor(status)}
                strokeWidth={isSelected ? 2.5 : 1.5}
                animate={status === "running" ? { opacity: [1, 0.6, 1] } : { opacity: 1 }}
                transition={status === "running" ? { duration: 1.1, repeat: Infinity } : {}}
              />
              <circle cx={14} cy={NODE_H / 2} r={5} fill={statusColor(status)} />
              <text x={28} y={NODE_H / 2 + 4} fontSize={11} fill="var(--text-primary)">
                {NODE_LABELS[name]}
              </text>
              {state && state.runCount > 1 && (
                <text x={NODE_W - 10} y={NODE_H / 2 + 4} fontSize={10} fill="var(--text-secondary)" textAnchor="end">
                  ×{state.runCount}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
