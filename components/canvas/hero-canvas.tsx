"use client";
import { useEffect, useRef, useState } from "react";
import { useTheme } from "@/lib/theme";
import { clamp } from "@/lib/utils";
import type { Stage } from "@/lib/three/stage";
import type { HeroHandles } from "@/lib/three/hero-scene";

/**
 * Hero WebGL. three.js is imported inside the effect, after first paint and the intro, so it never
 * blocks LCP. Falls back to a soft CSS glow if WebGL is unavailable.
 */
export function HeroCanvas() {
  const host = useRef<HTMLDivElement>(null);
  const theme = useTheme();
  const themeRef = useRef(theme);
  const stageRef = useRef<Stage | null>(null);
  const sceneRef = useRef<HeroHandles | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let dispose = () => {};
    const el = host.current;
    if (!el) return;
    const introOff = document.documentElement.dataset.intro === "off";
    const go = async () => {
      const [{ createStage }, { buildHero }] = await Promise.all([import("@/lib/three/stage"), import("@/lib/three/hero-scene")]);
      if (cancelled) return;
      const mobile = window.innerWidth < 768;
      const section = el.closest("section") ?? el;
      let scroll = 0;
      const onScroll = () => {
        scroll = clamp(window.scrollY / Math.max(1, section.clientHeight));
      };
      onScroll();
      window.addEventListener("scroll", onScroll, { passive: true });
      const stage = createStage(el, { fov: 35, theme: themeRef.current, bloom: { strength: 0.7, radius: 0.55, threshold: 0.55 }, grain: 0.035, vignette: 0.32, aberration: 0.7, fps: 60 }, (s, t, dt) => sceneRef.current?.update(t, dt, s, scroll));
      if (!stage) {
        window.removeEventListener("scroll", onScroll);
        setFailed(true);
        return;
      }
      stageRef.current = stage;
      const scene = buildHero(stage, { mobile });
      scene.setTheme(themeRef.current);
      sceneRef.current = scene;
      stage.start();
      dispose = () => {
        window.removeEventListener("scroll", onScroll);
        sceneRef.current = null;
        stageRef.current = null;
        stage.dispose();
      };
    };
    const idle = (cb: () => void) => {
      if (typeof window.requestIdleCallback === "function") window.requestIdleCallback(cb, { timeout: 1500 });
      else window.setTimeout(cb, 200);
    };
    const timer = window.setTimeout(() => idle(() => go().catch(() => setFailed(true))), introOff ? 250 : 900);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      dispose();
    };
  }, []);

  useEffect(() => {
    themeRef.current = theme;
    sceneRef.current?.setTheme(theme);
    stageRef.current?.setTheme(theme);
  }, [theme]);

  return (
    <div className="absolute inset-0" aria-hidden>
      <div className="stage-fallback" />
      {!failed && <div ref={host} className="stage-host" />}
    </div>
  );
}
