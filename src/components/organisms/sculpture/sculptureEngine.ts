import { Camera, Geometry, Mesh, Program, Renderer, Sphere, Torus, Transform } from 'ogl';
import { getScrollMetrics } from '../../../lib/scrollMetrics';
import {
  CORE_FRAGMENT,
  CORE_VERTEX,
  PARTICLE_FRAGMENT,
  PARTICLE_VERTEX,
  RING_FRAGMENT,
  RING_VERTEX,
} from './sculptureShaders';

interface SculptureKeyframe {
  p: number;
  x: number;
  y: number;
  scale: number;
  camZ: number;
  ringSpread: number;
  ringTilt: number;
  coreAlpha: number;
  ringAlpha: number;
  morph: number;
  glow: number;
}

// 6 choreographed states matching: Hero -> About (portal zoom) -> Projects -> Approach -> Experience -> Contact.
const KEYFRAMES: readonly SculptureKeyframe[] = [
  { p: 0.0, x: 0.0, y: 0.04, scale: 1.12, camZ: 4.5, ringSpread: 1.0, ringTilt: 0.52, coreAlpha: 0.96, ringAlpha: 0.58, morph: 0.25, glow: 0.65 },
  { p: 0.17, x: 0.42, y: 0.08, scale: 1.55, camZ: 2.85, ringSpread: 1.48, ringTilt: 1.05, coreAlpha: 0.58, ringAlpha: 0.42, morph: 0.85, glow: 0.8 },
  { p: 0.42, x: 0.0, y: -0.78, scale: 1.65, camZ: 5.85, ringSpread: 1.9, ringTilt: 1.38, coreAlpha: 0.34, ringAlpha: 0.26, morph: 0.55, glow: 0.35 },
  { p: 0.66, x: 1.35, y: 0.04, scale: 0.96, camZ: 4.45, ringSpread: 1.18, ringTilt: 0.72, coreAlpha: 0.82, ringAlpha: 0.52, morph: 0.48, glow: 0.6 },
  { p: 0.83, x: -0.05, y: 0.02, scale: 1.08, camZ: 4.35, ringSpread: 1.28, ringTilt: 0.95, coreAlpha: 0.62, ringAlpha: 0.46, morph: 0.72, glow: 0.7 },
  { p: 1.0, x: 0.0, y: 0.06, scale: 1.2, camZ: 3.9, ringSpread: 0.96, ringTilt: 0.22, coreAlpha: 0.92, ringAlpha: 0.72, morph: 0.32, glow: 1.0 },
];

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smoothstep = (t: number) => t * t * (3 - 2 * t);

function sampleKeyframes(progress: number): SculptureKeyframe {
  const p = Math.max(0, Math.min(1, progress));
  let i = 0;
  while (i < KEYFRAMES.length - 2 && p > KEYFRAMES[i + 1].p) i += 1;
  const a = KEYFRAMES[i];
  const b = KEYFRAMES[i + 1];
  const localT = smoothstep(Math.max(0, Math.min(1, (p - a.p) / Math.max(b.p - a.p, 0.0001))));
  return {
    p,
    x: lerp(a.x, b.x, localT),
    y: lerp(a.y, b.y, localT),
    scale: lerp(a.scale, b.scale, localT),
    camZ: lerp(a.camZ, b.camZ, localT),
    ringSpread: lerp(a.ringSpread, b.ringSpread, localT),
    ringTilt: lerp(a.ringTilt, b.ringTilt, localT),
    coreAlpha: lerp(a.coreAlpha, b.coreAlpha, localT),
    ringAlpha: lerp(a.ringAlpha, b.ringAlpha, localT),
    morph: lerp(a.morph, b.morph, localT),
    glow: lerp(a.glow, b.glow, localT),
  };
}

export interface SculptureEngine {
  destroy(): void;
}

