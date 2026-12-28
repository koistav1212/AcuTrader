"use client";

import React, { useRef, useEffect, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { CinematicScene } from "../components/CinematicScene";
import { DepthLayer } from "../components/DepthLayer";
import { ScrambleWord } from "../components/ScrambleWord";

gsap.registerPlugin(ScrollTrigger);

const PAIN_WORDS = ["NOISE", "RUMOR", "DELAY", "GUESSWORK"];

export function HeroScene() {
  const sceneRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLParagraphElement>(null);
  const [wordIndex, setWordIndex] = useState(0);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const section = sceneRef.current?.closest("section");
    if (!section) return;

    const ctx = gsap.context(() => {
      if (copyRef.current) {
        gsap.fromTo(
          copyRef.current,
          { opacity: 0, y: 16 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: "power2.out",
            scrollTrigger: { trigger: section, start: "top 70%" },
          }
        );
      }

      if (prefersReducedMotion) return;

      let i = 0;
      const id = window.setInterval(() => {
        i = (i + 1) % PAIN_WORDS.length;
        setWordIndex(i);
      }, 1400);

      return () => window.clearInterval(id);
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <CinematicScene
      index={1}
      image="/assests/img1.png"
      position="right"
      title="MARKETS DON'T LACK DATA."
      titleNode={
        <>
          FROM <ScrambleWord word={PAIN_WORDS[wordIndex]} className="text-accent" /> TO SIGNAL.
        </>
      }
      afterTitle={
        <p ref={copyRef} className="mt-6 max-w-md font-sans text-base text-muted opacity-0">
          Thousands of feeds, headlines and ticks arrive every second. Almost none of it is a reason
          to act. AcuTrader is built to find the signal and tell you why it matters.
        </p>
      }
      fullBleedImage
    >
      <div
        ref={sceneRef}
        className="absolute inset-0 overflow-hidden"
        style={{
          perspective: "1800px",
        }}
      >
        {/* =====================================================
            BACKGROUND GRID
        ====================================================== */}

        <DepthLayer
          depth="background"
          className="
            absolute
            inset-0
            pointer-events-none
            opacity-[0.06]
          "
        >
          <svg
            width="100%"
            height="100%"
          >
            <defs>
              <pattern
                id="hero-grid-pattern"
                width="64"
                height="64"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 64 0 L 0 0 0 64"
                  fill="none"
                  stroke="var(--text)"
                  strokeWidth="1"
                />
              </pattern>
            </defs>

            <rect
              width="100%"
              height="100%"
              fill="url(#hero-grid-pattern)"
            />
          </svg>
        </DepthLayer>
      </div>
    </CinematicScene>
  );
}
