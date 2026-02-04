import type { MetricsSnapshot } from "./types";

interface PerformanceMemory {
  usedJSHeapSize: number;
  totalJSHeapSize: number;
  jsHeapSizeLimit: number;
}

interface PerformanceWithMemory extends Performance {
  memory?: PerformanceMemory;
}

export function getHeapMB(): number | null {
  const perf = performance as PerformanceWithMemory;
  if (perf.memory) {
    return perf.memory.usedJSHeapSize / (1024 * 1024);
  }
  return null;
}

export function createFpsSampler() {
  let frameCount = 0;
  let droppedFrames = 0;
  let lastFrameTime = 0;
  let running = false;
  let rafId = 0;

  const TARGET_FRAME_MS = 1000 / 60;
  const DROP_THRESHOLD_MS = TARGET_FRAME_MS * 1.5;

  function tick(now: number) {
    if (!running) return;
    if (lastFrameTime > 0) {
      const delta = now - lastFrameTime;
      if (delta > DROP_THRESHOLD_MS) {
        droppedFrames += Math.floor(delta / TARGET_FRAME_MS) - 1;
      }
    }
    frameCount++;
    lastFrameTime = now;
    rafId = requestAnimationFrame(tick);
  }

  return {
    start() {
      frameCount = 0;
      droppedFrames = 0;
      lastFrameTime = 0;
      running = true;
      rafId = requestAnimationFrame(tick);
    },

    stop(): { avgFps: number; droppedFrames: number } {
      running = false;
      cancelAnimationFrame(rafId);
      const elapsed = lastFrameTime > 0 ? performance.now() - (lastFrameTime - (frameCount - 1) * TARGET_FRAME_MS) : 1;
      const avgFps = frameCount > 0 ? Math.round((frameCount / elapsed) * 1000) : 0;
      return { avgFps: Math.min(avgFps, 60), droppedFrames };
    },
  };
}

export async function measureRender(
  fn: () => Promise<void>
): Promise<number> {
  const start = performance.now();
  await fn();
  await waitForNextFrame();
  return performance.now() - start;
}

export async function measureUpdate(
  fn: () => Promise<void>
): Promise<number> {
  const start = performance.now();
  await fn();
  await waitForNextFrame();
  return performance.now() - start;
}

function waitForNextFrame(): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => resolve());
    });
  });
}

export function createEmptySnapshot(): MetricsSnapshot {
  return {
    renderTimeMs: 0,
    updateTimeMs: 0,
    avgFps: 0,
    droppedFrames: 0,
    jsHeapDeltaMB: 0,
  };
}
