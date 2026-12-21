"use client";
import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/utils";

/** Number that counts up from 0 with a long settle the first time it is seen. */
export function Counter({ value, suffix = "", pad = 2, delay = 0 }: { value: number; suffix?: string; pad?: number; delay?: number }) {
  const [n, setN] = useState(value);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    setN(0);
    let raf = 0;
    let timer = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      timer = window.setTimeout(() => {
        const t0 = performance.now();
        const dur = 1600;
        const tick = (now: number) => {
          const k = Math.min(1, (now - t0) / dur);
          setN(Math.round(value * (1 - Math.pow(1 - k, 4))));
          if (k < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      }, delay);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, [value, delay]);
  return (
    <span ref={ref} className="tnum">
      <span className="sr-only">{`${value}${suffix}`}</span>
      <span aria-hidden>
        {String(n).padStart(pad, "0")}
        {suffix}
      </span>
    </span>
  );
}
