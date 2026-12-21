import { HeroCanvas } from "@/components/canvas/hero-canvas";
import { Counter } from "@/components/fx/counter";
import { Scramble } from "@/components/fx/scramble";
import { MaskLines } from "@/components/fx/split";
import { LocalTime } from "@/components/fx/local-time";
import { Arrow } from "@/components/fx/arrow";
import { Scribble } from "@/components/fx/scribble";
import { profile } from "@/content/site";

const after = (ms: number) => `calc(var(--intro) + ${ms}ms)`;

export function Hero() {
  return (
    <section id="top" className="relative min-h-[100svh] overflow-hidden" aria-labelledby="hero-title">
      <HeroCanvas />
      {/* Legibility veil: text sits on the left, the core breathes on the right. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,var(--bg)_0%,color-mix(in_srgb,var(--bg)_70%,transparent)_34%,transparent_62%)] max-md:bg-[linear-gradient(0deg,var(--bg)_8%,color-mix(in_srgb,var(--bg)_55%,transparent)_48%,transparent_70%)]" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-bg to-transparent" />

      <div className="shell relative z-10 flex min-h-[100svh] flex-col justify-end pb-8 pt-28 md:pb-10">
        <div data-reveal className="in mb-8 flex flex-wrap items-center gap-x-5 gap-y-2" style={{ ["--d" as string]: 0, animationDelay: after(150) }}>
          <span className="flex items-center gap-2.5 rounded-full border border-line py-1 pl-1 pr-3 font-mono text-[11px] text-fg-2">
            <img src={profile.photo.src} srcSet={profile.photo.srcSet} sizes="28px" width={28} height={28} alt="" className="size-7 rounded-full object-cover object-[50%_30%] grayscale" fetchPriority="low" />
            <span className="live-dot" aria-hidden />
            {profile.availability}
          </span>
          <Scramble text="LLMs · AGENTS · RAG · MCP · EVALS" className="eyebrow hidden sm:inline" delay={900} />
        </div>

        <h1 id="hero-title" className="display max-w-[15ch] text-[clamp(3rem,9.2vw,9.5rem)]">
          <MaskLines
            immediate
            base={after(80)}
            lines={[
              "I build AI systems",
              <>
                that don’t fall apart <Scribble>in prod.</Scribble>
              </>,
            ]}
          />
        </h1>

        <div className="mt-10 grid gap-10 md:mt-14 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-end">
          <div data-reveal className="in" style={{ animationDelay: after(350) }}>
            <p className="lede max-w-[54ch]">{profile.intro}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#work" className="btn btn-solid" data-magnet>
                See the work <Arrow />
              </a>
              <a href="#contact" className="btn btn-ghost" data-magnet>
                Say hi
              </a>
            </div>
          </div>

          <dl data-reveal className="in grid grid-cols-2 border-t border-line sm:grid-cols-4" style={{ animationDelay: after(480) }}>
            {profile.stats.map((s, i) => (
              <div key={s.label} className="border-line py-5 pr-4 sm:border-l sm:pl-4 sm:first:border-l-0 sm:first:pl-0">
                <dd className="text-[clamp(1.8rem,3vw,2.6rem)] font-semibold leading-none tracking-[-0.04em]">
                  <Counter value={s.value} suffix={s.suffix} pad={s.value < 10 ? 2 : 1} delay={i * 90} />
                </dd>
                <dt className="mt-2 text-[12px] leading-snug text-fg-3">{s.label}</dt>
              </div>
            ))}
          </dl>
        </div>

        <div data-reveal className="in mt-10 flex items-center justify-between border-t border-line pt-5 font-mono text-[11px] uppercase tracking-[0.12em] text-fg-3" style={{ animationDelay: after(600) }}>
          <span>
            {profile.location} · <LocalTime className="text-fg-2" />
          </span>
          <span className="hidden sm:inline">{profile.tzLabel}</span>
          <a href="#work" className="group flex items-center gap-2 text-fg-2 hover:text-fg">
            Scroll
            <span className="relative block h-6 w-px overflow-hidden bg-line-2">
              <span className="absolute inset-x-0 top-0 h-2 bg-fg [animation:comet-v_1.8s_var(--ease-inout)_infinite]" />
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
