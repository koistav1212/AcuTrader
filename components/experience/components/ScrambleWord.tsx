"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ#%&$*+=";

/**
 * Renders `word`, re-decoding it from scrambled glyphs to real characters
 * whenever the `word` prop changes. Driven by a single gsap tween over a
 * plain {progress} object (no DOM writes from gsap itself), so the only
 * layout-affecting property ever touched is textContent on an inline span —
 * everything visual around it animates via transform/opacity instead.
 */
export function ScrambleWord({
  word,
  className,
}: {
  word: string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const prevWord = useRef(word);
  const tweenRef = useRef<gsap.core.Tween | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const from = prevWord.current;
    const to = word;
    prevWord.current = word;

    if (from === to) {
      el.textContent = to;
      return;
    }

    const len = Math.max(from.length, to.length);
    const state = { progress: 0 };

    tweenRef.current?.kill();
    tweenRef.current = gsap.to(state, {
      progress: 1,
      duration: 0.55,
      ease: "power2.out",
      onUpdate: () => {
        let out = "";
        for (let i = 0; i < len; i++) {
          const revealAt = i / len;
          if (state.progress > revealAt + 0.18) {
            out += to[i] ?? "";
          } else if (state.progress > revealAt) {
            out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
          } else {
            out += from[i] ?? "";
          }
        }
        el.textContent = out;
      },
      onComplete: () => {
        el.textContent = to;
      },
    });

    return () => {
      tweenRef.current?.kill();
    };
  }, [word]);

  return (
    <span ref={ref} className={className}>
      {word}
    </span>
  );
}
