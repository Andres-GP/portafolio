"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { prefersReducedMotion } from "@/lib/utils";

declare global {
  interface Window {
    __lenis?: Lenis;
  }
}

/** Smooth scroll is still native scroll underneath (sticky, IO and a11y keep working). */
export function useSmoothScroll() {
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const lenis = new Lenis({ duration: 1.15, easing: (t) => 1 - Math.pow(1 - t, 4), touchMultiplier: 1.4 });
    window.__lenis = lenis;
    let raf = 0;
    const loop = (time: number) => {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
      window.__lenis = undefined;
    };
  }, []);
}

/** In-page anchors glide (and respect the fixed nav); also works for "/#id" links while on the home page. */
export function useAnchorScroll() {
  const pathname = usePathname();
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname !== location.pathname || !url.hash) return;
      const el = url.hash === "#top" ? document.body : document.querySelector(decodeURIComponent(url.hash));
      if (!el) return;
      e.preventDefault();
      history.pushState(null, "", url.hash === "#top" ? location.pathname : url.hash);
      if (window.__lenis) window.__lenis.scrollTo(el as HTMLElement, { offset: url.hash === "#top" ? 0 : -1 });
      else (el as HTMLElement).scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [pathname]);
}

/** One IntersectionObserver for the whole page: anything with [data-io] or [data-reveal] gets `.in` once. */
export function useRevealObserver() {
  const pathname = usePathname();
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.classList.add("in");
          io.unobserve(e.target);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.05 },
    );
    const scan = () => document.querySelectorAll("[data-io]:not(.in),[data-reveal]:not(.in)").forEach((el) => io.observe(el));
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, [pathname]);
}

/**
 * Light that follows the cursor on [data-spot], gentle 3D tilt on [data-tilt], magnetism on [data-magnet],
 * and cursor coordinates (--cx/--cy px, --px/--py in -1..1) on [data-parallax] for image hovers.
 * A single passive listener, batched to one rAF (AlphacaHub useAmbientFx).
 */
export function useAmbientFx() {
  useEffect(() => {
    if (prefersReducedMotion() || matchMedia("(pointer: coarse)").matches) return;
    let raf = 0;
    let last: PointerEvent | null = null;
    let tilted: HTMLElement | null = null;
    let magnet: HTMLElement | null = null;
    const untilt = () => {
      if (!tilted) return;
      tilted.style.removeProperty("--rx");
      tilted.style.removeProperty("--ry");
      tilted = null;
    };
    const unmagnet = () => {
      if (!magnet) return;
      magnet.style.removeProperty("--mag-x");
      magnet.style.removeProperty("--mag-y");
      magnet = null;
    };
    const apply = () => {
      raf = 0;
      const e = last;
      if (!e) return;
      const t = e.target instanceof Element ? e.target : null;
      const spot = t?.closest<HTMLElement>("[data-spot]");
      if (spot) {
        const r = spot.getBoundingClientRect();
        spot.style.setProperty("--mx", `${e.clientX - r.left}px`);
        spot.style.setProperty("--my", `${e.clientY - r.top}px`);
      }
      const par = t?.closest<HTMLElement>("[data-parallax]");
      if (par) {
        const r = par.getBoundingClientRect();
        const x = e.clientX - r.left;
        const y = e.clientY - r.top;
        par.style.setProperty("--cx", `${x}px`);
        par.style.setProperty("--cy", `${y}px`);
        par.style.setProperty("--px", `${(x / r.width - 0.5) * 2}`);
        par.style.setProperty("--py", `${(y / r.height - 0.5) * 2}`);
      }
      const tilt = t?.closest<HTMLElement>("[data-tilt]") ?? null;
      if (tilt !== tilted) untilt();
      if (tilt) {
        const r = tilt.getBoundingClientRect();
        const k = Number(tilt.dataset.tilt) || 5;
        tilt.style.setProperty("--rx", `${((e.clientY - r.top) / r.height - 0.5) * -k}deg`);
        tilt.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - 0.5) * k * 1.3}deg`);
        tilted = tilt;
      }
      const m = t?.closest<HTMLElement>("[data-magnet]") ?? null;
      if (m !== magnet) unmagnet();
      if (m) {
        const r = m.getBoundingClientRect();
        const k = Number(m.dataset.magnet) || 8;
        m.style.setProperty("--mag-x", `${((e.clientX - (r.left + r.width / 2)) / r.width) * k}px`);
        m.style.setProperty("--mag-y", `${((e.clientY - (r.top + r.height / 2)) / r.height) * k}px`);
        magnet = m;
      }
    };
    const onMove = (e: PointerEvent) => {
      last = e;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    const release = () => {
      untilt();
      unmagnet();
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", release);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", release);
      if (raf) cancelAnimationFrame(raf);
      release();
    };
  }, []);
}

/** Blend-mode cursor: a dot that tracks exactly and a ring that trails and swells over interactive things. */
export function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (prefersReducedMotion() || matchMedia("(pointer: coarse)").matches) return;
    const el = ref.current!;
    const pos = { x: -100, y: -100 };
    const lag = { x: -100, y: -100 };
    let raf = 0;
    let seen = false;
    const onMove = (e: PointerEvent) => {
      pos.x = e.clientX;
      pos.y = e.clientY;
      if (!seen) {
        seen = true;
        lag.x = pos.x;
        lag.y = pos.y;
        el.classList.remove("is-hidden");
      }
      const t = e.target instanceof Element ? e.target : null;
      el.classList.toggle("is-hover", !!t?.closest("a,button,[role=button],input,textarea,label,[data-cursor]"));
    };
    const loop = () => {
      lag.x += (pos.x - lag.x) * 0.18;
      lag.y += (pos.y - lag.y) * 0.18;
      dot.current!.style.transform = `translate3d(${pos.x}px,${pos.y}px,0)`;
      ring.current!.style.transform = `translate3d(${lag.x}px,${lag.y}px,0)`;
      raf = requestAnimationFrame(loop);
    };
    const hide = () => el.classList.add("is-hidden");
    raf = requestAnimationFrame(loop);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", hide);
    document.documentElement.classList.add("has-cursor");
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", hide);
      document.documentElement.classList.remove("has-cursor");
    };
  }, []);
  return (
    <div ref={ref} className="cursor is-hidden" aria-hidden>
      <div ref={ring} className="cursor-ring" />
      <div ref={dot} className="cursor-dot" />
    </div>
  );
}
