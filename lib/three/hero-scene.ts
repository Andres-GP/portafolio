/**
 * Hero scene — "latent core".
 * A faceted glass crystal (transmission + dispersion) refracts a noise-displaced point sphere inside it,
 * token streams orbit around it, and a slow particle "field" (AlphacaHub's market surface, recoloured)
 * rolls underneath. Everything moves in shaders; the CPU only updates a handful of uniforms.
 */
import * as THREE from "three";
import { SNOISE, fresnelMaterial, glassMaterial, rng, type Stage, type Theme } from "./stage";

export type HeroHandles = { update: (t: number, dt: number, s: Stage, scroll: number) => void; setTheme: (t: Theme) => void };

const FIELD_VERT = /* glsl */ `
uniform float uTime; uniform vec2 uPointer; uniform float uSize;
attribute float aSeed; varying float vH; varying float vFog;
float wave(vec2 p, float t){
  return sin(p.x*0.18 + t*0.32)*0.8 + sin(p.y*0.29 - t*0.25)*0.55 + sin((p.x+p.y)*0.1 + t*0.18)*1.0 + sin(p.x*0.6+aSeed*6.0+t)*0.06;
}
void main(){
  vec3 p = position;
  float h = wave(p.xz, uTime);
  p.y += h + uPointer.y*0.3*sin(p.x*0.05);
  vH = h;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vFog = smoothstep(52.0, 10.0, -mv.z);
  gl_PointSize = uSize * (1.2 + max(h, 0.0)*0.7) * (60.0 / -mv.z);
  gl_Position = projectionMatrix * mv;
}`;
const FIELD_FRAG = /* glsl */ `
uniform vec3 uInk; uniform float uAlpha; varying float vH; varying float vFog;
void main(){
  float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard;
  float a = smoothstep(0.5, 0.0, d);
  gl_FragColor = vec4(uInk, min(1.0, a * vFog * uAlpha * (0.25 + 0.6*smoothstep(-1.2, 2.0, vH))));
}`;

const CORE_VERT = /* glsl */ `
uniform float uTime; uniform float uSize; uniform float uPulse;
attribute float aSeed; varying float vA;
${SNOISE}
void main(){
  vec3 n = normalize(position);
  float k = snoise(n*1.6 + vec3(0.0, uTime*0.22, 0.0));
  float k2 = snoise(n*4.0 - vec3(uTime*0.15));
  vec3 p = n * (0.92 + k*0.22 + k2*0.06 + uPulse*0.08);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vA = 0.35 + 0.65*smoothstep(-0.4, 0.8, k);
  gl_PointSize = uSize * (0.6 + aSeed*0.9) * (10.0 / -mv.z);
  gl_Position = projectionMatrix * mv;
}`;
const RING_VERT = /* glsl */ `
uniform float uTime; uniform float uSize;
attribute float aSeed; attribute float aLane; varying float vA;
void main(){
  float speed = 0.06 + aLane*0.025;
  float ang = position.x + uTime*speed*6.2831 * (mod(aLane, 2.0) < 0.5 ? 1.0 : -1.0);
  float r = position.y;
  vec3 p = vec3(cos(ang)*r, sin(ang*3.0 + aSeed*6.0)*0.05, sin(ang)*r*0.92);
  // Tilt each lane differently.
  float tx = 0.35 + aLane*0.42; float tz = -0.25 + aLane*0.3;
  p = vec3(p.x, p.y*cos(tx) - p.z*sin(tx), p.y*sin(tx) + p.z*cos(tx));
  p = vec3(p.x*cos(tz) - p.y*sin(tz), p.x*sin(tz) + p.y*cos(tz), p.z);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  // Short bright "tokens" travel along each lane.
  float pulse = fract(position.x/6.2831*3.0 - uTime*0.18 + aLane*0.37);
  vA = 0.18 + 0.82*smoothstep(0.9, 1.0, pulse);
  gl_PointSize = uSize * (0.7 + aSeed*0.6 + vA*1.4) * (10.0 / -mv.z);
  gl_Position = projectionMatrix * mv;
}`;
const DOT_FRAG = /* glsl */ `
uniform vec3 uInk; uniform float uAlpha; varying float vA;
void main(){ float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard; gl_FragColor = vec4(uInk, min(1.0, smoothstep(0.5, 0.05, d) * vA * uAlpha)); }`;

