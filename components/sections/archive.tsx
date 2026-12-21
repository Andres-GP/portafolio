"use client";
import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { archive } from "@/content/site";
import { Split } from "@/components/fx/split";
import { Arrow } from "@/components/fx/arrow";
import { cn } from "@/lib/utils";

/**
 * The archive lives in an inverted zone: the page's palette flips (black ↔ white) and opens up with a
 * scroll-linked clip-path, marking a different chapter — full-stack work from before the AI focus.
 */
export function Archive() {
  const zone = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: zone, offset: ["start end", "start 0.15"] });
  const inset = useTransform(scrollYProgress, [0, 1], [7, 0]);
  const radius = useTransform(scrollYProgress, [0, 1], [48, 0]);
  const clipPath = useTransform([inset, radius] as const, ([i, r]: number[]) => `inset(0% ${i}% 0% ${i}% round ${r}px ${r}px 0 0)`);

  return (
    <motion.section ref={zone} id="archive" aria-labelledby="archive-title" className="zone-invert relative bg-bg text-fg" style={reduce ? undefined : { clipPath }}>
      <div className="section">
        <div className="shell">
          <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:items-end">
            <div>
              <p className="eyebrow" data-reveal>
                Archive · 2020 — 2025
              </p>
              <h2 id="archive-title" className="h2 mt-5">
                <Split text="Before AI:" /> <Split text="five years of full-stack." className="serif font-normal" base={160} />
              </h2>
            </div>
            <div data-reveal style={{ ["--d" as string]: 140 }}>
              <p className="lede max-w-[46ch]">
                The production foundations my AI work stands on — micro-frontends, microservices, auth, testing and CI/CD on every repo. Kept here as an archive.
              </p>
            </div>
          </div>
        </div>
        <Rail />
      </div>
    </motion.section>
  );
}

function Rail() {
  const rail = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    const update = () => {
      const max = el.scrollWidth - el.clientWidth;
      setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft > max - 8 });
      setProgress(max > 0 ? el.scrollLeft / max : 0);
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);

    // Mouse drag to scroll (touch and trackpads already scroll natively).
    let down = false;
    let moved = false;
    let x0 = 0;
    let s0 = 0;
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      down = true;
      moved = false;
      x0 = e.clientX;
      s0 = el.scrollLeft;
    };
    const onMove = (e: PointerEvent) => {
      if (!down) return;
      const dx = e.clientX - x0;
      if (!moved && Math.abs(dx) > 5) {
        moved = true;
        el.classList.add("dragging");
      }
      if (moved) el.scrollLeft = s0 - dx;
    };
    const onUp = () => {
      if (!down) return;
      down = false;
      el.classList.remove("dragging");
    };
    const onClick = (e: MouseEvent) => {
      if (moved) {
        e.preventDefault();
        e.stopPropagation();
        moved = false;
      }
    };
    el.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onUp);
    el.addEventListener("click", onClick, true);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      el.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      el.removeEventListener("click", onClick, true);
    };
  }, []);

  const step = (dir: 1 | -1) => {
    const el = rail.current;
    if (!el) return;
    const card = el.querySelector("li");
    const w = card ? card.getBoundingClientRect().width + 20 : el.clientWidth * 0.8;
    el.scrollBy({ left: dir * w, behavior: "smooth" });
  };

  return (
    <div className="mt-16">
      <ul
        ref={rail}
        className="rail flex cursor-grab gap-5 overflow-x-auto px-[var(--pad)] pb-2 [scroll-padding-inline:var(--pad)]"
        aria-label="Archived full-stack projects"
        tabIndex={0}
      >
        {archive.map((a, i) => (
          <li key={a.title} className="w-[min(82vw,440px)] shrink-0" data-reveal style={{ ["--d" as string]: Math.min(i, 3) * 90 }}>
            <article data-tilt="3" data-spot className="group flex h-full flex-col overflow-hidden rounded-[28px] border border-line bg-surface">
              <div className="relative aspect-[16/10] overflow-hidden border-b border-line bg-bg-2">
                <img
                  src={`/previews/${a.image}-640.webp`}
                  srcSet={`/previews/${a.image}-640.webp 640w, /previews/${a.image}-1200.webp 1200w`}
                  sizes="(max-width: 640px) 82vw, 440px"
                  alt={`${a.title} — screenshot`}
                  loading="lazy"
                  decoding="async"
                  width={640}
                  height={364}
                  className="size-full object-cover object-top grayscale transition-[filter,transform] duration-700 [transition-timing-function:var(--ease-heavy)] group-hover:scale-[1.04] group-hover:grayscale-0"
                />
                <span className="tnum absolute left-4 top-4 rounded-full bg-bg/85 px-2.5 py-1 font-mono text-[10.5px] text-fg backdrop-blur">{a.year}</span>
              </div>
              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="text-xl font-semibold tracking-[-0.035em]">{a.title}</h3>
                  <span className="tnum font-mono text-[11px] text-fg-4">{String(i + 1).padStart(2, "0")}</span>
                </div>
                <p className="mt-2 text-[14px] leading-relaxed text-fg-2">{a.summary}</p>
                <ul className="mt-4 flex flex-wrap gap-1.5">
                  {a.stack.map((s) => (
                    <li key={s} className="chip !h-6 !text-[10.5px]">
                      {s}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto flex gap-5 pt-6 text-[13px] font-medium">
                  {a.demo && (
                    <a href={a.demo} target="_blank" rel="noopener" className="link-u inline-flex items-center gap-1.5">
                      Live <Arrow />
                    </a>
                  )}
                  <a href={a.github} target="_blank" rel="noopener" className="link-u inline-flex items-center gap-1.5 text-fg-2 hover:text-fg">
                    Code <Arrow />
                  </a>
                </div>
              </div>
            </article>
          </li>
        ))}
        <li aria-hidden className="w-px shrink-0" />
      </ul>

      <div className="shell mt-8 flex items-center gap-6">
        <div className="relative h-px flex-1 bg-line">
          <div className="absolute inset-y-0 left-0 bg-fg transition-[width] duration-300" style={{ width: `${Math.max(8, progress * 100)}%` }} />
        </div>
        <div className="flex gap-2">
          {([-1, 1] as const).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => step(d)}
              disabled={d === -1 ? edge.start : edge.end}
              aria-label={d === -1 ? "Previous projects" : "Next projects"}
              className={cn("grid size-11 place-items-center rounded-full border border-line-2 transition-all duration-300 hover:bg-fg hover:text-bg disabled:pointer-events-none disabled:opacity-30")}
            >
              <Arrow className={d === -1 ? "rotate-180" : ""} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
