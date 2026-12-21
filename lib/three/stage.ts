/**
 * Shared three.js kit (ported from AlphacaHub's stage, re-tuned for a monochrome site).
 * - ACES tone mapping + studio environment (RoomEnvironment) for glass and metal.
 * - Post: UnrealBloom + final pass with fixed grain, vignette and subtle chromatic aberration.
 * - Smoothed pointer, pause when off-screen / tab hidden, prefers-reduced-motion (renders one frame),
 *   capped DPR, adaptive quality (drops resolution, then bloom, on slow devices) and full GPU cleanup.
 * - Theme aware: `setTheme` swaps clear colour, bloom and final-pass tuning without rebuilding.
 */
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export type Theme = "dark" | "light";
export const INK = { dark: 0x0a0a0a, light: 0xf4f4f2 } as const;

export type StageOptions = {
  fov?: number;
  bloom?: { strength: number; radius: number; threshold: number };
  env?: boolean;
  exposure?: number;
  grain?: number;
  aberration?: number;
  vignette?: number;
  maxDpr?: number;
  fps?: number;
  theme: Theme;
  /** Frame shift as a fraction of the canvas (positive x moves the subject right, positive y moves it up). */
  shift?: (w: number, h: number) => { x: number; y: number };
};

export type Stage = {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  pointer: { x: number; y: number };
  size: { w: number; h: number };
  reduced: boolean;
  theme: Theme;
  setTheme: (t: Theme) => void;
  invalidate: () => void;
  start: () => void;
  dispose: () => void;
};

