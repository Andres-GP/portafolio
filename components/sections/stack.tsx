import { skills } from "@/content/site";
import { Split } from "@/components/fx/split";

export function Stack() {
  return (
    <section id="stack" className="section !pt-0" aria-labelledby="stack-title">
      <div className="shell">
        <p className="eyebrow" data-reveal>
          Capabilities
        </p>
        <h2 id="stack-title" className="h2 mt-5 max-w-[14ch]">
          <Split text="The toolkit behind" /> <Split text="the work." className="serif font-normal" base={160} />
        </h2>
        <div className="mt-14 grid gap-px overflow-hidden rounded-3xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          {skills.map((g, i) => (
            <div key={g.group} data-spot className="bg-bg p-7 md:p-8" data-reveal style={{ ["--d" as string]: i * 80 }}>
              <div className="flex items-baseline justify-between">
                <h3 className="text-lg font-semibold tracking-[-0.03em]">{g.group}</h3>
                <span className="tnum font-mono text-[11px] text-fg-4">{String(i + 1).padStart(2, "0")}</span>
              </div>
              <ul className="mt-6 flex flex-wrap gap-2">
                {g.items.map((it) => (
                  <li key={it} className="chip">
                    {it}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
