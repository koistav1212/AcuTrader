"use client";

import React, { useEffect, useRef, useState } from "react";
import { VerticalNav } from "./components/VerticalNav";
import { ResearchProgress } from "./components/ResearchProgress";
import { useLenisScroll } from "./lib/useLenisScroll";

import { useRouter } from "next/navigation";
import { useUser } from "@/app/context/UserContext";
import { HeroScene } from "./scenes/HeroScene";
import { ResearchPipelineScene } from "./scenes/ResearchPipelineScene";
import { ArchitectureScene } from "./scenes/ArchitectureScene";
import { ArchitectureDetail } from "./sections/ArchitectureDetail";

const SECTION_IDS = ["scene-0", "scene-1", "scene-2"];

export function ResearchExperience() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [currentSection, setCurrentSection] = useState(1);
  const router = useRouter();
  const { user, loading } = useUser();

  useLenisScroll();

  useEffect(() => {
    const sections = SECTION_IDS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => !!el
    );
    if (!sections.length) return;

    // Section-boundary scroll tracking (not IntersectionObserver): the Architecture
    // section is now taller than one viewport, so ratio-based intersection doesn't
    // reliably identify "which section is active" — comparing each section's top
    // edge against the viewport midpoint does, regardless of its height.
    const updateActiveSection = () => {
      const midpoint = window.innerHeight / 2;
      let active = 1;
      sections.forEach((section, i) => {
        if (section.getBoundingClientRect().top <= midpoint) active = i + 1;
      });
      setCurrentSection(active);
    };

    updateActiveSection();
    window.addEventListener("scroll", updateActiveSection, { passive: true });
    window.addEventListener("resize", updateActiveSection);
    return () => {
      window.removeEventListener("scroll", updateActiveSection);
      window.removeEventListener("resize", updateActiveSection);
    };
  }, []);

  const handleOpenPlatform = () => {
    if (loading) return;

    if (!user) {
      router.push("/auth/login?next=/dashboard");
      return;
    }

    router.push("/dashboard");
  };

  const scrollToSection = (id: string) => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById(id)?.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "start" });
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full bg-bg text-text selection:bg-accent selection:text-surface"
    >
      {/* Global Navigation */}
      <nav className="fixed top-0 left-0 w-full z-50 flex items-center justify-between px-8 py-6 mix-blend-difference text-surface pointer-events-none">
        <div className="font-serif text-xl tracking-wide flex flex-col pointer-events-auto cursor-pointer">
          <span className="font-bold">ACUTRADER</span>
          <span className="text-[10px] font-sans tracking-widest uppercase opacity-70">AI Market Intelligence</span>
        </div>

        <div className="hidden md:flex items-center gap-8 text-[10px] font-mono tracking-widest pointer-events-auto">
          <button onClick={() => scrollToSection("scene-0")} className="cursor-pointer hover:opacity-70 transition-opacity">PROBLEM</button>
          <button onClick={() => scrollToSection("scene-1")} className="cursor-pointer hover:opacity-70 transition-opacity">AGENTS</button>
          <button onClick={() => scrollToSection("scene-2")} className="cursor-pointer hover:opacity-70 transition-opacity text-accent">ARCHITECTURE</button>
        </div>

        <div className="pointer-events-auto">
          <button
            onClick={handleOpenPlatform}
            className="
              group
              bg-[var(--text-primary)]
              px-7 py-3
              font-mono text-[10px]
              tracking-[0.18em]
              text-[var(--surface-solid)]
              transition-all duration-300
              hover:bg-[var(--accent)]
              hover:-translate-y-[1px]
            "
          >
            OPEN PLATFORM
            <span className="ml-2 inline-block transition-transform group-hover:translate-x-1">
              →
            </span>
          </button>
        </div>
      </nav>

      {/* Persistent Left Navigation */}
      <VerticalNav currentSection={currentSection} />

      {/* Sticky bottom-right progress / narrative label */}
      <ResearchProgress currentSection={currentSection} total={3} />

      {/* The Continuous Cinematic Narrative */}
      <div className="relative z-10 w-full flex flex-col">
        <div id="scene-0"><HeroScene /></div>
        <div id="scene-1"><ResearchPipelineScene /></div>
        <div id="scene-2">
          <ArchitectureScene onOpenPlatform={handleOpenPlatform} />
          <ArchitectureDetail onOpenPlatform={handleOpenPlatform} />
        </div>
      </div>
    </div>
  );
}