const FINAL_SHADER = {
  uniforms: {
    tDiffuse: { value: null },
    uGrain: { value: 0.03 },
    uCA: { value: 0.6 },
    uVig: { value: 0.35 },
    uRes: { value: new THREE.Vector2(1, 1) },
    uBgOut: { value: 0 },
    uTarget: { value: 0 },
  },
  vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse; uniform float uGrain; uniform float uCA; uniform float uVig; uniform vec2 uRes; uniform float uBgOut; uniform float uTarget;
    varying vec2 vUv;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main(){
      vec2 d = vUv - 0.5; float r2 = dot(d, d);
      vec2 off = d * r2 * uCA * 0.035;
      vec4 c = texture2D(tDiffuse, vUv);
      c.r = texture2D(tDiffuse, vUv + off).r;
      c.b = texture2D(tDiffuse, vUv - off).b;
      // Calibrate: the cleared background leaves the pipeline as uBgOut; map it to the page colour exactly
      // (0 and 1 stay put), so the canvas edge is invisible against the page in both themes.
      vec3 lo = c.rgb * (uTarget / max(uBgOut, 1e-4));
      vec3 hi = uTarget + (c.rgb - uBgOut) * (1.0 - uTarget) / max(1.0 - uBgOut, 1e-4);
      c.rgb = mix(lo, hi, step(vec3(uBgOut), c.rgb));
      // Vignette fades toward the page colour rather than black.
      float v = uVig * smoothstep(0.08, 0.62, r2 * 1.6);
      c.rgb = mix(c.rgb, vec3(uTarget), v);
      c.rgb += (hash(floor(vUv * uRes)) - 0.5) * uGrain;
      gl_FragColor = vec4(c.rgb, 1.0);
    }`,
};

/**
 * What a cleared grey background becomes after the composer: three writes the clear colour in output
 * (sRGB) space into the linear render target, then OutputPass applies ACES + the sRGB OETF.
 * For greys ACES's matrices are identity, so this is a scalar function.
 */
export function backgroundOut(hex: number, exposure: number) {
  const v = ((hex >> 16) & 255) / 255;
  const x = (v * exposure) / 0.6;
  const rrt = Math.max(0, (x * (x + 0.0245786) - 0.000090537) / (x * (0.983729 * x + 0.432951) + 0.238081));
  const l = Math.min(1, rrt);
  return l <= 0.0031308 ? l * 12.92 : 1.055 * Math.pow(l, 1 / 2.4) - 0.055;
}

export function createStage(host: HTMLElement, opts: StageOptions, onFrame: (s: Stage, t: number, dt: number) => void): Stage | null {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance", stencil: false });
  } catch {
    return null;
  }
  if (!renderer.getContext()) {
    renderer.dispose();
    return null;
  }
  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  const coarse = window.matchMedia?.("(pointer: coarse)").matches ?? false;
  const dpr = Math.min(opts.maxDpr ?? (coarse ? 1.25 : 1.5), window.devicePixelRatio || 1);
  const frameMs = 1000 / Math.max(1, opts.fps ?? 60);
  renderer.setPixelRatio(dpr);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = opts.exposure ?? 0.95;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  (renderer as THREE.WebGLRenderer & { transmissionResolutionScale?: number }).transmissionResolutionScale = 0.5;
  renderer.domElement.className = "stage-canvas";
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(opts.fov ?? 35, 1, 0.1, 200);
  let envTex: THREE.Texture | null = null;
  if (opts.env !== false) {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    envTex = pmrem.fromScene(room, 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.6;
    room.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose?.();
      (m.material as THREE.Material | undefined)?.dispose?.();
    });
    pmrem.dispose();
  }

  const composer = new EffectComposer(renderer);
  composer.setPixelRatio(dpr);
  composer.addPass(new RenderPass(scene, camera));
  const b = opts.bloom ?? { strength: 0.8, radius: 0.5, threshold: 0.6 };
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), b.strength, b.radius, b.threshold);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  const finalPass = new ShaderPass(FINAL_SHADER);
  finalPass.uniforms.uGrain.value = opts.grain ?? 0.03;
  finalPass.uniforms.uCA.value = opts.aberration ?? 0.6;
  finalPass.uniforms.uVig.value = opts.vignette ?? 0.35;
  composer.addPass(finalPass);

  const target = { x: 0, y: 0 };
  let started = false;
  let lost = false;
  let visible = true;
  let bloomAllowed = true;

  const stage: Stage = {
    renderer,
    scene,
    camera,
    pointer: { x: 0, y: 0 },
    size: { w: 1, h: 1 },
    reduced,
    theme: opts.theme,
    setTheme: (t) => {
      stage.theme = t;
      renderer.setClearColor(INK[t], 1);
      // Bloom on paper-white blows out: keep a whisper of it in light mode.
      bloom.strength = t === "dark" ? b.strength : b.strength * 0.18;
      bloom.enabled = bloomAllowed;
      finalPass.uniforms.uBgOut.value = backgroundOut(INK[t], renderer.toneMappingExposure);
      finalPass.uniforms.uTarget.value = ((INK[t] >> 16) & 255) / 255;
      finalPass.uniforms.uGrain.value = (opts.grain ?? 0.03) * (t === "light" ? 0.7 : 1);
      stage.invalidate();
    },
    invalidate: () => {
      if (reduced && started) draw(performance.now());
    },
    start: () => {
      if (started) return;
      started = true;
      last = performance.now();
      if (reduced) draw(last);
      else raf = requestAnimationFrame(loop);
    },
    dispose: () => undefined,
  };

  const resize = () => {
    const w = Math.max(1, host.clientWidth);
    const h = Math.max(1, host.clientHeight);
    stage.size = { w, h };
    renderer.setSize(w, h, false);
    renderer.domElement.style.width = `${w}px`;
    renderer.domElement.style.height = `${h}px`;
    composer.setSize(w, h);
    bloom.resolution.set(w / 2, h / 2);
    finalPass.uniforms.uRes.value.set(w * dpr, h * dpr);
    camera.aspect = w / h;
    const sh = opts.shift?.(w, h);
    if (sh && (sh.x || sh.y)) camera.setViewOffset(w, h, -w * sh.x, h * sh.y, w, h);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();
    if (reduced && started) draw(performance.now());
  };
  const onPointer = (e: PointerEvent) => {
    target.x = (e.clientX / window.innerWidth) * 2 - 1;
    target.y = -((e.clientY / window.innerHeight) * 2 - 1);
  };
  const io = new IntersectionObserver(([en]) => {
    visible = en.isIntersecting;
  }, { rootMargin: "120px" });
  io.observe(host);
  const onLost = (e: Event) => {
    e.preventDefault();
    lost = true;
  };
  const onRestored = () => {
    lost = false;
  };
  renderer.domElement.addEventListener("webglcontextlost", onLost);
  renderer.domElement.addEventListener("webglcontextrestored", onRestored);
  window.addEventListener("pointermove", onPointer, { passive: true });

  const t0 = performance.now();
  let last = t0;
  let raf = 0;
  // Adaptive quality: moving average of frame time; if slow, lower internal resolution, then drop bloom.
  const slow = Math.max(0.03, (frameMs / 1000) * 1.6);
  let avg = frameMs / 1000;
  let frames = 0;
  let scale = 1;
  let pendingScale = 0;
  const adapt = (dt: number) => {
    if (dt <= 0 || dt > 1) return;
    avg = avg * 0.9 + dt * 0.1;
    frames += 1;
    if (frames < 30 || avg < slow) return;
    frames = 0;
    if (scale > 0.6) pendingScale = Math.max(0.6, scale * 0.8);
    else if (bloom.enabled) {
      bloom.enabled = false;
      bloomAllowed = false;
    }
  };
  function draw(now: number) {
    if (lost) return;
    const t = reduced ? 4 : Math.max(0, (now - t0) / 1000);
    const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
    last = now;
    const k = reduced ? 1 : 1 - Math.exp(-dt * 3.5);
    stage.pointer.x += (target.x - stage.pointer.x) * k;
    stage.pointer.y += (target.y - stage.pointer.y) * k;
    onFrame(stage, t, dt);
    composer.render(dt);
  }
  const loop = (now: number) => {
    raf = requestAnimationFrame(loop);
    if (!visible || document.hidden) {
      last = now;
      return;
    }
    if (now - last < frameMs - 2) return;
    if (pendingScale) {
      scale = pendingScale;
      pendingScale = 0;
      renderer.setPixelRatio(dpr * scale);
      composer.setPixelRatio(dpr * scale);
      resize();
    }
    const before = last;
    draw(now);
    adapt((now - before) / 1000);
  };
  const ro = new ResizeObserver(resize);
  resize();
  ro.observe(host);
  stage.setTheme(opts.theme);

  stage.dispose = () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
    io.disconnect();
    window.removeEventListener("pointermove", onPointer);
    renderer.domElement.removeEventListener("webglcontextlost", onLost);
    renderer.domElement.removeEventListener("webglcontextrestored", onRestored);
    disposeScene(scene);
    envTex?.dispose();
    composer.dispose();
    bloom.dispose();
    finalPass.dispose?.();
    renderer.dispose();
    renderer.forceContextLoss?.();
    renderer.domElement.remove();
  };
  return stage;
}

export function disposeScene(scene: THREE.Object3D) {
  scene.traverse((o) => {
    const m = o as THREE.Mesh;
    m.geometry?.dispose?.();
    const mat = m.material as THREE.Material | THREE.Material[] | undefined;
    (Array.isArray(mat) ? mat : mat ? [mat] : []).forEach((x) => {
      Object.values(x).forEach((v) => {
        if (v instanceof THREE.Texture) v.dispose();
      });
      x.dispose();
    });
  });
}

/** Physical glass with transmission, soft iridescence and clearcoat. */
export function glassMaterial(extra: THREE.MeshPhysicalMaterialParameters = {}) {
  return new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    transmission: 1,
    thickness: 1.4,
    roughness: 0.06,
    ior: 1.5,
    metalness: 0,
    clearcoat: 1,
    clearcoatRoughness: 0.04,
    iridescence: 0.35,
    iridescenceIOR: 1.3,
    specularIntensity: 1,
    envMapIntensity: 1.4,
    dispersion: 3,
    ...extra,
  });
}

/** Additive Fresnel rim (also works with InstancedMesh). */
export function fresnelMaterial(color = 0xffffff, power = 2.6, intensity = 1.2) {
  return new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color(color) }, uPower: { value: power }, uIntensity: { value: intensity } },
    vertexShader: /* glsl */ `
      varying vec3 vN; varying vec3 vV;
      void main(){
        vec4 p = vec4(position, 1.0); vec3 n = normal;
        #ifdef USE_INSTANCING
          p = instanceMatrix * p; n = mat3(instanceMatrix) * n;
        #endif
        vec4 mv = modelViewMatrix * p;
        vN = normalize(normalMatrix * n); vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uPower; uniform float uIntensity;
      varying vec3 vN; varying vec3 vV;
      void main(){ float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), uPower); gl_FragColor = vec4(uColor * f * uIntensity, f); }`,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

/** Deterministic PRNG (same scene on every load). */
export function rng(seed = 7) {
  let s = Math.max(1, Math.floor(seed)) % 2147483647;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** 3D simplex noise in GLSL (Ashima / Ian McEwan, MIT). */
export const SNOISE = /* glsl */ `
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0); const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.0-g; vec3 i1=min(g.xyz,l.zxy); vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx; vec3 x2=x0-i2+C.yyy; vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857; vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z); vec4 x_=floor(j*ns.z); vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy; vec4 y=y_*ns.x+ns.yyyy; vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy); vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0; vec4 s1=floor(b1)*2.0+1.0; vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x); vec3 p1=vec3(a0.zw,h.y); vec3 p2=vec3(a1.xy,h.z); vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x; p1*=norm.y; p2*=norm.z; p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0); m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}`;
