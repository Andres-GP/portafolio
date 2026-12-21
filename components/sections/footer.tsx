import { nav, profile } from "@/content/site";
import { Arrow } from "@/components/fx/arrow";

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="shell grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="text-xl font-semibold tracking-[-0.03em]">{profile.short}</p>
          <p className="mt-2 max-w-[36ch] text-sm text-fg-2">AI engineer in Bogotá. I build LLM systems and try to measure everything.</p>
        </div>
        <nav aria-label="Footer">
          <p className="eyebrow">Index</p>
          <ul className="mt-4 space-y-2 text-sm">
            {nav.map((n) => (
              <li key={n.id}>
                <a href={`/#${n.id}`} className="link-u text-fg-2 hover:text-fg">
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <p className="eyebrow">Elsewhere</p>
          <ul className="mt-4 space-y-2 text-sm">
            {profile.socials.map((s) => (
              <li key={s.label}>
                <a href={s.href} target="_blank" rel="noopener" className="link-u text-fg-2 hover:text-fg">
                  {s.label}
                </a>
              </li>
            ))}
            <li>
              <a href={`mailto:${profile.email}`} className="link-u text-fg-2 hover:text-fg">
                Email
              </a>
            </li>
            <li>
              <a href={profile.cv} target="_blank" rel="noopener" className="link-u text-fg-2 hover:text-fg">
                Résumé (PDF)
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="shell flex flex-wrap items-center justify-between gap-4 border-t border-line py-6 font-mono text-[11px] uppercase tracking-[0.1em] text-fg-3">
        <span>© {new Date().getFullYear()} {profile.name}</span>
        <span className="hidden md:inline">Next.js · three.js · WebGL, designed and built by me</span>
        <a href="#top" className="group inline-flex items-center gap-2 hover:text-fg">
          Back to top <Arrow className="-rotate-90" />
        </a>
      </div>
    </footer>
  );
}
