/**
 * Work scene — one particle system, three forms. Scroll drives `uMorph` (0 → 1 → 2):
 *   0 · graph     — an agent DAG: node clusters + edges with request pulses travelling through them.
 *   1 · manifold  — an embedding space: semantic clusters on a curved surface + a query beam into top-k.
 *   2 · lattice   — an eval board: score columns on a grid, with a pass threshold plane.
 * Between forms particles take a curl-ish detour through simplex noise, so the morph reads as "re-thinking",
 * not a linear tween. All per-particle work happens in the vertex shader.
 */
import * as THREE from "three";
import { SNOISE, rng, type Stage, type Theme } from "./stage";

export type WorkLabel = { id: string; text: string; pos: THREE.Vector3; form: number };
export type WorkHandles = {
  update: (t: number, dt: number, s: Stage, morph: number) => void;
  setTheme: (t: Theme) => void;
  labels: WorkLabel[];
  group: THREE.Group;
};

const VERT = /* glsl */ `
uniform float uTime; uniform float uMorph; uniform float uSize; uniform vec2 uPointer;
attribute vec3 aA; attribute vec3 aB; attribute vec3 aC; attribute vec3 aFlow; // flow: (edge t, kind, seed)
varying float vA;
${SNOISE}
void main(){
  float m1 = smoothstep(0.0, 1.0, clamp(uMorph, 0.0, 1.0));
  float m2 = smoothstep(0.0, 1.0, clamp(uMorph - 1.0, 0.0, 1.0));
  vec3 p = mix(mix(aA, aB, m1), aC, m2);
  float seed = aFlow.z;
  // Detour amplitude peaks mid-transition.
  float tr = sin(3.14159 * fract(clamp(uMorph, 0.0, 1.999))) ;
  tr *= tr;
  vec3 q = p * 0.35 + vec3(seed * 10.0, uTime * 0.25, 0.0);
  p += vec3(snoise(q), snoise(q + 17.0), snoise(q + 31.0)) * (0.035 + tr * 1.6);
  // Idle shimmer.
  p.y += sin(uTime * 0.8 + seed * 40.0) * 0.025;

  // Which form are we closest to?
  float wA = 1.0 - m1; float wB = m1 * (1.0 - m2); float wC = m2;
  float bright = 0.5;
  // Graph: pulses running along edges (kind 1) — a request moving through the agents.
  float pulse = smoothstep(0.92, 1.0, fract(aFlow.x - uTime * 0.35 + seed * 0.15));
  bright += wA * (aFlow.y > 0.5 && aFlow.y < 1.5 ? pulse * 1.6 - 0.15 : 0.1);
  // Manifold: the query beam (kind 2) glows and the retrieved cluster (kind 3) lights up.
  bright += wB * (aFlow.y > 1.5 && aFlow.y < 2.5 ? 0.6 + 0.6 * smoothstep(0.85, 1.0, fract(aFlow.x - uTime * 0.5)) : 0.0);
  bright += wB * (aFlow.y > 2.5 && aFlow.y < 3.5 ? 0.5 + 0.3 * sin(uTime * 2.0) : 0.0);
  // Lattice: columns above the threshold (kind 4) read brighter.
  bright += wC * (aFlow.y > 3.5 ? 0.55 : -0.1);

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vA = clamp(bright, 0.08, 1.6) * smoothstep(40.0, 6.0, -mv.z);
  gl_PointSize = min(uSize * 4.0, uSize * (0.55 + seed * 0.8) * (1.0 + vA * 0.5) * (12.0 / -mv.z));
  gl_Position = projectionMatrix * mv;
}`;
const FRAG = /* glsl */ `
uniform vec3 uInk; uniform float uAlpha; varying float vA;
void main(){ float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard; gl_FragColor = vec4(uInk, min(1.0, smoothstep(0.5, 0.0, d) * vA * uAlpha)); }`;

