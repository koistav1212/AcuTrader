"use client";

import React from "react";

/**
 * Hand-built SVG diagrams for the architecture detail section.
 * Colors are pulled from the live theme via `currentColor` + Tailwind's
 * text-color utilities, so a single component works in light or dark mode.
 */

function Arrow({
  x1, y1, x2, y2, dashed = false, className = "text-border",
}: { x1: number; y1: number; x2: number; y2: number; dashed?: boolean; className?: string }) {
  return (
    <line
      x1={x1} y1={y1} x2={x2} y2={y2}
      stroke="currentColor"
      strokeWidth={1.5}
      strokeDasharray={dashed ? "4 4" : undefined}
      markerEnd="url(#arrowhead)"
      className={className}
    />
  );
}

function ArrowDefs() {
  return (
    <defs>
      <marker id="arrowhead" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
        <path d="M0,0 L6,3 L0,6 Z" className="fill-muted" />
      </marker>
    </defs>
  );
}

function NodeBox({
  x, y, w, h, title, subtitle, dashed = false, accent = false, size = "md",
}: {
  x: number; y: number; w: number; h: number;
  title: string; subtitle?: string;
  dashed?: boolean; accent?: boolean; size?: "sm" | "md";
}) {
  const titleSize = size === "sm" ? 10 : 11;
  const subSize = size === "sm" ? 8.5 : 9.5;
  return (
    <g>
      <rect
        x={x} y={y} width={w} height={h}
        rx={2}
        className="fill-surface text-border"
        stroke="currentColor"
        strokeWidth={accent ? 1.5 : 1}
        strokeDasharray={dashed ? "4 3" : undefined}
      />
      <text
        x={x + w / 2}
        y={subtitle ? y + h / 2 - 5 : y + h / 2 + 4}
        textAnchor="middle"
        fontSize={titleSize}
        fontFamily="var(--font-inter), sans-serif"
        fontWeight={700}
        letterSpacing="0.03em"
        className={accent ? "fill-accent" : "fill-text"}
      >
        {title}
      </text>
      {subtitle && (
        <text
          x={x + w / 2}
          y={y + h / 2 + 11}
          textAnchor="middle"
          fontSize={subSize}
          fontFamily="var(--font-inter), sans-serif"
          className="fill-muted"
        >
          {subtitle}
        </text>
      )}
    </g>
  );
}

function Pill({ x, y, w, h, label }: { x: number; y: number; w: number; h: number; label: string }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={h / 2} className="fill-text" />
      <text
        x={x + w / 2}
        y={y + h / 2 + 4}
        textAnchor="middle"
        fontSize={10}
        fontFamily="var(--font-inter), sans-serif"
        fontWeight={700}
        letterSpacing="0.08em"
        className="fill-surface"
      >
        {label}
      </text>
    </g>
  );
}

function Label({ x, y, text, className = "fill-muted", anchor = "middle" }: { x: number; y: number; text: string; className?: string; anchor?: "start" | "middle" | "end" }) {
  return (
    <text
      x={x} y={y}
      textAnchor={anchor}
      fontSize={9}
      fontFamily="var(--font-inter), sans-serif"
      letterSpacing="0.05em"
      className={className}
    >
      {text}
    </text>
  );
}

/* ----------------------------------------------------------------------- */
/* Diagram 1: system / services                                            */
/* ----------------------------------------------------------------------- */

const SOURCES = ["Twelve Data", "Yahoo Finance", "Finnhub / FMP", "SEC EDGAR", "Tavily News"];

export function SystemDiagram() {
  const colX = 330;
  const colW = 260;

  return (
    <svg viewBox="0 0 900 430" className="h-auto w-full" role="img" aria-label="System architecture diagram">
      <ArrowDefs />

      {/* data sources cluster */}
      {SOURCES.map((s, i) => {
        const y = 24 + i * 40;
        return (
          <g key={s}>
            <rect x={20} y={y} width={190} height={28} rx={14} className="fill-surface text-border" stroke="currentColor" strokeWidth={1} />
            <text x={115} y={y + 18} textAnchor="middle" fontSize={9} fontFamily="var(--font-inter), sans-serif" className="fill-muted">{s}</text>
            <Arrow x1={210} y1={y + 14} x2={colX - 6} y2={168} dashed className="text-border" />
          </g>
        );
      })}
      <Label x={115} y={14} text="DATA SOURCES" className="fill-muted" />

      {/* main vertical chain */}
      <NodeBox x={colX} y={20} w={colW} h={66} title="BROWSER · :3000" subtitle="Next.js — stock pages, Agent Trace panel" />
      <Arrow x1={colX + colW / 2} y1={86} x2={colX + colW / 2} y2={128} />

      <NodeBox x={colX} y={128} w={colW} h={66} title="BACKEND · :4000" subtitle="Express — aggregates data, proxies stream" />
      <Arrow x1={colX + colW / 2} y1={194} x2={colX + colW / 2} y2={236} />

      <NodeBox x={colX - 10} y={236} w={colW + 20} h={72} title="AGENT SERVICE · :8100" subtitle="FastAPI + LangGraph — runs the desk graph" accent />

      {/* LLM routing chain, branching right from agent service */}
      <Arrow x1={colX + colW + 10} y1={272} x2={660} y2={272} />
      <Label x={752} y={262} text="LLM ROUTING — ANY FAILURE → NEXT" className="fill-muted" />

      <NodeBox x={660} y={290} w={180} h={40} title="GROQ" subtitle="openai/gpt-oss-20b" size="sm" />
      <Arrow x1={750} y1={330} x2={750} y2={360} dashed />
      <NodeBox x={660} y={360} w={180} h={40} title="OPENROUTER" subtitle="gemma-4-31b (free)" size="sm" />
      <Arrow x1={750} y1={400} x2={750} y2={430 - 42} dashed />

      {/* local fallback, below agent service */}
      <Arrow x1={colX + colW / 2 - 40} y1={308} x2={colX + colW / 2 - 40} y2={372} dashed className="text-border" />
      <NodeBox x={colX - 10 + 10} y={372} w={colW} h={44} title="OLLAMA · :11434 (LOCAL)" subtitle="Last resort — 3 parallel slots, 8–43s" size="sm" dashed />
    </svg>
  );
}