export function createSculptureEngine(canvas: HTMLCanvasElement): SculptureEngine | null {
  const isCoarse = window.matchMedia('(pointer: coarse)').matches;
  const dpr = Math.min(window.devicePixelRatio || 1, isCoarse ? 1.5 : 1.75);

  let renderer: Renderer;
  try {
    renderer = new Renderer({
      canvas,
      alpha: true,
      antialias: !isCoarse,
      dpr,
      powerPreference: 'high-performance',
    });
  } catch {
    return null;
  }

  const gl = renderer.gl;
  gl.clearColor(0, 0, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

  const camera = new Camera(gl, { fov: 38, near: 0.1, far: 40 });
  camera.position.set(0, 0, 4.5);

  const scene = new Transform();
  const group = new Transform();
  group.setParent(scene);

  // Sculpted obsidian glass core.
  const coreGeo = new Sphere(gl, {
    radius: 0.96,
    widthSegments: isCoarse ? 36 : 56,
    heightSegments: isCoarse ? 24 : 40,
  });
  const coreProgram = new Program(gl, {
    vertex: CORE_VERTEX,
    fragment: CORE_FRAGMENT,
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uMorph: { value: 0.25 },
      uVelocity: { value: 0 },
      uAlpha: { value: 0.95 },
      uGlow: { value: 0.65 },
    },
  });
  const coreMesh = new Mesh(gl, { geometry: coreGeo, program: coreProgram });
  coreMesh.setParent(group);

  // Subtle geometric wireframe cage for precision architectural feel.
  const cageGeo = new Sphere(gl, { radius: 1.05, widthSegments: 14, heightSegments: 10 });
  const cageProgram = new Program(gl, {
    vertex: RING_VERTEX,
    fragment: RING_FRAGMENT,
    transparent: true,
    depthWrite: false,
    uniforms: {
      uColor: { value: [0.24, 0.52, 0.98] },
      uAlpha: { value: 0.14 },
    },
  });
  const cageMesh = new Mesh(gl, { geometry: cageGeo, program: cageProgram, mode: gl.LINES });
  cageMesh.setParent(group);

  // Two electric cobalt orbital torus rings.
  const ringOuterGeo = new Torus(gl, {
    radius: 1.56,
    tube: 0.0085,
    radialSegments: 8,
    tubularSegments: isCoarse ? 72 : 112,
  });
  const ringOuterProgram = new Program(gl, {
    vertex: RING_VERTEX,
    fragment: RING_FRAGMENT,
    transparent: true,
    depthWrite: false,
    uniforms: {
      uColor: { value: [0.38, 0.65, 0.98] },
      uAlpha: { value: 0.55 },
    },
  });
  const ringOuter = new Mesh(gl, { geometry: ringOuterGeo, program: ringOuterProgram });
  ringOuter.setParent(group);

  const ringInnerGeo = new Torus(gl, {
    radius: 1.28,
    tube: 0.006,
    radialSegments: 6,
    tubularSegments: isCoarse ? 60 : 96,
  });
  const ringInnerProgram = new Program(gl, {
    vertex: RING_VERTEX,
    fragment: RING_FRAGMENT,
    transparent: true,
    depthWrite: false,
    uniforms: {
      uColor: { value: [0.72, 0.86, 1.0] },
      uAlpha: { value: 0.36 },
    },
  });
  const ringInner = new Mesh(gl, { geometry: ringInnerGeo, program: ringInnerProgram });
  ringInner.setParent(group);

  // Orbital spatial particles (deterministic golden-angle spiral distribution).
  const particleCount = isCoarse ? 48 : 108;
  const positions = new Float32Array(particleCount * 3);
  const sizes = new Float32Array(particleCount);
  const seeds = new Float32Array(particleCount);

  for (let i = 0; i < particleCount; i += 1) {
    const t = i / particleCount;
    const theta = i * 2.3999632297;
    const phi = Math.acos(1 - 2 * ((i + 0.5) / particleCount));
    const r = 1.4 + (i % 7) * 0.24;
    positions[i * 3] = Math.sin(phi) * Math.cos(theta) * r;
    positions[i * 3 + 1] = Math.cos(phi) * r * 0.78;
    positions[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * r;
    sizes[i] = 1.1 + (t * 7.3) % 2.1;
    seeds[i] = t;
  }

  const particleGeo = new Geometry(gl, {
    position: { size: 3, data: positions },
    aSize: { size: 1, data: sizes },
    aSeed: { size: 1, data: seeds },
  });
  const particleProgram = new Program(gl, {
    vertex: PARTICLE_VERTEX,
    fragment: PARTICLE_FRAGMENT,
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uDpr: { value: dpr },
      uSpread: { value: 1.0 },
      uColor: { value: [0.58, 0.78, 1.0] },
      uAlpha: { value: 0.72 },
    },
  });
  const particles = new Mesh(gl, { geometry: particleGeo, program: particleProgram, mode: gl.POINTS });
  particles.setParent(scene);

  let width = 1;
  let height = 1;
  const resize = () => {
    width = Math.max(1, window.innerWidth);
    height = Math.max(1, window.innerHeight);
    renderer.setSize(width, height);
    camera.perspective({ aspect: width / height });
  };
  resize();

  const pointer = { targetX: 0, targetY: 0, x: 0, y: 0 };
  const onPointerMove = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return;
    pointer.targetX = (event.clientX / width - 0.5) * 2;
    pointer.targetY = (event.clientY / height - 0.5) * -2;
  };

  let curProgress = getScrollMetrics().progress;
  let curVelocity = 0;
  let spinAccum = 0;
  let time = 0;
  let rafId = 0;
  let lastFrame = performance.now();
  let running = true;
  let destroyed = false;

  const renderFrame = (now: number) => {
    if (destroyed || !running) return;
    const dt = Math.min((now - lastFrame) / 1000, 0.05);
    lastFrame = now;
    time += dt;

    const metrics = getScrollMetrics();
    curProgress = lerp(curProgress, metrics.progress, 0.085);
    curVelocity = lerp(curVelocity, metrics.velocity, 0.14);
    pointer.x = lerp(pointer.x, pointer.targetX, 0.06);
    pointer.y = lerp(pointer.y, pointer.targetY, 0.06);

    const kf = sampleKeyframes(curProgress);
    const mobileXScale = width < 900 ? 0.25 : 1.0;

    spinAccum += dt * (0.18 + Math.abs(curVelocity) * 1.45);

    group.position.set(
      kf.x * mobileXScale + pointer.x * 0.14,
      kf.y + pointer.y * 0.1,
      0,
    );
    group.scale.set(kf.scale * (width < 640 ? 0.8 : 1.0));
    group.rotation.y = spinAccum + pointer.x * 0.22;
    group.rotation.x = kf.ringTilt * 0.35 + pointer.y * 0.16;

    cageMesh.rotation.y = -spinAccum * 0.65;
    cageMesh.rotation.z = time * 0.08;

    ringOuter.rotation.set(kf.ringTilt + time * 0.12, spinAccum * 0.55, 0.28);
    ringOuter.scale.set(kf.ringSpread);
    ringInner.rotation.set(-kf.ringTilt * 1.2 + 0.5, -spinAccum * 0.8, time * 0.15);
    ringInner.scale.set(kf.ringSpread * 0.96);

    camera.position.z = kf.camZ;
    camera.lookAt([0, 0, 0]);

    coreProgram.uniforms.uTime.value = time;
    coreProgram.uniforms.uMorph.value = kf.morph;
    coreProgram.uniforms.uVelocity.value = curVelocity;
    coreProgram.uniforms.uAlpha.value = kf.coreAlpha;
    coreProgram.uniforms.uGlow.value = kf.glow;

    cageProgram.uniforms.uAlpha.value = kf.ringAlpha * 0.22;
    ringOuterProgram.uniforms.uAlpha.value = kf.ringAlpha;
    ringInnerProgram.uniforms.uAlpha.value = kf.ringAlpha * 0.72;

    particleProgram.uniforms.uTime.value = time;
    particleProgram.uniforms.uSpread.value = 0.88 + kf.ringSpread * 0.42;
    particleProgram.uniforms.uAlpha.value = 0.3 + kf.ringAlpha * 0.7;

    renderer.render({ scene, camera });
    rafId = requestAnimationFrame(renderFrame);
  };

  const onVisibilityChange = () => {
    if (document.hidden) {
      running = false;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    } else if (!destroyed) {
      running = true;
      lastFrame = performance.now();
      rafId = requestAnimationFrame(renderFrame);
    }
  };

  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  document.addEventListener('visibilitychange', onVisibilityChange);

  rafId = requestAnimationFrame(renderFrame);

  return {
    destroy() {
      destroyed = true;
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