export function buildWork(s: Stage, opts: { mobile: boolean }): WorkHandles {
  const { scene, camera } = s;
  const r = rng(23);
  const N = opts.mobile ? 9000 : 16000;
  const A = new Float32Array(N * 3);
  const B = new Float32Array(N * 3);
  const C = new Float32Array(N * 3);
  const F = new Float32Array(N * 3);
  const set = (arr: Float32Array, i: number, v: THREE.Vector3) => {
    arr[i * 3] = v.x;
    arr[i * 3 + 1] = v.y;
    arr[i * 3 + 2] = v.z;
  };
  const v = new THREE.Vector3();
  const gauss = () => {
    let u = 0;
    for (let k = 0; k < 4; k += 1) u += r();
    return (u - 2) / 2;
  };
  const sphere = (rad: number) => {
    const u = r() * 2 - 1;
    const th = r() * Math.PI * 2;
    const k = Math.sqrt(1 - u * u);
    return new THREE.Vector3(Math.cos(th) * k * rad, u * rad, Math.sin(th) * k * rad);
  };

  // ---------- Form A: agent graph ----------
  const layers = [1, 3, 4, 3, 1];
  const nodes: THREE.Vector3[][] = layers.map((count, li) =>
    Array.from({ length: count }, (_, ni) => new THREE.Vector3((li - (layers.length - 1) / 2) * 2.6, (ni - (count - 1) / 2) * 1.9, Math.sin(li * 1.7 + ni) * 0.9)),
  );
  const edges: [THREE.Vector3, THREE.Vector3][] = [];
  for (let li = 0; li < nodes.length - 1; li += 1)
    nodes[li].forEach((a, ai) =>
      nodes[li + 1].forEach((b, bi) => {
        // Sparse but connected: skip some cross links for a readable DAG.
        if (nodes[li].length > 1 && nodes[li + 1].length > 1 && Math.abs(ai / (nodes[li].length - 1) - bi / (nodes[li + 1].length - 1)) > 0.55) return;
        edges.push([a, b]);
      }),
    );
  // Feedback edge: critique → plan (the loop that makes agents reliable).
  edges.push([nodes[3][1], nodes[1][1]]);
  const flatNodes = nodes.flat();

  // ---------- Form B: embedding manifold ----------
  const centers = Array.from({ length: 7 }, (_, i) => {
    const a = (i / 7) * Math.PI * 2 + 0.3;
    return new THREE.Vector3(Math.cos(a) * 3.6, Math.sin(a * 2) * 0.9, Math.sin(a) * 2.6);
  });
  const hit = 2; // retrieved cluster
  const queryFrom = new THREE.Vector3(-5.2, 3.4, -2.2);

  // ---------- Form C: eval lattice ----------
  const G = 5;
  const cell = 1.35;
  const heights: number[] = [];
  for (let gx = 0; gx < G; gx += 1)
    for (let gz = 0; gz < G; gz += 1) {
      const dx = (gx - G / 2 + 0.5) / (G / 2);
      const dz = (gz - G / 2 + 0.5) / (G / 2);
      heights.push(0.3 + 3.6 * Math.exp(-(dx * dx * 1.4 + dz * dz * 1.9)) + r() * 0.5);
    }
  const threshold = 2.1;

  for (let i = 0; i < N; i += 1) {
    const seed = r();
    let kind = 0;
    let flowT = r();
    // A
    if (i < N * 0.55) {
      const nd = flatNodes[i % flatNodes.length];
      v.copy(nd).add(sphere(0.22 + Math.pow(r(), 2) * 0.32));
    } else {
      const e = edges[i % edges.length];
      flowT = r();
      v.copy(e[0]).lerp(e[1], flowT);
      v.x += (r() - 0.5) * 0.05;
      v.y += (r() - 0.5) * 0.05;
      v.z += (r() - 0.5) * 0.05;
      kind = 1;
    }
    set(A, i, v);

    // B
    const fb = i / N;
    if (fb < 0.08) {
      const t = r();
      v.copy(queryFrom).lerp(centers[hit], t);
      v.x += (r() - 0.5) * 0.04;
      v.y += (r() - 0.5) * 0.04;
      if (kind !== 1) flowT = t;
      kind = kind === 1 ? 1 : 2;
    } else if (fb < 0.82) {
      const ci = i % centers.length;
      const c = centers[ci];
      v.set(c.x + gauss() * 0.75, c.y + gauss() * 0.45, c.z + gauss() * 0.75);
      if (ci === hit && kind === 0) kind = 3;
    } else {
      // Sparse background cloud: the rest of the corpus.
      v.set((r() - 0.5) * 11, (r() - 0.5) * 5, (r() - 0.5) * 8);
    }
    v.y += Math.sin(v.x * 0.45) * 0.6;
    set(B, i, v);

    // C
    const col = i % (G * G);
    const gx = Math.floor(col / G);
    const gz = col % G;
    const h = heights[col];
    if (r() < 0.08) {
      // Threshold: a square frame around the board at the pass line.
      const half = (G * cell) / 2 + 0.2;
      const t = (r() * 2 - 1) * half;
      const side = Math.floor(r() * 4);
      v.set(side === 0 ? -half : side === 1 ? half : t, threshold - 1.8, side === 2 ? -half : side === 3 ? half : t);
    } else {
      // Each score column is drawn as a wireframe bar: 4 vertical edges + the top perimeter.
      const cx = (gx - G / 2 + 0.5) * cell;
      const cz = (gz - G / 2 + 0.5) * cell;
      const hw = cell * 0.26;
      const sx = r() < 0.5 ? -hw : hw;
      const sz = r() < 0.5 ? -hw : hw;
      if (r() < 0.68) {
        v.set(cx + sx, -1.8 + r() * h, cz + sz);
      } else {
        const t = (r() * 2 - 1) * hw;
        if (r() < 0.5) v.set(cx + t, -1.8 + h, cz + sz);
        else v.set(cx + sx, -1.8 + h, cz + t);
      }
    }
    if (h > threshold && kind === 0) kind = 4;
    v.multiplyScalar(0.84);
    v.y += 0.7;
    set(C, i, v);

    F[i * 3] = flowT;
    F[i * 3 + 1] = kind;
    F[i * 3 + 2] = seed;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(A.slice(), 3));
  geo.setAttribute("aA", new THREE.BufferAttribute(A, 3));
  geo.setAttribute("aB", new THREE.BufferAttribute(B, 3));
  geo.setAttribute("aC", new THREE.BufferAttribute(C, 3));
  geo.setAttribute("aFlow", new THREE.BufferAttribute(F, 3));
  const mat = new THREE.ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    uniforms: { uTime: { value: 0 }, uMorph: { value: 0 }, uSize: { value: opts.mobile ? 1.9 : 1.55 }, uInk: { value: new THREE.Color(0xffffff) }, uAlpha: { value: 0.9 }, uPointer: { value: new THREE.Vector2() } },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  const group = new THREE.Group();
  group.add(pts);
  scene.add(group);

  const labels: WorkLabel[] = [
    { id: "a0", text: "input", pos: nodes[0][0].clone(), form: 0 },
    { id: "a1", text: "planner", pos: nodes[1][1].clone(), form: 0 },
    { id: "a2", text: "tool calls", pos: nodes[2][0].clone(), form: 0 },
    { id: "a3", text: "critic ↺", pos: nodes[3][1].clone(), form: 0 },
    { id: "a4", text: "output · schema ✓", pos: nodes[4][0].clone(), form: 0 },
    { id: "b0", text: "query", pos: queryFrom.clone(), form: 1 },
    { id: "b1", text: "top-k", pos: centers[hit].clone().add(new THREE.Vector3(0, 1.1, 0)), form: 1 },
    { id: "b2", text: "corpus", pos: centers[5].clone().add(new THREE.Vector3(0, 1, 0)), form: 1 },
    { id: "c0", text: "pass threshold", pos: new THREE.Vector3((G / 2) * cell + 0.2, threshold - 1.8, (-G / 2) * cell - 0.2).multiplyScalar(0.84).add(new THREE.Vector3(0, 0.7, 0)), form: 2 },
    { id: "c1", text: "eval set", pos: new THREE.Vector3((-G / 2) * cell, -1.8, (G / 2) * cell).multiplyScalar(0.84).add(new THREE.Vector3(0, 0.7, 0)), form: 2 },
    { id: "c2", text: "release gate", pos: new THREE.Vector3(0, 2.3, 0).multiplyScalar(0.84).add(new THREE.Vector3(0, 0.7, 0)), form: 2 },
  ];
  labels.forEach((l) => l.pos.multiplyScalar(opts.mobile ? 0.82 : 1));

  const scale = opts.mobile ? 0.82 : 1;
  group.scale.setScalar(scale);
  camera.position.set(0, 1.2, opts.mobile ? 17 : 13.5);

  const setTheme = (t: Theme) => {
    const dark = t === "dark";
    mat.uniforms.uInk.value.set(dark ? 0xffffff : 0x0a0a0a);
    mat.uniforms.uAlpha.value = dark ? 0.9 : 2.1;
    mat.uniforms.uSize.value = (opts.mobile ? 1.9 : 1.55) * (dark ? 1 : 1.25);
    mat.blending = dark ? THREE.AdditiveBlending : THREE.NormalBlending;
    mat.needsUpdate = true;
  };

  let yaw = 0;
  const update = (t: number, dt: number, st: Stage, morph: number) => {
    mat.uniforms.uTime.value = t;
    mat.uniforms.uMorph.value = morph;
    yaw += dt * 0.06;
    // Each form has its own best viewing angle; ease between them.
    const pitch = [0.05, 0.32, 0.3];
    const yawAt = [0, 0.6, 0.45];
    const i0 = Math.min(2, Math.floor(morph));
    const f = morph - i0;
    const pitchNow = pitch[i0] + ((pitch[Math.min(2, i0 + 1)] ?? pitch[2]) - pitch[i0]) * f;
    const yawNow = yawAt[i0] + ((yawAt[Math.min(2, i0 + 1)] ?? yawAt[2]) - yawAt[i0]) * f;
    group.rotation.y = Math.sin(yaw) * 0.3 + st.pointer.x * 0.25 + yawNow;
    group.rotation.x = pitchNow + st.pointer.y * -0.12;
  };

  return { update, setTheme, labels, group };
}
