"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArchitectureDiagram } from "@/components/diagram";
import { AiList } from "@/components/case-study";
import { Arrow } from "@/components/fx/arrow";
import type { Project } from "@/content/site";

/**
 * The architecture diagram, one click from the home page. A native <dialog>, so
 * focus trapping, Escape and the backdrop come from the browser.
 */
export function ArchitectureButton({ project: p }: { project: Project }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
    document.documentElement.style.overflow = open ? "hidden" : "";
    if (open) window.__lenis?.stop();
    else window.__lenis?.start();
  }, [open]);

  useEffect(
    () => () => {
      document.documentElement.style.overflow = "";
      window.__lenis?.start();
    },
    [],
  );

  if (!p.diagram) return null;
  const code = p.links?.find((l) => l.href.includes("github.com"));

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="btn btn-ghost" aria-haspopup="dialog" data-magnet>
        <DiagramGlyph />
        Architecture & AI
      </button>
      <dialog
        ref={ref}
        aria-labelledby={`arch-${p.slug}`}
        onClose={() => setOpen(false)}
        onClick={(e) => e.target === e.currentTarget && setOpen(false)}
        data-lenis-prevent
        className="m-auto max-h-[92svh] w-[min(1240px,calc(100vw-24px))] overflow-y-auto rounded-[24px] border border-line-2 bg-bg p-0 text-fg backdrop:bg-[color-mix(in_srgb,var(--bg)_72%,transparent)] backdrop:backdrop-blur-md"
      >
        {open && (
          <div className="p-4 sm:p-7">
            <header className="flex items-start justify-between gap-6">
              <div>
                <p className="eyebrow">
                  {p.index} · {p.domain}
                </p>
                <h3 id={`arch-${p.slug}`} className="mt-2 text-[clamp(1.4rem,2.6vw,2rem)] font-semibold tracking-[-0.04em]">
                  How {p.title} is wired
                </h3>
              </div>
              <button type="button" onClick={() => setOpen(false)} className="grid size-10 shrink-0 place-items-center rounded-full border border-line-2 transition-colors duration-300 hover:border-fg" aria-label="Close diagram">
                <svg aria-hidden viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.6">
                  <path d="M3 3l10 10M13 3L3 13" />
                </svg>
              </button>
            </header>
            <div className="mt-6">
              <ArchitectureDiagram diagram={p.diagram} title={p.title} />
            </div>
            <p className="mt-2 text-xs text-fg-3 sm:hidden">Scroll sideways to see all of it.</p>
            {p.aiEngineering?.length ? (
              <section className="mt-8" aria-labelledby={`ai-${p.slug}`}>
                <h4 id={`ai-${p.slug}`} className="eyebrow">
                  The AI engineering in it
                </h4>
                <AiList items={p.aiEngineering} className="mt-4" />
              </section>
            ) : null}
            <div className="mt-6 flex flex-wrap gap-2">
              <Link href={`/work/${p.slug}#architecture`} className="btn btn-solid" onClick={() => setOpen(false)}>
                Read the full write-up <Arrow />
              </Link>
              {code && (
                <a href={code.href} target="_blank" rel="noopener" className="btn btn-ghost">
                  Code <Arrow className="-rotate-45" />
                </a>
              )}
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}

function DiagramGlyph() {
  return (
    <svg aria-hidden viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.4">
      <rect x="2" y="3" width="6" height="5" rx="1.2" />
      <rect x="12" y="3" width="6" height="5" rx="1.2" />
      <rect x="7" y="12" width="6" height="5" rx="1.2" />
      <path d="M8 5.5h4M5 8v2.5h5V12M15 8v2.5h-5" />
    </svg>
  );
}
