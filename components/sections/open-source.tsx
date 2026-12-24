import { Arrow } from "@/components/fx/arrow";
import { openSource } from "@/content/site";

/** Things other people, and their agents, can install. */
export function OpenSource() {
  return (
    <section id="open-source" aria-labelledby="oss-title" className="shell py-28">
      <div data-reveal>
        <p className="eyebrow">Open source</p>
        <h2 id="oss-title" className="mt-3 text-[clamp(1.6rem,3vw,2.4rem)] font-semibold tracking-[-0.045em]">
          The plumbing, <span className="hand">for anyone.</span>
        </h2>
      </div>
      <div className="mt-12 space-y-6">
        {openSource.map((o) => (
          <article key={o.name} data-reveal className="grid gap-8 border-t border-line pt-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
            <div>
              <h3 className="font-mono text-[clamp(1.6rem,3vw,2.2rem)] tracking-[-0.03em]">{o.name}</h3>
              <p className="lede mt-4 max-w-[48ch]">{o.tagline}</p>
              {o.install && (
                <p className="mt-6 inline-flex items-center gap-3 rounded-xl border border-line-2 bg-bg-2 px-4 py-2.5 font-mono text-sm">
                  <span aria-hidden className="text-fg-3">$</span>
                  {o.install}
                </p>
              )}
              <div className="mt-6 flex flex-wrap gap-2">
                {o.stack.map((s) => (
                  <span key={s} className="chip">
                    {s}
                  </span>
                ))}
              </div>
              <div className="mt-6 flex flex-wrap gap-2">
                {o.links.map((l, i) => (
                  <a key={l.href} href={l.href} target="_blank" rel="noopener" className={i === 0 ? "btn btn-solid" : "btn btn-ghost"} data-magnet>
                    {l.label} <Arrow className={i === 0 ? undefined : "-rotate-45"} />
                  </a>
                ))}
              </div>
            </div>
            <ul className="space-y-4">
              {o.points.map((pt) => (
                <li key={pt} className="relative pl-5 text-[16px] leading-relaxed text-fg-2 before:absolute before:left-0 before:top-[0.75em] before:h-px before:w-2.5 before:bg-fg-3">
                  {pt}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}
