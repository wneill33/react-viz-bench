export interface DataPoint {
  x: number;
  y: number;
  label?: string;
}

export interface DataSet {
  id: string;
  points: DataPoint[];
  seriesCount: number;
  chartType: ChartType;
}

export type ChartType = "line" | "bar";

export interface VizAdapter {
  name: string;
  render(container: HTMLElement, data: DataSet): Promise<void>;
  update(data: DataSet): Promise<void>;
  destroy(): Promise<void>;
}

export interface BenchmarkScenario {
  id: string;
  name: string;
  dataSize: DataSize;
  chartType: ChartType;
  type: ScenarioType;
}

export type DataSize = 1_000 | 10_000 | 100_000;

export type ScenarioType =
  | "cold-render"
  | "data-update"
  | "interaction-stress"
  | "memory-delta";

export interface BenchmarkResult {
  library: string;
  scenario: string;
  renderMs: number;
  updateMs: number;
  fps: number;
  droppedFrames: number;
  heapDeltaMB: number;
  timestamp: number;
}

export interface MetricsSnapshot {
  renderTimeMs: number;
  updateTimeMs: number;
  avgFps: number;
  droppedFrames: number;
  jsHeapDeltaMB: number;
}

export interface BenchmarkRunConfig {
  adapter: VizAdapter;
  scenarios: BenchmarkScenario[];
  iterations: number;
  warmupIterations: number;
  viewportWidth: number;
  viewportHeight: number;
}
