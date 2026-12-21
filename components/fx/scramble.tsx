"use client";
import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/utils";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%/·";

/** Eyebrow that "decrypts" left to right when it enters the viewport (or when `text` changes). */
export function Scramble({ text, className, delay = 0 }: { text: string; className?: string; delay?: number }) {
  const [out, setOut] = useState(text);
  const ref = useRef<HTMLSpanElement>(null);
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setArmed(true);
        io.disconnect();
      }
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!armed || prefersReducedMotion()) {
      setOut(text);
      return;
    }
    let raf = 0;
    let start = 0;
    const duration = Math.min(900, 300 + text.length * 22);
    const timer = window.setTimeout(() => {
      start = performance.now();
      const tick = () => {
        const revealed = Math.floor(((performance.now() - start) / duration) * text.length);
        if (revealed >= text.length) return setOut(text);
        setOut(Array.from(text, (c, i) => (i < revealed || c === " " || c === "·" ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0])).join(""));
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, delay);
    return () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
  }, [text, armed, delay]);

  return (
    <span ref={ref} className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden>{out}</span>
    </span>
  );
}
