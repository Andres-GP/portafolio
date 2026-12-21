import { method } from "@/content/site";
import { Split } from "@/components/fx/split";

export function Method() {
  return (
    <section id="method" className="section" aria-labelledby="method-title">
      <div className="shell">
        <div className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-end">
          <div>
            <p className="eyebrow" data-reveal>
              Method
            </p>
            <h2 id="method-title" className="h2 mt-5">
              <Split text="AI, tested like" /> <Split text="a trading strategy." className="serif font-normal" base={220} />
            </h2>
          </div>
          <p className="lede max-w-[46ch] lg:justify-self-end" data-reveal style={{ ["--d" as string]: 150 }}>
            My background in quantitative research shapes how I ship LLM systems: no metric, no release. Every agent output is checkable, every change is evaluated out of sample, and cost and latency are first-class numbers.
          </p>
        </div>

        <div className="relative mt-16 lg:mt-24">
          <div className="wire left-[55px] right-[calc((100%_-_60px)/4_-_55px)] top-[55px] hidden lg:block" aria-hidden>
            <i />
            <i />
            <i />
          </div>
          <ol className="relative grid gap-4 lg:grid-cols-4 lg:gap-5">
            {method.map((m, i) => (
              <li key={m.k} data-reveal style={{ ["--d" as string]: i * 110 }}>
                <div data-spot data-tilt="4" className="flex h-full gap-5 rounded-3xl border border-line bg-surface p-6 transition-colors duration-500 hover:border-line-2 max-lg:items-start lg:flex-col lg:p-7">
                  <span className="relative z-10 grid size-[54px] shrink-0 place-items-center rounded-full border border-line-2 bg-bg font-mono text-xs ">{m.k}</span>
                  <div>
                    <h3 className="text-xl font-semibold tracking-[-0.03em]">{m.title}</h3>
                    <p className="mt-3 text-[14.5px] leading-relaxed text-fg-2">{m.body}</p>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
