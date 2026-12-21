import { certifications, education } from "@/content/site";
import { Split } from "@/components/fx/split";

export function Credentials() {
  const groups = Array.from(new Set(certifications.map((c) => c.group)));
  return (
    <section id="credentials" className="section" aria-labelledby="credentials-title">
      <div className="shell grid gap-16 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <div>
          <p className="eyebrow" data-reveal>
            Education
          </p>
          <h2 id="credentials-title" className="h2 mt-5">
            <Split text="Always" /> <Split text="studying." className="serif font-normal" base={120} />
          </h2>
          <ul className="mt-12 space-y-px">
            {education.map((e, i) => (
              <li key={e.title} data-reveal style={{ ["--d" as string]: i * 90 }} className="border-t border-line py-6">
                <p className="tnum font-mono text-[11px] text-fg-3">{e.period}</p>
                <h3 className="mt-2 text-lg font-semibold leading-snug tracking-[-0.025em]">{e.title}</h3>
                <p className="mt-1 text-sm text-fg-2">
                  {e.org}
                  {e.note ? <span className="text-fg-3"> · {e.note}</span> : null}
                </p>
              </li>
            ))}
          </ul>
        </div>
        <div className="lg:pt-[7.5rem]">
          <p className="eyebrow" data-reveal>
            Certifications · 2026
          </p>
          <div className="mt-6 space-y-10">
            {groups.map((g) => (
              <div key={g}>
                <h3 className="font-mono text-[11px] uppercase tracking-[0.12em] text-fg-3" data-reveal>
                  {g}
                </h3>
                <ul className="mt-3 border-t border-line">
                  {certifications
                    .filter((c) => c.group === g)
                    .map((c, i) => (
                      <li key={c.title} data-reveal data-spot style={{ ["--d" as string]: i * 60 }} className="grid grid-cols-[1fr_auto] items-baseline gap-4 border-b border-line px-1 py-4">
                        <span className="text-[15px] leading-snug">{c.title}</span>
                        <span className="text-right font-mono text-[11px] text-fg-3">{c.org}</span>
                      </li>
                    ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
