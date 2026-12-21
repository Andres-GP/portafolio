"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { experience } from "@/content/site";
import { Split } from "@/components/fx/split";
import { cn } from "@/lib/utils";

export function Experience() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="experience" className="section" aria-labelledby="experience-title">
      <div className="shell">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow" data-reveal>
              Experience · 2020 – now
            </p>
            <h2 id="experience-title" className="h2 mt-5">
              <Split text="Seven years of" /> <Split text="shipping stuff." className="hand" base={160} />
            </h2>
          </div>
          <p className="lede max-w-[40ch]" data-reveal style={{ ["--d" as string]: 120 }}>
            Went from enterprise front ends at Globant to building my own AI research platform. The constant: I like owning things from the first call to production.
          </p>
        </div>

        <ol className="mt-16 border-t border-line">
          {experience.map((job, i) => {
            const isOpen = open === i;
            return (
              <li key={job.company + job.period} className="border-b border-line" data-reveal style={{ ["--d" as string]: i * 70 }}>
                <h3>
                  <button
                    type="button"
                    data-spot
                    aria-expanded={isOpen}
                    aria-controls={`job-${i}`}
                    onClick={() => setOpen(isOpen ? null : i)}
                    className="group grid w-full grid-cols-[1fr_auto] items-center gap-x-6 gap-y-2 rounded-2xl px-2 py-7 text-left md:grid-cols-[180px_minmax(0,1fr)_auto] md:px-4"
                  >
                    <span className="tnum font-mono text-[12px] text-fg-3 max-md:col-span-2">{job.period}</span>
                    <span className="min-w-0">
                      <span className="block text-[clamp(1.5rem,2.8vw,2.4rem)] font-semibold leading-tight tracking-[-0.045em] transition-transform duration-500 [transition-timing-function:var(--ease-heavy)] group-hover:translate-x-1.5">
                        {job.company}
                      </span>
                      <span className="mt-1 block text-[14px] text-fg-2">{job.role}</span>
                    </span>
                    <span aria-hidden className={cn("grid size-10 place-items-center rounded-full border border-line-2 transition-all duration-500 [transition-timing-function:var(--ease-heavy)]", isOpen ? "rotate-45 bg-fg text-bg" : "group-hover:border-fg")}>
                      <svg width="12" height="12" viewBox="0 0 12 12">
                        <path d="M6 1v10M1 6h10" stroke="currentColor" strokeWidth="1.3" />
                      </svg>
                    </span>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={`job-${i}`}
                      key="body"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="grid gap-6 px-2 pb-9 md:grid-cols-[180px_minmax(0,1fr)_auto] md:px-4">
                        <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-fg-3">{job.place}</span>
                        <div>
                          <ul className="max-w-[78ch] space-y-3">
                            {job.points.map((pt, k) => (
                              <motion.li
                                key={k}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.08 + k * 0.05, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                                className="relative pl-5 text-[15px] leading-relaxed text-fg-2 before:absolute before:left-0 before:top-[0.7em] before:h-px before:w-2.5 before:bg-fg-3"
                              >
                                {pt}
                              </motion.li>
                            ))}
                          </ul>
                          <div className="mt-6 flex flex-wrap gap-2">
                            {job.tags.map((t) => (
                              <span key={t} className="chip">
                                {t}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
