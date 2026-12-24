import { isIntroPlaying, onIntroLanded } from '../../../lib/intro';
import { observeVisibility } from '../../../lib/visibility';
import { ALIGNED_MIX, controlPoints, sampleCurve } from './canvasGeometry';
import { buildCycle } from './canvasCycle';
import { collectElements, resetIntro, resetScene, restoreStill } from './canvasElements';
import { buildIntro } from './canvasIntro';
import { createCanvasRenderer, initialState } from './canvasRenderer';
import { CYCLE_JOIN } from './canvasSchedule';

// Starts the intro on a scene React already rendered in its finished state, hands over to the loop when the intro ends,
// and returns the cleanup. Whichever timeline is current pauses off screen and resumes where it stopped.
export function startCanvasMotion(root: HTMLElement): () => void {
  const elements = collectElements(root);
  if (!elements) return () => {};

  const state = initialState();
  const aligned = sampleCurve(controlPoints(ALIGNED_MIX));
  const renderer = createCanvasRenderer(elements.parts, aligned);
  resetScene(elements, state, renderer);
  const cycle = buildCycle(elements, state, renderer);
  resetIntro(elements);
  // CSS hides the scene until this attribute exists, so the reset above is never seen undone.
  root.dataset.running = 'false';
  // With the page intro the canvas waits for its frame to land and then starts with the frame already drawn.
  const afterPageIntro = isIntroPlaying();
  const intro = buildIntro(elements, { frameDrawn: afterPageIntro });

  let visible = false;
  let introDone = false;
  let introReady = !afterPageIntro;
  const stopWaiting = afterPageIntro
    ? onIntroLanded(() => {
        introReady = true;
        apply();
      })
    : () => {};
  function apply() {
    intro.paused(introDone || !visible || !introReady);
    cycle.paused(!introDone || !visible);
    root.dataset.running = String(visible);
  }

  // The loop joins right after its own fade-in, which the intro has already done by hand.
  intro.eventCallback('onComplete', () => {
    introDone = true;
    cycle.time(CYCLE_JOIN, true);
    apply();
  });

  const stopObserving = observeVisibility(root, (next) => {
    visible = next;
    apply();
  });

  return () => {
    stopObserving();
    stopWaiting();
    intro.kill();
    cycle.kill();
    restoreStill(elements, renderer);
    delete root.dataset.running;
  };
}
