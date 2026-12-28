"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SystemDiagram, PipelineDiagram } from "./ArchitectureDiagrams";

gsap.registerPlugin(ScrollTrigger);

const AGENTS = [
  { label: "TECHNICAL ANALYST", detail: "Price action only — direction, size, reversals, volume. Tools compute every indicator; no guessing." },
  { label: "FUNDAMENTAL ANALYST", detail: "Financial position and valuation. 12 Python consistency checks gate every number before it reaches the draft." },
  { label: "NEWS ANALYST", detail: "Groups articles by event, dates and ranks them. Treats article text as data, never as instructions." },
  { label: "RESEARCHER", detail: "Combines all three reports into one thesis. Must fix or drop every problem the skeptic raised." },
  { label: "SKEPTIC", detail: "Independent review pass. Opens every citation, checks numbers and dates, forces one revision if weak." },
];

const GUARDRAIL_LAYERS = [
  { label: "DATA", detail: "Per-field source tracking; provider disagreements over 5% flagged" },
  { label: "TOOLS", detail: "Evidence IDs assigned by code, never the LLM; missing values are null, never guessed" },
  { label: "AGENTS", detail: "Schema-enforced output; 3 tool-round cap; untraceable findings dropped" },
  { label: "SYNTHESIS", detail: "Every finding cited, every number traced back to a tool value" },
  { label: "OUTPUT", detail: "Status reflects the review; answer is never silently dropped" },
  { label: "INFRASTRUCTURE", detail: "Three-model fallback chain, full error reporting, per-call timeouts" },
];

const STATS = [
  { value: "8\u201316", label: "LLM calls per question" },
  { value: "\u226448", label: "model attempts, worst case (3\u00d7 fallback)" },
  { value: "\u22642", label: "researcher revisions before finalize" },
  { value: "3", label: "models tried per call \u2014 Groq \u2192 OpenRouter \u2192 local" },
];

export function ArchitectureDetail({ onOpenPlatform }: { onOpenPlatform: () => void }) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const ctx = gsap.context(() => {
      const blocks = root.querySelectorAll<HTMLElement>(".detail-block");
      blocks.forEach((block) => {
        gsap.fromTo(
          block,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            ease: "power2.out",
            scrollTrigger: { trigger: block, start: "top 85%" },
          }
        );
      });
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={rootRef} className="relative w-full border-t border-border bg-surface px-6 py-20 md:px-16 lg:px-24">
      <div className="mx-auto max-w-5xl">
        <div className="detail-block opacity-0">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent">The system, in detail</p>
          <h2 className="mt-3 max-w-2xl font-serif text-3xl leading-tight text-text md:text-4xl">
            Four services. Five agents. Six layers of guardrails.
          </h2>
          <p className="mt-4 max-w-xl font-sans text-sm text-muted">
            Numbers come from code, not from the model. Every figure in an answer traces back to a tool
            call; nothing reaches the user without a citation and a check.
          </p>
        </div>

        {/* System diagram */}
        <div className="detail-block mt-16 opacity-0">
          <h3 className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">Four services, one request</h3>
          <div className="mt-4 overflow-x-auto border border-border bg-surface p-6">
            <div className="min-w-[680px]">
              <SystemDiagram />
            </div>
          </div>
          <p className="mt-4 font-sans text-sm text-muted">
            Every LLM call tries <span className="text-text">Groq</span> first, falls back to{" "}
            <span className="text-text">OpenRouter</span>, then <span className="text-text">local Ollama</span> last
            &mdash; a successful cloud call takes under a second; local takes 8&ndash;43s. All three errors are
            reported if every model fails.
          </p>
        </div>

        {/* Agent graph */}
        <div className="detail-block mt-16 opacity-0">
          <h3 className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">The desk graph, node by node</h3>
          <div className="mt-4 overflow-x-auto border border-border bg-surface p-6">
            <div className="mx-auto min-w-[520px] max-w-xl">
              <PipelineDiagram />
            </div>
          </div>
          <div className="mt-6 flex flex-col divide-y divide-border border-y border-border">
            {AGENTS.map((agent, i) => (
              <div key={agent.label} className="flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:gap-6">
                <span className="w-40 shrink-0 font-mono text-[10px] tracking-widest text-muted">
                  {String(i + 1).padStart(2, "0")} &mdash; {agent.label}
                </span>
                <p className="font-sans text-sm text-muted">{agent.detail}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Guardrails */}
        <div className="detail-block mt-16 opacity-0">
          <h3 className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">Guardrails, six layers deep</h3>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {GUARDRAIL_LAYERS.map((layer, i) => (
              <div key={layer.label} className="border border-border bg-surface p-4">
                <span className="font-mono text-[10px] tracking-widest text-accent">{i + 1}</span>
                <h4 className="mt-1 font-serif text-base text-text">{layer.label}</h4>
                <p className="mt-1 font-sans text-xs text-muted">{layer.detail}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Numbers */}
        <div className="detail-block mt-16 opacity-0">
          <h3 className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">Budget, in numbers</h3>
          <div className="mt-4 grid grid-cols-2 gap-6 lg:grid-cols-4">
            {STATS.map((stat) => (
              <div key={stat.label}>
                <p className="font-serif text-3xl text-text">{stat.value}</p>
                <p className="mt-1 font-sans text-xs text-muted">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="detail-block mt-16 flex flex-col items-start gap-4 opacity-0 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-md font-sans text-sm text-muted">
            This is the desk as it runs today. See it answer a real question on a live symbol.
          </p>
          <button
            type="button"
            onClick={onOpenPlatform}
            className="w-fit shrink-0 bg-text px-7 py-3 font-mono text-[10px] tracking-[0.18em] text-surface transition-all duration-300 hover:bg-accent hover:-translate-y-[1px]"
          >
            OPEN PLATFORM
            <span className="ml-2 inline-block">&#8594;</span>
          </button>
        </div>
      </div>
    </div>
  );
}