/* ----------------------------------------------------------------------- */
/* Diagram 2: research pipeline / agent graph                              */
/* ----------------------------------------------------------------------- */

export function PipelineDiagram() {
  const cx = 410; // chain centerline
  const w = 260;

  const chain = [
    { key: "fetch_news", title: "FETCH NEWS", y: 88 },
    { key: "fetch_market", title: "FETCH MARKET", y: 240 },
    { key: "score_rank", title: "SCORE & RANK EVENTS", subtitle: "MiniLM + FinBERT · top 8, impact ≥ 0.3", y: 316, dashed: true },
  ];

  const analystY = 410;
  const analystW = 220;
  const analysts = [
    { title: "TECHNICAL ANALYST", x: cx - analystW * 1.5 - 20 },
    { title: "FUNDAMENTAL ANALYST", x: cx - analystW / 2 },
    { title: "NEWS ANALYST", x: cx + analystW / 2 + 20 },
  ];

  return (
    <svg viewBox="0 0 820 860" className="h-auto w-full" role="img" aria-label="Agent graph / research pipeline diagram">
      <ArrowDefs />

      <Pill x={cx - 50} y={16} w={100} h={30} label="START" />
      <Arrow x1={cx} y1={46} x2={cx} y2={86} />

      <NodeBox x={cx - w / 2} y={88} w={w} h={54} title="FETCH NEWS" />
      <Arrow x1={cx} y1={142} x2={cx} y2={166} />

      {/* conditional branch: widen news window */}
      <Arrow x1={cx + w / 2} y1={160} x2={cx + w / 2 + 160} y2={160} dashed />
      <NodeBox x={cx + w / 2 + 20} y={136} w={200} h={48} title="WIDEN WINDOW" subtitle="if < 3 articles, 7→30 days" dashed size="sm" />
      <Arrow x1={cx + w / 2 + 120} y1={184} x2={cx + w / 2 + 120} y2={210} dashed />
      <Arrow x1={cx + w / 2 + 120} y1={210} x2={cx} y2={210} dashed />

      <Arrow x1={cx} y1={166} x2={cx} y2={238} />

      <NodeBox x={cx - w / 2} y={240} w={w} h={54} title="FETCH MARKET" />
      <Arrow x1={cx} y1={294} x2={cx} y2={314} />

      <NodeBox x={cx - (w + 20) / 2} y={316} w={w + 20} h={60} title="SCORE & RANK EVENTS" subtitle="MiniLM + FinBERT · top 8, impact ≥ 0.3" dashed />
      <Arrow x1={cx} y1={376} x2={cx} y2={400} />

      {/* fan-out to three parallel analysts */}
      {analysts.map((a) => (
        <Arrow key={a.title} x1={cx} y1={400} x2={a.x + analystW / 2} y2={analystY - 6} />
      ))}

      {analysts.map((a) => (
        <NodeBox key={a.title} x={a.x} y={analystY} w={analystW} h={58} title={a.title} />
      ))}

      {/* converge to researcher */}
      {analysts.map((a) => (
        <Arrow key={`${a.title}-down`} x1={a.x + analystW / 2} y1={analystY + 58} x2={cx} y2={analystY + 80} />
      ))}

      <NodeBox x={cx - w / 2} y={analystY + 82} w={w} h={58} title="RESEARCHER" subtitle="combines all three reports into one thesis" accent />
      <Arrow x1={cx} y1={analystY + 140} x2={cx} y2={analystY + 162} />

      <NodeBox x={cx - w / 2} y={analystY + 164} w={w} h={48} title="VERIFY_DRAFT" subtitle="deterministic — date-aware parsing" dashed />
      <Arrow x1={cx} y1={analystY + 212} x2={cx} y2={analystY + 234} />

      <NodeBox x={cx - w / 2} y={analystY + 236} w={w} h={54} title="SKEPTIC" subtitle="opens every citation, checks numbers & dates" accent />

      {/* loop back to researcher */}
      <path
        d={`M ${cx + w / 2} ${analystY + 263} C ${cx + w / 2 + 110} ${analystY + 263}, ${cx + w / 2 + 110} ${analystY + 111}, ${cx + w / 2} ${analystY + 111}`}
        fill="none" stroke="currentColor" strokeWidth={1.5} strokeDasharray="4 4" markerEnd="url(#arrowhead)"
        className="text-border"
      />
      <Label x={cx + w / 2 + 70} y={analystY + 186} text="≤ 2 REVISIONS" className="fill-muted" />

      <Arrow x1={cx} y1={analystY + 290} x2={cx} y2={analystY + 312} />
      <NodeBox x={cx - w / 2} y={analystY + 314} w={w} h={48} title="FINALIZE" subtitle="deterministic — builds the final payload" dashed />
      <Arrow x1={cx} y1={analystY + 362} x2={cx} y2={analystY + 384} />

      <Pill x={cx - 140} y={analystY + 386} w={280} h={44} label="EVIDENCE-BACKED ANSWER" />
    </svg>
  );
}