export function buildHero(s: Stage, opts: { mobile: boolean }): HeroHandles {
  const { scene, camera } = s;
  const r = rng(11);
  const pointMats: THREE.ShaderMaterial[] = [];
  const mkPoints = (vert: string, frag: string, size: number, alpha: number) => {
    const m = new THREE.ShaderMaterial({
      vertexShader: vert,
      fragmentShader: frag,
      uniforms: { uTime: { value: 0 }, uPointer: { value: new THREE.Vector2() }, uSize: { value: size }, uInk: { value: new THREE.Color(0xffffff) }, uAlpha: { value: alpha }, uPulse: { value: 0 } },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    m.userData.baseAlpha = alpha;
    m.userData.baseSize = size;
    pointMats.push(m);
    return m;
  };

  // --- Field -------------------------------------------------------------
  const cols = opts.mobile ? 90 : 150;
  const rows = opts.mobile ? 40 : 60;
  const n = cols * rows;
  const fpos = new Float32Array(n * 3);
  const fseed = new Float32Array(n);
  for (let y = 0; y < rows; y += 1)
    for (let x = 0; x < cols; x += 1) {
      const i = y * cols + x;
      fpos[i * 3] = -44 + x * (88 / cols);
      fpos[i * 3 + 2] = -40 + y * (44 / rows);
      fseed[i] = r();
    }
  const fgeo = new THREE.BufferGeometry();
  fgeo.setAttribute("position", new THREE.BufferAttribute(fpos, 3));
  fgeo.setAttribute("aSeed", new THREE.BufferAttribute(fseed, 1));
  const fieldMat = mkPoints(FIELD_VERT, FIELD_FRAG, opts.mobile ? 1.6 : 1.3, 0.85);
  const field = new THREE.Points(fgeo, fieldMat);
  field.position.y = -4.2;
  scene.add(field);

  // --- Core group ----------------------------------------------------------
  const core = new THREE.Group();
  scene.add(core);

  const cn = opts.mobile ? 2600 : 5200;
  const cpos = new Float32Array(cn * 3);
  const cseed = new Float32Array(cn);
  for (let i = 0; i < cn; i += 1) {
    // Fibonacci sphere: even coverage.
    const y = 1 - (i / (cn - 1)) * 2;
    const rad = Math.sqrt(1 - y * y);
    const th = i * 2.399963;
    cpos[i * 3] = Math.cos(th) * rad;
    cpos[i * 3 + 1] = y;
    cpos[i * 3 + 2] = Math.sin(th) * rad;
    cseed[i] = r();
  }
  const cgeo = new THREE.BufferGeometry();
  cgeo.setAttribute("position", new THREE.BufferAttribute(cpos, 3));
  cgeo.setAttribute("aSeed", new THREE.BufferAttribute(cseed, 1));
  const coreMat = mkPoints(CORE_VERT, DOT_FRAG, 1.5, 0.9);
  const latent = new THREE.Points(cgeo, coreMat);
  latent.scale.setScalar(0.95);
  core.add(latent);

  const glassGeo = new THREE.IcosahedronGeometry(1.75, 1);
  const glass = new THREE.Mesh(glassGeo, glassMaterial({ flatShading: true }));
  core.add(glass);
  const rimMat = fresnelMaterial(0xffffff, 2.4, 0.9);
  const rim = new THREE.Mesh(glassGeo, rimMat);
  rim.scale.setScalar(1.002);
  core.add(rim);
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(glassGeo, 1), new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.14 }));
  edges.scale.setScalar(1.004);
  core.add(edges);

  // --- Orbiting token lanes ------------------------------------------------
  const lanes = 3;
  const per = opts.mobile ? 500 : 900;
  const rp = new Float32Array(lanes * per * 3);
  const rs = new Float32Array(lanes * per);
  const rl = new Float32Array(lanes * per);
  for (let l = 0; l < lanes; l += 1)
    for (let i = 0; i < per; i += 1) {
      const k = l * per + i;
      rp[k * 3] = (i / per) * Math.PI * 2;
      rp[k * 3 + 1] = 2.5 + l * 0.55 + (r() - 0.5) * 0.08;
      rs[k] = r();
      rl[k] = l;
    }
  const rgeo = new THREE.BufferGeometry();
  rgeo.setAttribute("position", new THREE.BufferAttribute(rp, 3));
  rgeo.setAttribute("aSeed", new THREE.BufferAttribute(rs, 1));
  rgeo.setAttribute("aLane", new THREE.BufferAttribute(rl, 1));
  const ringMat = mkPoints(RING_VERT, DOT_FRAG, 1.2, 0.8);
  const ring = new THREE.Points(rgeo, ringMat);
  ring.frustumCulled = false;
  core.add(ring);

  // Soft studio key + rim for the glass highlights.
  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(4, 6, 5);
  const back = new THREE.DirectionalLight(0xffffff, 1.4);
  back.position.set(-5, 2, -6);
  scene.add(key, back, new THREE.AmbientLight(0xffffff, 0.25));

  camera.position.set(0, 0.4, opts.mobile ? 11.5 : 9);
  const baseZ = camera.position.z;
  const coreX = opts.mobile ? 0 : 2.6;
  const coreY = opts.mobile ? 1.1 : 0.62;
  core.position.set(coreX, coreY, 0);

  const setTheme = (t: Theme) => {
    const dark = t === "dark";
    pointMats.forEach((m) => {
      m.uniforms.uInk.value.set(dark ? 0xffffff : 0x0a0a0a);
      m.blending = dark ? THREE.AdditiveBlending : THREE.NormalBlending;
      // No additive glow or bloom on paper: compensate with denser, slightly larger ink dots.
      m.uniforms.uAlpha.value = m.userData.baseAlpha * (dark ? 1 : 2.4);
      m.uniforms.uSize.value = m.userData.baseSize * (dark ? 1 : 1.3);
      m.needsUpdate = true;
    });
    rimMat.uniforms.uColor.value.set(dark ? 0xffffff : 0x0a0a0a);
    rimMat.blending = dark ? THREE.AdditiveBlending : THREE.NormalBlending;
    rimMat.uniforms.uIntensity.value = dark ? 0.9 : 0.35;
    rimMat.needsUpdate = true;
    (edges.material as THREE.LineBasicMaterial).color.set(dark ? 0xffffff : 0x0a0a0a);
    (edges.material as THREE.LineBasicMaterial).opacity = dark ? 0.14 : 0.18;
    const gm = glass.material as THREE.MeshPhysicalMaterial;
    gm.attenuationColor.set(dark ? 0xd8dde6 : 0x9aa3b0);
    gm.attenuationDistance = dark ? 3 : 2.2;
    scene.environmentIntensity = dark ? 0.6 : 0.9;
  };

  let spin = 0;
  const update = (t: number, dt: number, st: Stage, scroll: number) => {
    const p = st.pointer;
    pointMats.forEach((m) => {
      m.uniforms.uTime.value = t;
      m.uniforms.uPointer.value.set(p.x, p.y);
    });
    // Breathing pulse, like a model "thinking".
    coreMat.uniforms.uPulse.value = Math.pow(Math.sin(t * 0.9) * 0.5 + 0.5, 3);
    // Intro: the core grows in over ~1.6 s; scroll pushes the camera through it.
    const intro = st.reduced ? 1 : 1 - Math.pow(1 - Math.min(1, t / 1.8), 3);
    spin += dt * (0.12 + scroll * 0.9);
    core.rotation.y = spin + p.x * 0.35;
    core.rotation.x = Math.sin(t * 0.2) * 0.12 - p.y * 0.25;
    glass.rotation.y = -spin * 0.6;
    glass.rotation.z = t * 0.05;
    core.scale.setScalar((0.6 + intro * 0.4) * (1 + scroll * 0.35));
    core.position.y = coreY + Math.sin(t * 0.6) * 0.08 + scroll * 1.2;
    camera.position.x = p.x * 0.6;
    camera.position.y = 0.4 + p.y * 0.35 + scroll * 0.6;
    camera.position.z = baseZ - scroll * 2.5;
    camera.lookAt(coreX * 0.55, coreY * 0.6 + scroll * 0.6, 0);
    field.position.y = -4.2 - scroll * 1.5;
  };

  return { update, setTheme };
}
