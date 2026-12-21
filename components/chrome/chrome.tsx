"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { nav, profile } from "@/content/site";
import { toggleTheme, useTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";
import { Arrow } from "@/components/fx/arrow";
import { Cursor, useAmbientFx, useAnchorScroll, useRevealObserver, useSmoothScroll } from "./effects";

export function Chrome() {
  useSmoothScroll();
  useAnchorScroll();
  useRevealObserver();
  useAmbientFx();
  return (
    <>
      <ScrollProgress />
      <Nav />
      <Cursor />
    </>
  );
}

function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.4 });
  return <motion.div aria-hidden className="fixed inset-x-0 top-0 z-[70] h-px origin-left bg-fg" style={{ scaleX }} />;
}

function useActiveSection(ids: string[]) {
  const [active, setActive] = useState<string | null>(null);
  const pathname = usePathname();
  useEffect(() => {
    if (pathname !== "/") return setActive(null);
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [ids, pathname]);
  return active;
}

const ids = nav.map((n) => n.id);

function Nav() {
  const active = useActiveSection(ids);
  const theme = useTheme();
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      setHidden(y > 400 && y > lastY + 2);
      if (y < lastY - 2) setHidden(false);
      lastY = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    if (open) window.__lenis?.stop();
    else window.__lenis?.start();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-[60] transition-transform duration-700 [transition-timing-function:var(--ease-heavy)]",
          hidden && !open ? "-translate-y-full" : "translate-y-0",
        )}
      >
        <div className="shell flex h-[72px] items-center justify-between gap-4">
          <Link href="/#top" className="group flex items-center gap-3">
            <span aria-hidden className="grid size-9 place-items-center rounded-full border border-line-2 font-mono text-[11px] font-semibold tracking-tight transition-colors duration-300 group-hover:bg-fg group-hover:text-bg">
              AG
            </span>
            <span className="sr-only sm:hidden">{profile.short} — home</span>
            <span className="hidden flex-col leading-tight sm:flex">
              <span className="text-[13px] font-medium">{profile.short}</span>
              <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-fg-3">{profile.role}</span>
            </span>
          </Link>

          <nav
            aria-label="Primary"
            className={cn(
              "absolute left-1/2 hidden -translate-x-1/2 items-center rounded-full border p-1 transition-[background-color,border-color,backdrop-filter] duration-500 md:flex",
              scrolled ? "border-line bg-[color-mix(in_srgb,var(--bg)_70%,transparent)] backdrop-blur-xl" : "border-transparent",
            )}
          >
            {nav.map((n) => (
              <Link key={n.id} href={`/#${n.id}`} className="relative rounded-full px-4 py-2 text-[13px] text-fg-2 transition-colors duration-300 hover:text-fg" aria-current={active === n.id ? "true" : undefined}>
                {active === n.id && (
                  <motion.span layoutId="nav-glider" className="absolute inset-0 -z-10 rounded-full bg-surface-2 ring-1 ring-line" transition={{ type: "spring", stiffness: 380, damping: 32, mass: 0.9 }} />
                )}
                <span className={cn(active === n.id && "text-fg")}>{n.label}</span>
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={(e) => toggleTheme({ x: e.clientX, y: e.clientY })}
              className="grid size-10 place-items-center rounded-full border border-line-2 transition-colors duration-300 hover:border-fg"
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
              data-magnet="6"
            >
              <ThemeGlyph dark={theme === "dark"} />
            </button>
            <a href={profile.cv} target="_blank" rel="noopener" className="btn btn-solid hidden !h-10 !px-4 !text-[13px] sm:inline-flex" data-magnet="6">
              Résumé
              <Arrow />
            </a>
            <button
              type="button"
              className="grid size-10 place-items-center rounded-full border border-line-2 md:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((o) => !o)}
            >
              <span className="relative block h-2.5 w-4">
                <span className={cn("absolute left-0 h-px w-4 bg-fg transition-all duration-500", open ? "top-1/2 rotate-45" : "top-0")} />
                <span className={cn("absolute left-0 h-px w-4 bg-fg transition-all duration-500", open ? "top-1/2 -rotate-45" : "top-full")} />
              </span>
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            className="fixed inset-0 z-[55] flex flex-col justify-end bg-bg px-[var(--pad)] pb-10 pt-24 md:hidden"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
          >
            <nav aria-label="Mobile" className="flex flex-col">
              {nav.map((n, i) => (
                <motion.div key={n.id} initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.15 + i * 0.06, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}>
                  <Link href={`/#${n.id}`} onClick={() => setOpen(false)} className="flex items-baseline justify-between border-b border-line py-4 text-4xl font-semibold tracking-[-0.04em]">
                    {n.label}
                    <span className="font-mono text-xs text-fg-3">0{i + 1}</span>
                  </Link>
                </motion.div>
              ))}
            </nav>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={profile.cv} target="_blank" rel="noopener" className="btn btn-solid">
                Résumé <Arrow />
              </a>
              {profile.socials.map((s) => (
                <a key={s.label} href={s.href} target="_blank" rel="noopener" className="btn btn-ghost">
                  {s.label}
                </a>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function ThemeGlyph({ dark }: { dark: boolean }) {
  // Half-filled disc that rotates 180° between themes: literally "black and white, or vice versa".
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden className="transition-transform duration-700 [transition-timing-function:var(--ease-heavy)]" style={{ transform: `rotate(${dark ? 0 : 180}deg)` }}>
      <circle cx="8" cy="8" r="7" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <path d="M8 1a7 7 0 0 1 0 14Z" fill="currentColor" />
    </svg>
  );
}
