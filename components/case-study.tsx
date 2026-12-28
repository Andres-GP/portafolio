import Link from "next/link";
import type { Project } from "@/content/site";
import { Split } from "@/components/fx/split";
import { Arrow } from "@/components/fx/arrow";
import { ArchitectureDiagram } from "@/components/diagram";

/** Case-study template: problem → approach → architecture → evaluation → results → lessons. */
export function CaseStudy({ project: p, next }: { project: Project; next?: Project }) {
  const blocks = (
    [
      { id: "problem", title: "The problem", body: p.problem },
      { id: "approach", title: "How I went about it", list: p.approach },
      { id: "ai", title: "The AI engineering, piece by piece", ai: p.aiEngineering },
      { id: "architecture", title: "How it’s built", list: p.architecture },
      { id: "testing", title: "How I tested it", body: p.evaluation },
      { id: "lessons", title: "What broke, what I learned", list: p.lessons },
    ] as { id: string; title: string; body?: string; list?: string[]; ai?: Project["aiEngineering"] }[]
  )
    .filter((b) => b.body || b.list?.length || b.ai?.length)
    .map((b, i) => ({ ...b, k: String(i + 1).padStart(2, "0") }));

  return (
    <article>
      <header className="shell pb-16 pt-36 md:pt-44">
        <Link href="/#work" className="eyebrow link-u inline-flex items-center gap-2 hover:text-fg">
          <Arrow className="rotate-180" /> All work
        </Link>
        <div className="mt-10 flex flex-wrap items-center gap-3">
          <span className="tnum font-mono text-sm text-fg-3">{p.index}</span>
          <span className="eyebrow">{p.domain}</span>
          {p.year && <span className="chip">{p.year}</span>}
          {p.role && <span className="chip">{p.role}</span>}
        </div>
        <h1 className="display mt-6 max-w-[16ch] text-[clamp(2.8rem,8vw,7.5rem)]">
          <Split text={p.title} />
        </h1>
        <p className="lede mt-8 max-w-[60ch]" data-reveal>
          {p.tagline}
        </p>
        {p.metrics?.length ? (
          <dl className="mt-14 grid grid-cols-2 border-t border-line md:grid-cols-4" data-reveal>
            {p.metrics.map((m) => (
              <div key={m.label} className="border-line py-6 pr-4 md:border-l md:pl-5 md:first:border-l-0 md:first:pl-0">
                <dd className="text-[clamp(1.8rem,3.4vw,3rem)] font-semibold leading-none tracking-[-0.045em]">{m.value}</dd>
                <dt className="mt-2 text-sm text-fg-3">{m.label}</dt>
              </div>
            ))}
          </dl>
        ) : null}
      </header>

      {p.demo && (
        <section className="shell pb-24" data-reveal aria-label={`${p.title}, live`}>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Live, not a screenshot</p>
              <h2 className="mt-3 text-[clamp(1.6rem,3vw,2.4rem)] font-semibold tracking-[-0.04em]">
                Go ahead, <span className="hand">click around.</span>
              </h2>
            </div>
            <a href={p.demo.url} target="_blank" rel="noopener" className="link-u inline-flex items-center gap-2 text-sm text-fg-2 hover:text-fg">
              Open it full screen <Arrow className="-rotate-45" />
            </a>
          </div>
          <div className="mt-8 overflow-hidden rounded-[20px] border border-line-2 bg-bg-2">
            <div className="flex items-center gap-3 border-b border-line px-4 py-3">
              <span aria-hidden className="flex gap-1.5">
                <span className="size-2.5 rounded-full border border-line-2" />
                <span className="size-2.5 rounded-full border border-line-2" />
                <span className="size-2.5 rounded-full border border-line-2" />
              </span>
              <span className="truncate font-mono text-[11px] text-fg-3">{p.demo.embed.replace("https://", "")}</span>
            </div>
            <iframe src={p.demo.embed} title={`${p.title}, live app`} loading="lazy" className="block h-[72vh] min-h-[520px] w-full bg-white" />
          </div>
        </section>
      )}

      <div className="shell grid gap-16 pb-32 grid-cols-[minmax(0,1fr)] lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="lg:sticky lg:top-28 lg:self-start">
          <p className="eyebrow">Stack</p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {p.stack.map((s) => (
              <li key={s} className="chip">
                {s}
              </li>
            ))}
          </ul>
          {p.links?.length ? (
            <ul className="mt-8 space-y-2 text-sm">
              {p.links.map((l) => (
                <li key={l.href}>
                  <a href={l.href} target="_blank" rel="noopener" className="link-u inline-flex items-center gap-2">
                    {l.label} <Arrow />
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </aside>
        <div className="space-y-20">
          {blocks.map((b) => (
            <section key={b.id} id={b.id} data-reveal className="grid scroll-mt-28 gap-6 border-t border-line pt-8 grid-cols-[minmax(0,1fr)] md:grid-cols-[80px_minmax(0,1fr)]">
              <span className="tnum font-mono text-sm text-fg-3">{b.k}</span>
              <div>
                <h2 className="text-[clamp(1.6rem,3vw,2.4rem)] font-semibold tracking-[-0.04em]">{b.title}</h2>
                {b.ai && <AiList items={b.ai} className="mt-6" />}
                {b.id === "architecture" && p.diagram && (
                  <div className="mt-6">
                    <ArchitectureDiagram diagram={p.diagram} title={p.title} />
                  </div>
                )}
                {b.body && <p className="lede mt-5 max-w-[68ch]">{b.body}</p>}
                {b.list && (
                  <ul className="mt-5 max-w-[68ch] space-y-3">
                    {b.list.map((x) => (
                      <li key={x} className="relative pl-5 text-[16px] leading-relaxed text-fg-2 before:absolute before:left-0 before:top-[0.75em] before:h-px before:w-2.5 before:bg-fg-3">
                        {x}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>
          ))}
        </div>
      </div>

      {next && (
        <Link href={next.status === "live" ? `/work/${next.slug}` : "/#work"} className="group block border-t border-line">
          <div className="shell flex items-end justify-between gap-6 py-16">
            <div>
              <p className="eyebrow">Next · {next.index}</p>
              <p className="mt-4 text-[clamp(2rem,6vw,5rem)] font-semibold leading-none tracking-[-0.05em] transition-transform duration-700 [transition-timing-function:var(--ease-heavy)] group-hover:translate-x-3">
                {next.status === "live" ? next.title : next.domain}
              </p>
            </div>
            <span className="grid size-14 place-items-center rounded-full border border-line-2 transition-colors duration-300 group-hover:bg-fg group-hover:text-bg">
              <Arrow />
            </span>
          </div>
        </Link>
      )}
    </article>
  );
}

/** Technique on the left, what it does in this project on the right. */
export function AiList({ items, className }: { items: NonNullable<Project["aiEngineering"]>; className?: string }) {
  return (
    <dl className={`grid gap-px overflow-hidden rounded-[18px] border border-line bg-line sm:grid-cols-2 ${className ?? ""}`}>
      {items.map((it) => (
        <div key={it.what} className="bg-bg p-5">
          <dt className="text-[15px] font-semibold tracking-[-0.02em]">{it.what}</dt>
          <dd className="mt-2 text-[14.5px] leading-relaxed text-fg-2">{it.how}</dd>
        </div>
      ))}
    </dl>
  );
}
