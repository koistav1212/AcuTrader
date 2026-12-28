"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CinematicScene } from "../components/CinematicScene";

gsap.registerPlugin(ScrollTrigger);

const AGENTS = [
  { id: "01", label: "TECHNICAL ANALYST", role: "Reads price action and momentum", parallel: true },
  { id: "02", label: "FUNDAMENTAL ANALYST", role: "Reads filings and financial health", parallel: true },
  { id: "03", label: "NEWS ANALYST", role: "Reads breaking news and sentiment", parallel: true },
  { id: "04", label: "RESEARCHER", role: "Synthesizes the three reports into one thesis" },
  { id: "05", label: "SKEPTIC", role: "Challenges the thesis, forces one revision if weak" },
  { id: "06", label: "FINALIZE", role: "Delivers a verified, evidence-linked answer" },
];

export function ResearchPipelineScene() {
  const sceneRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sceneRef.current?.closest("section");
    if (!section) return;

    const ctx = gsap.context(() => {
      const cards = sceneRef.current?.querySelectorAll<HTMLElement>(".agent-card");
      if (!cards?.length) return;

      gsap.fromTo(
        cards,
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          stagger: 0.08,
          ease: "power2.out",
          scrollTrigger: { trigger: section, start: "top 70%" },
        }
      );
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <CinematicScene
      index={2}
      image="/assests/img6.png"
      position="center"
      title="SIX AGENTS. ONE DESK."
      afterTitle={
        <p className="mt-6 hidden max-w-md font-sans text-base text-muted lg:block">
          Three analysts work in parallel, a researcher synthesizes their findings, a skeptic
          stress-tests the result, and only then is an answer delivered.
        </p>
      }
    >
      <div
        ref={sceneRef}
        className="pointer-events-auto absolute inset-x-0 bottom-24 top-[44%] overflow-y-auto px-6 lg:right-[8%] lg:left-auto lg:top-0 lg:bottom-0 lg:flex lg:w-[34vw] lg:items-center lg:justify-end lg:overflow-visible lg:px-0"
      >
        <div className="flex w-full max-w-md flex-col gap-2 md:gap-3">
          {AGENTS.map((agent) => (
            <div
              key={agent.id}
              className="agent-card flex items-center justify-between gap-4 border border-border bg-surface/90 px-4 py-2.5 opacity-0 shadow-sm backdrop-blur-sm md:py-3"
            >
              <div className="flex items-center gap-4">
                <span className="font-mono text-[10px] tracking-widest text-muted">{agent.id}</span>
                <div>
                  <h3 className="font-serif text-sm leading-tight text-text md:text-base">{agent.label}</h3>
                  <p className="hidden font-sans text-xs text-muted sm:block">{agent.role}</p>
                </div>
              </div>
              {agent.parallel && (
                <span className="shrink-0 font-mono text-[9px] uppercase tracking-widest text-accent">
                  parallel
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </CinematicScene>
  );
}
