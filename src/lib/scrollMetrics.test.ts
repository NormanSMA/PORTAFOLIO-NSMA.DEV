import { describe, it, expect, afterEach } from 'vitest';
import { getScrollMetrics, setActiveSectionId, subscribeActiveSection, subscribeScrollMetrics, updateScrollMetrics } from './scrollMetrics';

afterEach(() => {
  updateScrollMetrics({ progress: 0, velocity: 0, direction: 1, scrollY: 0 });
  setActiveSectionId('home');
});

describe('scrollMetrics', () => {
  it('clamps progress and velocity within safe bounds', () => {
    updateScrollMetrics({ progress: 1.5, velocity: -2.4, scrollY: -10, direction: -1 });
    const m = getScrollMetrics();
    expect(m.progress).toBe(1);
    expect(m.velocity).toBe(-1);
    expect(m.scrollY).toBe(0);
    expect(m.direction).toBe(-1);
  });

  it('notifies progress and active section subscribers', () => {
    let lastProgress = 0;
    let lastId = '';
    const unsubProgress = subscribeScrollMetrics((m) => {
      lastProgress = m.progress;
    });
    const unsubSection = subscribeActiveSection((id) => {
      lastId = id;
    });

    updateScrollMetrics({ progress: 0.42 });
    setActiveSectionId('projects');

    expect(lastProgress).toBe(0.42);
    expect(lastId).toBe('projects');

    unsubProgress();
    unsubSection();
  });
});
