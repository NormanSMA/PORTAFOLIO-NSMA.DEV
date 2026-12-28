import { Mesh, Program, Renderer, Triangle } from 'ogl';
import { getScrollMetrics } from '../../../lib/scrollMetrics';
import { PIXEL_MATRIX_FRAGMENT, PIXEL_MATRIX_VERTEX } from './sculptureShaders';

// Scroll progress anchors for the 6 choreographed acts:
// Hero (0.00) -> About (0.18) -> Projects (0.42) -> Approach (0.65) -> Experience (0.83) -> Contact (1.00).
const ACT_ANCHORS = [0.0, 0.18, 0.42, 0.65, 0.83, 1.0] as const;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smoothstep = (t: number) => t * t * (3 - 2 * t);

function computeActWeights(progress: number, actA: Float32Array, actB: Float32Array): void {
  const p = Math.max(0, Math.min(1, progress));
  actA[0] = 0;
  actA[1] = 0;
  actA[2] = 0;
  actB[0] = 0;
  actB[1] = 0;
  actB[2] = 0;

  let index = 0;
  while (index < ACT_ANCHORS.length - 2 && p > ACT_ANCHORS[index + 1]) {
    index += 1;
  }

  const start = ACT_ANCHORS[index];
  const end = ACT_ANCHORS[index + 1];
  const localT = smoothstep(Math.max(0, Math.min(1, (p - start) / Math.max(end - start, 0.0001))));

  const setWeight = (slot: number, value: number) => {
    if (slot < 3) actA[slot] = value;
    else actB[slot - 3] = value;
  };

  setWeight(index, 1 - localT);
  setWeight(index + 1, localT);
}

function getCssCellSize(viewportWidth: number): number {
  if (viewportWidth < 640) return 10;
  if (viewportWidth < 1280) return 11;
  return 12;
}

export interface SculptureEngine {
  destroy(): void;
}

export function createSculptureEngine(canvas: HTMLCanvasElement): SculptureEngine | null {
  const isCoarse = window.matchMedia('(pointer: coarse)').matches;
  const dpr = Math.min(window.devicePixelRatio || 1, isCoarse ? 1.5 : 1.75);

  let renderer: Renderer;
  let program: Program;
  let mesh: Mesh;

  const resolution = new Float32Array(2);
  const pointerUniform = new Float32Array([0.5, 0.5]);
  const actA = new Float32Array([1, 0, 0]);
  const actB = new Float32Array([0, 0, 0]);

  try {
    renderer = new Renderer({
      canvas,
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      dpr,
      powerPreference: 'high-performance',
    });

    const gl = renderer.gl;
    gl.clearColor(0, 0, 0, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    const geometry = new Triangle(gl);
    program = new Program(gl, {
      vertex: PIXEL_MATRIX_VERTEX,
      fragment: PIXEL_MATRIX_FRAGMENT,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uResolution: { value: resolution },
        uCellSize: { value: 11 * dpr },
        uTime: { value: 0 },
        uScroll: { value: 0 },
        uFlow: { value: 0 },
        uVelocity: { value: 0 },
        uDirection: { value: 1 },
        uPointer: { value: pointerUniform },
        uPointerStrength: { value: 0 },
        uActA: { value: actA },
        uActB: { value: actB },
      },
    });
    if (!gl.getProgramParameter(program.program, gl.LINK_STATUS)) {
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return null;
    }

    mesh = new Mesh(gl, { geometry, program });
  } catch {
    return null;
  }

  const gl = renderer.gl;
  let width = 1;
  let height = 1;

  const resize = () => {
    width = Math.max(1, window.innerWidth);
    height = Math.max(1, window.innerHeight);
    renderer.setSize(width, height);
    resolution[0] = width * dpr;
    resolution[1] = height * dpr;
    program.uniforms.uCellSize.value = getCssCellSize(width) * dpr;
  };
  resize();

  const pointer = {
    targetX: 0.5,
    targetY: 0.5,
    x: 0.5,
    y: 0.5,
    targetStrength: 0,
    strength: 0,
  };

  const onPointerMove = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse' || isCoarse) return;
    pointer.targetX = Math.max(0, Math.min(1, event.clientX / width));
    pointer.targetY = Math.max(0, Math.min(1, 1 - event.clientY / height));
    pointer.targetStrength = 1;
  };

  const onPointerLeave = () => {
    pointer.targetStrength = 0;
  };

  const initialMetrics = getScrollMetrics();
  let curProgress = initialMetrics.progress;
  let curVelocity = initialMetrics.velocity;
  let curDirection: number = initialMetrics.direction;
  let flowAccum = curProgress * 4.0;
  let time = 0;
  let rafId = 0;
  let lastFrame = performance.now();
  let running = !document.hidden;
  let destroyed = false;

  const paint = () => {
    pointerUniform[0] = pointer.x;
    pointerUniform[1] = pointer.y;

    computeActWeights(curProgress, actA, actB);

    program.uniforms.uTime.value = time;
    program.uniforms.uScroll.value = curProgress;
    program.uniforms.uFlow.value = flowAccum;
    program.uniforms.uVelocity.value = curVelocity;
    program.uniforms.uDirection.value = curDirection;
    program.uniforms.uPointerStrength.value = pointer.strength;

    renderer.render({ scene: mesh });
  };

  const renderFrame = (now: number) => {
    if (destroyed || !running) return;
    const dt = Math.min((now - lastFrame) / 1000, 0.05);
    lastFrame = now;
    time += dt;

    const metrics = getScrollMetrics();
    curProgress = lerp(curProgress, metrics.progress, 0.1);
    curVelocity = lerp(curVelocity, metrics.velocity, 0.14);
    curDirection = lerp(curDirection, metrics.direction, 0.12);

    // Combine baseline gentle drift with scroll velocity & direction so waves physically respond to scrolling.
    flowAccum += dt * (0.22 * curDirection + curVelocity * 3.1);

    pointer.x = lerp(pointer.x, pointer.targetX, 0.11);
    pointer.y = lerp(pointer.y, pointer.targetY, 0.11);
    pointer.strength = lerp(pointer.strength, pointer.targetStrength, 0.08);

    paint();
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
  document.documentElement.addEventListener('pointerleave', onPointerLeave, { passive: true });
  window.addEventListener('blur', onPointerLeave, { passive: true });
  document.addEventListener('visibilitychange', onVisibilityChange);

  paint();
  if (running) {
    rafId = requestAnimationFrame(renderFrame);
  }

  return {
    destroy() {
      destroyed = true;
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      document.documentElement.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('blur', onPointerLeave);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
