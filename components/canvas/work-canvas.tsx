"use client";
import { useEffect, useRef, useState, type MutableRefObject } from "react";
import { useTheme } from "@/lib/theme";
import type { Stage } from "@/lib/three/stage";
import type { WorkHandles } from "@/lib/three/work-scene";

/**
 * Shared particle system for the Work section. Mounts when the section gets close to the viewport;
 * `morph` (0…2) is written by the section's scroll handler and read every frame — no React re-renders.
 * Scene labels are projected from 3D into crisp HTML.
 */
export function WorkCanvas({ morph }: { morph: MutableRefObject<number> }) {
  const host = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const theme = useTheme();
  const themeRef = useRef(theme);
  const stageRef = useRef<Stage | null>(null);
  const sceneRef = useRef<WorkHandles | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let cancelled = false;
    let dispose = () => {};
    const mount = async () => {
      const [THREE, { createStage }, { buildWork }] = await Promise.all([import("three"), import("@/lib/three/stage"), import("@/lib/three/work-scene")]);
      if (cancelled) return;
      const mobile = window.innerWidth < 768;
      const v = new THREE.Vector3();
      const nodes = new Map<string, HTMLSpanElement>();
      const stage = createStage(el, { fov: 34, theme: themeRef.current, env: false, shift: (w) => (w >= 1024 ? { x: 0.17, y: 0 } : { x: 0, y: 0.18 }), bloom: { strength: 0.65, radius: 0.5, threshold: 0.45 }, grain: 0.03, vignette: 0.38, aberration: 0.8, fps: 60 }, (s, t, dt) => {
        const scene = sceneRef.current;
        if (!scene) return;
        const m = morph.current;
        scene.update(t, dt, s, m);
        scene.group.updateMatrixWorld();
        for (const l of scene.labels) {
          const node = nodes.get(l.id);
          if (!node) continue;
          const w = Math.max(0, 1 - Math.abs(m - l.form) * 2.2);
          v.copy(l.pos).applyMatrix4(scene.group.matrixWorld).project(s.camera);
          // Never let a label sit behind the text column on desktop.
          const behindCopy = s.size.w >= 1024 && (v.x * 0.5 + 0.5) < 0.44;
          const off = behindCopy || v.z > 1 || Math.abs(v.x) > 1.05 || Math.abs(v.y) > 1.05;
          node.style.opacity = off ? "0" : w.toFixed(3);
          node.style.transform = `translate3d(${((v.x * 0.5 + 0.5) * s.size.w).toFixed(1)}px,${((-v.y * 0.5 + 0.5) * s.size.h).toFixed(1)}px,0) translate(-50%,-140%)`;
        }
      });
      if (!stage) return setFailed(true);
      stageRef.current = stage;
      const scene = buildWork(stage, { mobile });
      scene.setTheme(themeRef.current);
      sceneRef.current = scene;
      scene.labels.forEach((l) => {
        const span = document.createElement("span");
        span.className = "s3d-label";
        span.textContent = l.text;
        span.style.opacity = "0";
        layer.current?.appendChild(span);
        nodes.set(l.id, span);
      });
      stage.start();
      dispose = () => {
        nodes.forEach((n) => n.remove());
        sceneRef.current = null;
        stageRef.current = null;
        stage.dispose();
      };
    };
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        mount().catch(() => setFailed(true));
      },
      { rootMargin: "800px 0px" },
    );
    io.observe(el);
    return () => {
      cancelled = true;
      io.disconnect();
      dispose();
    };
  }, [morph]);

  useEffect(() => {
    themeRef.current = theme;
    sceneRef.current?.setTheme(theme);
    stageRef.current?.setTheme(theme);
  }, [theme]);

  return (
    <div className="absolute inset-0" aria-hidden>
      {failed && <div className="stage-fallback" />}
      <div ref={host} className="stage-host" />
      <div ref={layer} className="pointer-events-none absolute inset-0 overflow-hidden" />
    </div>
  );
}
