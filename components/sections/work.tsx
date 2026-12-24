"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { WorkCanvas } from "@/components/canvas/work-canvas";
import { Scramble } from "@/components/fx/scramble";
import { Arrow } from "@/components/fx/arrow";
import { ArchitectureButton } from "@/components/architecture-dialog";
import { caseStudyOutline, projects, type Project } from "@/content/site";
import { clamp, cn } from "@/lib/utils";

/**
 * Scroll progress → morph with "holds": each form rests for a while before the next transition,
 * so a reader can actually read each project while its form is on screen.
 */
const HOLD = 0.2;
export function progressToMorph(p: number, count = 3) {
  const k = clamp(p) * count;
  const i = Math.min(count - 1, Math.floor(k));
  const f = k - i;
  // Within each segment: hold, then (except for the last) ease toward the next form.
  if (i === count - 1) return i;
  const t = clamp((f - (1 - HOLD * 2)) / (HOLD * 2));
  return i + t * t * (3 - 2 * t);
}

export function Work() {
  const section = useRef<HTMLElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const morph = useRef(0);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const el = section.current;
    if (!el) return;
    let raf = 0;
    const read = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const p = clamp(-r.top / Math.max(1, r.height - window.innerHeight));
      const m = progressToMorph(p, projects.length);
      morph.current = m;
      if (bar.current) bar.current.style.transform = `scaleY(${p})`;
      setActive((a) => {
        const next = Math.round(m);
        return a === next ? a : next;
      });
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  const jump = (i: number) => {
    const el = section.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const span = el.offsetHeight - window.innerHeight;
    const target = top + span * ((i + 0.3) / projects.length);
    if (window.__lenis) window.__lenis.scrollTo(target, { duration: 1.4 });
    else window.scrollTo({ top: target, behavior: "smooth" });
  };

  const p = projects[active];

  return (
    <section ref={section} id="work" aria-labelledby="work-title" className="relative" style={{ height: `${projects.length * 110 + 40}vh` }}>
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div className="absolute inset-0">
          <WorkCanvas morph={morph} />
        </div>
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,var(--bg)_0%,color-mix(in_srgb,var(--bg)_80%,transparent)_30%,transparent_58%)] max-lg:bg-[linear-gradient(0deg,var(--bg)_20%,color-mix(in_srgb,var(--bg)_70%,transparent)_52%,transparent_75%)]" />

        <div className="shell relative z-10 flex h-full flex-col pb-8 pt-24 lg:pb-12">
          <header className="flex items-end justify-between gap-6">
            <div>
              <p className="eyebrow">Work · the AI stuff</p>
              <h2 id="work-title" className="mt-3 text-[clamp(1.6rem,3vw,2.4rem)] font-semibold tracking-[-0.045em]">
                Three systems, <span className="hand">with numbers.</span>
              </h2>
            </div>
            <p className="tnum hidden font-mono text-sm text-fg-3 sm:block" aria-live="polite">
              <span className="text-fg">{p.index}</span> / {String(projects.length).padStart(2, "0")}
            </p>
          </header>

          <div className="mt-auto grid items-end gap-8 lg:grid-cols-[minmax(0,560px)_1fr]">
            <div className="relative min-h-[360px] lg:min-h-[440px]">
              <AnimatePresence mode="wait" initial={false}>
                <motion.article
                  key={p.slug}
                  className="absolute inset-x-0 bottom-0"
                  initial={{ opacity: 0, y: 24, filter: "blur(8px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -16, filter: "blur(6px)" }}
                  transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                >
                  <ProjectPanel project={p} />
                </motion.article>
              </AnimatePresence>
            </div>

            <nav aria-label="Projects" className="hidden justify-self-end lg:flex lg:items-stretch lg:gap-5">
              <ol className="flex flex-col justify-between gap-6 py-1">
                {projects.map((pr, i) => (
                  <li key={pr.slug}>
                    <button type="button" onClick={() => jump(i)} className={cn("group flex items-center justify-end gap-3 text-right transition-colors duration-300", i === active ? "text-fg" : "text-fg-3 hover:text-fg-2")} aria-current={i === active ? "step" : undefined}>
                      <span className="text-[13px]">{pr.domain}</span>
                      <span className="tnum font-mono text-[11px]">{pr.index}</span>
                    </button>
                  </li>
                ))}
              </ol>
              <div className="relative w-px bg-line">
                <div ref={bar} className="absolute inset-0 origin-top bg-fg" style={{ transform: "scaleY(0)" }} />
              </div>
            </nav>
          </div>
        </div>
      </div>
    </section>
  );
}

function ProjectPanel({ project: p }: { project: Project }) {
  const live = p.status === "live";
  return (
    <div>
      <div className="flex items-center gap-4">
        <span aria-hidden className="text-[clamp(4.5rem,9vw,7.5rem)] font-semibold leading-[0.8] tracking-[-0.07em] text-transparent [-webkit-text-stroke:1px_var(--fg-3)]">
          {p.index}
        </span>
        <div className="flex flex-col gap-2">
          <Scramble text={p.domain.toUpperCase()} className="eyebrow !text-fg-2" />
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-line px-2.5 py-1 font-mono text-[10.5px] uppercase tracking-[0.1em] text-fg-3">
            <span className={cn("size-1.5 rounded-full", live ? "bg-fg" : "border border-fg-3")} />
            {live ? `Shipped${p.year ? ` · ${p.year}` : ""}` : "Still writing it up"}
          </span>
        </div>
      </div>

      <h3 className="mt-6 text-[clamp(1.9rem,3.6vw,3rem)] font-semibold leading-[1.02] tracking-[-0.045em]">{live ? p.title : p.domain}</h3>
      <p className="lede mt-4 max-w-[48ch]">{p.tagline}</p>

      {live && p.metrics?.length ? (
        <dl className="mt-6 grid grid-cols-3 gap-4 border-t border-line pt-5">
          {p.metrics.slice(0, 3).map((m) => (
            <div key={m.label}>
              <dd className="text-2xl font-semibold tracking-[-0.04em]">{m.value}</dd>
              <dt className="mt-1 text-xs text-fg-3">{m.label}</dt>
            </div>
          ))}
        </dl>
      ) : (
        <div className="mt-6 hidden border-t border-line pt-5 sm:block">
          <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-fg-3">What each write-up covers</p>
          <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-[13px] text-fg-2">
            {caseStudyOutline.map((o, i) => (
              <li key={o} className="flex items-center gap-2">
                <span className="tnum font-mono text-[10px] text-fg-4">{String(i + 1).padStart(2, "0")}</span>
                {o}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-2">
        {p.stack.slice(0, 7).map((s) => (
          <span key={s} className="chip">
            {s}
          </span>
        ))}
        {p.stack.length > 7 && <span className="chip text-fg-3">+{p.stack.length - 7}</span>}
      </div>

      <div className="mt-7">
        {live ? (
          <div className="flex flex-wrap gap-2">
            <Link href={`/work/${p.slug}`} className="btn btn-solid" data-magnet>
              Read how I built it <Arrow />
            </Link>
            {p.demo && (
              <a href={p.demo.url} target="_blank" rel="noopener" className="btn btn-ghost" data-magnet>
                Try it live <Arrow className="-rotate-45" />
              </a>
            )}
            <ArchitectureButton project={p} />
          </div>
        ) : (
          <a href="#contact" className="btn btn-ghost" data-magnet>
            Want a demo? Ask me <Arrow />
          </a>
        )}
      </div>
    </div>
  );
}
