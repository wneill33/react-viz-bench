import type {
  VizAdapter,
  BenchmarkScenario,
  BenchmarkResult,
  BenchmarkRunConfig,
} from "./types";
import { createDataSet, createUpdatedDataSet } from "./dataSets";
import {
  measureRender,
  measureUpdate,
  getHeapMB,
  createFpsSampler,
} from "./metrics";

const DEFAULT_ITERATIONS = 3;
const DEFAULT_WARMUP = 1;
const VIEWPORT_WIDTH = 800;
const VIEWPORT_HEIGHT = 600;
const UPDATE_CYCLES = 5;
const INTERACTION_FRAMES = 120;

export function createDefaultConfig(
  adapter: VizAdapter,
  scenarios: BenchmarkScenario[]
): BenchmarkRunConfig {
  return {
    adapter,
    scenarios,
    iterations: DEFAULT_ITERATIONS,
    warmupIterations: DEFAULT_WARMUP,
    viewportWidth: VIEWPORT_WIDTH,
    viewportHeight: VIEWPORT_HEIGHT,
  };
}

export interface RunnerCallbacks {
  onScenarioStart?: (scenario: BenchmarkScenario) => void;
  onScenarioEnd?: (result: BenchmarkResult) => void;
  onProgress?: (completed: number, total: number) => void;
}

export async function runBenchmarks(
  config: BenchmarkRunConfig,
  container: HTMLElement,
  callbacks?: RunnerCallbacks
): Promise<BenchmarkResult[]> {
  const results: BenchmarkResult[] = [];
  const total = config.scenarios.length;
  let completed = 0;

  container.style.width = `${config.viewportWidth}px`;
  container.style.height = `${config.viewportHeight}px`;
  container.style.position = "relative";
  container.style.overflow = "hidden";

  for (const scenario of config.scenarios) {
    callbacks?.onScenarioStart?.(scenario);

    const result = await runSingleScenario(config, scenario, container);
    results.push(result);

    completed++;
    callbacks?.onScenarioEnd?.(result);
    callbacks?.onProgress?.(completed, total);
  }

  return results;
}

async function runSingleScenario(
  config: BenchmarkRunConfig,
  scenario: BenchmarkScenario,
  container: HTMLElement
): Promise<BenchmarkResult> {
  const { adapter } = config;
  const data = createDataSet(scenario.dataSize, scenario.chartType);

  // warmup
  for (let i = 0; i < config.warmupIterations; i++) {
    await adapter.render(container, data);
    await adapter.destroy();
    container.innerHTML = "";
  }

  switch (scenario.type) {
    case "cold-render":
      return runColdRender(config, scenario, container);
    case "data-update":
      return runDataUpdate(config, scenario, container);
    case "interaction-stress":
      return runInteractionStress(config, scenario, container);
    case "memory-delta":
      return runMemoryDelta(config, scenario, container);
  }
}

async function runColdRender(
  config: BenchmarkRunConfig,
  scenario: BenchmarkScenario,
  container: HTMLElement
): Promise<BenchmarkResult> {
  const { adapter } = config;
  const data = createDataSet(scenario.dataSize, scenario.chartType);
  const renderTimes: number[] = [];

  for (let i = 0; i < config.iterations; i++) {
    container.innerHTML = "";
    const ms = await measureRender(() => adapter.render(container, data));
    renderTimes.push(ms);
    await adapter.destroy();
  }

  return {
    library: adapter.name,
    scenario: scenario.id,
    renderMs: median(renderTimes),
    updateMs: 0,
    fps: 0,
    droppedFrames: 0,
    heapDeltaMB: 0,
    timestamp: Date.now(),
  };
}

async function runDataUpdate(
  config: BenchmarkRunConfig,
  scenario: BenchmarkScenario,
  container: HTMLElement
): Promise<BenchmarkResult> {
  const { adapter } = config;
  const data = createDataSet(scenario.dataSize, scenario.chartType);
  const updateTimes: number[] = [];

  container.innerHTML = "";
  await adapter.render(container, data);

  for (let i = 0; i < config.iterations * UPDATE_CYCLES; i++) {
    const newData = createUpdatedDataSet(data, i);
    const ms = await measureUpdate(() => adapter.update(newData));
    updateTimes.push(ms);
  }

  await adapter.destroy();

  return {
    library: adapter.name,
    scenario: scenario.id,
    renderMs: 0,
    updateMs: median(updateTimes),
    fps: 0,
    droppedFrames: 0,
    heapDeltaMB: 0,
    timestamp: Date.now(),
  };
}

async function runInteractionStress(
  config: BenchmarkRunConfig,
  scenario: BenchmarkScenario,
  container: HTMLElement
): Promise<BenchmarkResult> {
  const { adapter } = config;
  const data = createDataSet(scenario.dataSize, scenario.chartType);

  container.innerHTML = "";
  await adapter.render(container, data);

  const sampler = createFpsSampler();
  sampler.start();

  // simulate rapid updates as interaction proxy
  for (let i = 0; i < INTERACTION_FRAMES; i++) {
    const updated = createUpdatedDataSet(data, i);
    await adapter.update(updated);
    await new Promise<void>((r) => requestAnimationFrame(() => r()));
  }

  const fpsResult = sampler.stop();
  await adapter.destroy();

  return {
    library: adapter.name,
    scenario: scenario.id,
    renderMs: 0,
    updateMs: 0,
    fps: fpsResult.avgFps,
    droppedFrames: fpsResult.droppedFrames,
    heapDeltaMB: 0,
    timestamp: Date.now(),
  };
}

async function runMemoryDelta(
  config: BenchmarkRunConfig,
  scenario: BenchmarkScenario,
  container: HTMLElement
): Promise<BenchmarkResult> {
  const { adapter } = config;
  const data = createDataSet(scenario.dataSize, scenario.chartType);

  // force GC if available
  if ("gc" in globalThis) {
    (globalThis as unknown as { gc: () => void }).gc();
  }

  const heapBefore = getHeapMB();

  container.innerHTML = "";
  await adapter.render(container, data);

  for (let i = 0; i < UPDATE_CYCLES; i++) {
    const updated = createUpdatedDataSet(data, i);
    await adapter.update(updated);
  }

  const heapAfter = getHeapMB();
  await adapter.destroy();

  const heapDelta =
    heapBefore !== null && heapAfter !== null ? heapAfter - heapBefore : 0;

  return {
    library: adapter.name,
    scenario: scenario.id,
    renderMs: 0,
    updateMs: 0,
    fps: 0,
    droppedFrames: 0,
    heapDeltaMB: Math.round(heapDelta * 10) / 10,
    timestamp: Date.now(),
  };
}

function median(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  const result =
    sorted.length % 2 === 0
      ? (sorted[mid - 1] + sorted[mid]) / 2
      : sorted[mid];
  return Math.round(result * 100) / 100;
}
