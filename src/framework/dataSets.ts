import type { DataSet, DataSize, ChartType, DataPoint } from "./types";

const SEED = 42;

function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 16807 + 0) % 2147483647;
    return s / 2147483647;
  };
}

function generatePoints(size: number, rng: () => number): DataPoint[] {
  const points: DataPoint[] = new Array(size);
  let y = 50;
  for (let i = 0; i < size; i++) {
    y += (rng() - 0.5) * 10;
    y = Math.max(0, Math.min(100, y));
    points[i] = { x: i, y: Math.round(y * 100) / 100 };
  }
  return points;
}

export function createDataSet(
  size: DataSize,
  chartType: ChartType,
  variant: number = 0
): DataSet {
  const rng = seededRandom(SEED + variant);
  return {
    id: `${chartType}-${size}-v${variant}`,
    points: generatePoints(size, rng),
    seriesCount: 1,
    chartType,
  };
}

export function createUpdatedDataSet(base: DataSet, variant: number): DataSet {
  const rng = seededRandom(SEED + variant + 1000);
  return {
    ...base,
    id: `${base.id}-update-${variant}`,
    points: generatePoints(base.points.length, rng),
  };
}

export const DATA_SIZES: DataSize[] = [1_000, 10_000, 100_000];

export const SCENARIOS = createScenarios();

function createScenarios() {
  const scenarios: import("./types").BenchmarkScenario[] = [];
  const chartTypes: ChartType[] = ["line", "bar"];
  const types: import("./types").ScenarioType[] = [
    "cold-render",
    "data-update",
    "interaction-stress",
    "memory-delta",
  ];

  for (const chartType of chartTypes) {
    for (const dataSize of DATA_SIZES) {
      for (const type of types) {
        scenarios.push({
          id: `${type}-${chartType}-${dataSize}`,
          name: `${type} / ${chartType} / ${dataSize.toLocaleString()} pts`,
          dataSize,
          chartType,
          type,
        });
      }
    }
  }

  return scenarios;
}
