"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CinematicScene } from "../components/CinematicScene";

gsap.registerPlugin(ScrollTrigger);

const STAGES = [
  { id: "01", label: "INGEST", detail: "Price, filings and news pulled for the symbol" },
  { id: "02", label: "ANALYZE", detail: "Technical, fundamental and news agents run in parallel" },
  { id: "03", label: "SYNTHESIZE", detail: "Researcher drafts one thesis from all three reports" },
  { id: "04", label: "VERIFY", detail: "Deterministic checks confirm every claim cites evidence" },
  { id: "05", label: "SKEPTIC", detail: "LLM challenge pass \u2014 retries Synthesize once if weak" },
  { id: "06", label: "DELIVER", detail: "Finalized, evidence-linked answer returned to the user" },
];

export function ArchitectureScene({ onOpenPlatform }: { onOpenPlatform: () => void }) {
  const sceneRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sceneRef.current?.closest("section");
    if (!section) return;

    const ctx = gsap.context(() => {
      const rows = sceneRef.current?.querySelectorAll<HTMLElement>(".stage-row");
      const rail = sceneRef.current?.querySelector<HTMLElement>(".stage-rail-fill");
      const cta = sceneRef.current?.querySelector<HTMLElement>(".architecture-cta");
      if (!rows?.length) return;

      gsap.fromTo(
        rows,
        { opacity: 0, y: 16 },
        {
          opacity: 1,
          y: 0,
          duration: 0.5,
          stagger: 0.1,
          ease: "power2.out",
          scrollTrigger: { trigger: section, start: "top 70%" },
        }
      );

      if (rail) {
        gsap.fromTo(
          rail,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            transformOrigin: "top",
            scrollTrigger: { trigger: section, start: "top 60%", end: "bottom 80%", scrub: 0.4 },
          }
        );
      }

      if (cta) {
        gsap.fromTo(
          cta,
          { opacity: 0, y: 16 },
          {
            opacity: 1,
            y: 0,
            duration: 0.5,
            ease: "power2.out",
            scrollTrigger: { trigger: section, start: "top 40%" },
          }
        );
      }
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <CinematicScene
      index={3}
      image="/assests/img5.png"
      position="left"
      title="THE FULL SYSTEM, END TO END."
    >
      <div
        ref={sceneRef}
        className="pointer-events-auto absolute inset-x-0 bottom-24 top-[42%] overflow-y-auto px-6 lg:right-[6%] lg:left-auto lg:top-[20%] lg:bottom-[8%] lg:w-[38vw] lg:overflow-visible lg:px-0"
      >
        <div className="flex w-full max-w-md flex-col gap-4">
          <div className="relative flex flex-col gap-4 pl-6 md:gap-5">
            <div className="absolute left-[3px] top-1 bottom-1 w-[2px] bg-border" />
            <div className="stage-rail-fill absolute left-[3px] top-1 bottom-1 w-[2px] bg-accent" style={{ transform: "scaleY(0)" }} />

            {STAGES.map((stage) => (
              <div key={stage.id} className="stage-row relative opacity-0">
                <div className="absolute -left-[26px] top-1 h-2 w-2 rounded-full bg-accent" />
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-[10px] tracking-widest text-muted">{stage.id}</span>
                  <h3 className="font-serif text-base text-text md:text-lg">{stage.label}</h3>
                </div>
                <p className="mt-1 hidden font-sans text-sm text-muted sm:block">{stage.detail}</p>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={onOpenPlatform}
            className="architecture-cta pointer-events-auto mt-2 w-fit bg-text px-7 py-3 font-mono text-[10px] tracking-[0.18em] text-surface opacity-0 transition-all duration-300 hover:bg-accent hover:-translate-y-[1px] md:mt-4"
          >
            OPEN PLATFORM
            <span className="ml-2 inline-block transition-transform">&#8594;</span>
          </button>
        </div>
      </div>
    </CinematicScene>
  );
}
