const items = ["Claude API", "Multi-agent orchestration", "MCP servers", "RAG", "Structured outputs", "Offline evals", "FastAPI", "Python", "TypeScript", "AWS", "OCI", "GitHub Actions", "Prompt caching", "Tool calling"];

export function Marquee() {
  const row = (hidden?: boolean) => (
    <ul className="flex shrink-0 items-center" aria-hidden={hidden}>
      {items.map((t) => (
        <li key={t} className="flex items-center gap-10 pr-10 text-[clamp(1.4rem,3vw,2.4rem)] font-semibold tracking-[-0.04em] text-fg-3">
          {t}
          <span aria-hidden className="inline-block size-2 rotate-45 border border-fg-4" />
        </li>
      ))}
    </ul>
  );
  return (
    <section aria-label="Core stack" className="marquee-wrap overflow-hidden border-y border-line py-7">
      <div className="marquee">
        {row()}
        {row(true)}
      </div>
    </section>
  );
}
