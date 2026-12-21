"use client";
import { useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { profile } from "@/content/site";
import { contactSchema } from "@/lib/contact";
import { MaskLines } from "@/components/fx/split";
import { Arrow } from "@/components/fx/arrow";
import { LocalTime } from "@/components/fx/local-time";
import { cn } from "@/lib/utils";

type State = { kind: "idle" } | { kind: "sending" } | { kind: "sent" } | { kind: "error"; message: string };

export function Contact() {
  const [state, setState] = useState<State>({ kind: "idle" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    const parsed = contactSchema.safeParse(data);
    if (!parsed.success) {
      const errs: Record<string, string> = {};
      parsed.error.issues.forEach((i) => {
        const k = String(i.path[0]);
        if (!errs[k]) errs[k] = i.message;
      });
      setErrors(errs);
      return;
    }
    setErrors({});
    setState({ kind: "sending" });
    try {
      const res = await fetch("/api/send", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(parsed.data) });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(json.error || "Something went wrong.");
      setState({ kind: "sent" });
      form.reset();
    } catch (err) {
      setState({ kind: "error", message: err instanceof Error ? err.message : "Something went wrong." });
    }
  };

  return (
    <section id="contact" className="section !pb-10" aria-labelledby="contact-title">
      <div className="shell">
        <p className="eyebrow" data-reveal>
          Contact
        </p>
        <h2 id="contact-title" className="display mt-6 text-[clamp(3rem,10vw,10rem)]">
          <MaskLines lines={["Let’s build", <span key="b" className="serif font-normal">something measurable.</span>]} />
        </h2>

        <div className="mt-16 grid gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-20">
          <div data-reveal className="flex flex-col gap-8">
            <p className="lede max-w-[44ch]">
              Hiring for an AI engineering role, or need an LLM system built and shipped? Tell me about it — I usually reply within a day.
            </p>
            <div>
              <button type="button" onClick={copy} className="group flex items-center gap-4 text-left" data-cursor>
                <span className="link-u text-[clamp(1.2rem,2.4vw,1.9rem)] font-semibold tracking-[-0.035em]">{profile.email}</span>
                <span className="relative grid h-8 min-w-16 place-items-center overflow-hidden rounded-full border border-line-2 px-3 font-mono text-[11px] text-fg-2">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span key={copied ? "c" : "n"} initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -12, opacity: 0 }} transition={{ duration: 0.25 }}>
                      {copied ? "Copied" : "Copy"}
                    </motion.span>
                  </AnimatePresence>
                </span>
              </button>
              <span className="sr-only" aria-live="polite">
                {copied ? "Email copied to clipboard" : ""}
              </span>
            </div>
            <dl className="grid grid-cols-2 gap-6 border-t border-line pt-8 text-sm">
              <div>
                <dt className="eyebrow">Based in</dt>
                <dd className="mt-2">
                  {profile.location} · <LocalTime />
                </dd>
              </div>
              <div>
                <dt className="eyebrow">Hours</dt>
                <dd className="mt-2">{profile.tzLabel}</dd>
              </div>
              <div>
                <dt className="eyebrow">Languages</dt>
                <dd className="mt-2">{profile.languages}</dd>
              </div>
              <div>
                <dt className="eyebrow">Elsewhere</dt>
                <dd className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                  {profile.socials.map((s) => (
                    <a key={s.label} href={s.href} target="_blank" rel="noopener" className="link-u">
                      {s.label}
                    </a>
                  ))}
                  <a href={profile.cv} target="_blank" rel="noopener" className="link-u">
                    Résumé
                  </a>
                </dd>
              </div>
            </dl>
          </div>

          <form onSubmit={submit} noValidate className="relative" data-reveal style={{ ["--d" as string]: 120 }}>
            <div className="grid gap-x-6 sm:grid-cols-2">
              <Field name="name" label="Name" autoComplete="name" error={errors.name} />
              <Field name="email" label="Email" type="email" autoComplete="email" error={errors.email} />
            </div>
            <Field name="message" label="What are you building?" textarea error={errors.message} />
            {/* Honeypot */}
            <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
              <label>
                Company <input name="company" tabIndex={-1} autoComplete="off" />
              </label>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-5">
              <button type="submit" disabled={state.kind === "sending"} className="btn btn-solid disabled:opacity-60" data-magnet>
                {state.kind === "sending" ? "Sending…" : "Send message"} <Arrow />
              </button>
              <p role="status" aria-live="polite" className={cn("text-sm", state.kind === "error" ? "text-fg" : "text-fg-2")}>
                {state.kind === "sent" && "Thanks — message received. I’ll get back to you soon."}
                {state.kind === "error" && state.message}
              </p>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}

function Field({ name, label, type = "text", textarea, error, autoComplete }: { name: string; label: string; type?: string; textarea?: boolean; error?: string; autoComplete?: string }) {
  const cls =
    "peer w-full resize-none border-0 border-b border-line-2 bg-transparent px-0 pb-3 pt-7 text-[17px] text-fg outline-none transition-colors duration-300 placeholder:text-transparent focus:border-fg focus-visible:outline-none";
  return (
    <div className="relative mb-2">
      {textarea ? (
        <textarea id={`f-${name}`} name={name} rows={4} placeholder={label} className={cls} aria-invalid={!!error} aria-describedby={error ? `e-${name}` : undefined} />
      ) : (
        <input id={`f-${name}`} name={name} type={type} placeholder={label} autoComplete={autoComplete} className={cls} aria-invalid={!!error} aria-describedby={error ? `e-${name}` : undefined} />
      )}
      <label
        htmlFor={`f-${name}`}
        className="pointer-events-none absolute left-0 top-7 origin-left text-[17px] text-fg-3 transition-all duration-500 [transition-timing-function:var(--ease-heavy)] peer-focus:top-1 peer-focus:scale-[0.72] peer-focus:text-fg-2 peer-[:not(:placeholder-shown)]:top-1 peer-[:not(:placeholder-shown)]:scale-[0.72]"
      >
        {label}
      </label>
      <span aria-hidden className="absolute bottom-0 left-0 h-px w-full origin-left scale-x-0 bg-fg transition-transform duration-700 [transition-timing-function:var(--ease-heavy)] peer-focus:scale-x-100" style={textarea ? { bottom: 6 } : undefined} />
      {error && (
        <p id={`e-${name}`} className="mt-2 font-mono text-[11.5px] text-fg">
          ↳ {error}
        </p>
      )}
    </div>
  );
}
