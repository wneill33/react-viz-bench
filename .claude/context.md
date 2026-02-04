# Project Context

## What This Project Is

react-viz-bench is a controlled benchmark harness for evaluating and comparing the runtime performance of React-based data visualization libraries. It is adapter-driven, browser-based, and deterministic.

It measures render time, update time, FPS, dropped frames, and memory usage across standardized scenarios.

## What This Project Is NOT

- Not a monorepo of chart libraries
- Not a submodule-based system
- Not a user's full application
- Not a Node.js benchmark tool

## Why It Exists

Choosing a charting library for a React application involves performance trade-offs that are hard to evaluate without controlled measurements. This tool provides an apples-to-apples comparison framework where each library renders the same data under the same conditions.

## Current State

- **v0.1.0** — early stage, functional but limited adapter coverage.
- Two adapters exist: `dummy` (Canvas 2D baseline) and `recharts`.
- Planned adapters: `visx`, `d3`.
- 24 benchmark scenarios run per adapter (4 types x 2 chart types x 3 data sizes).
- Results are saved as timestamped JSON files in `results/`.

## Key Concepts

- **Adapter**: A wrapper that maps the `VizAdapter` interface to a specific charting library. Each adapter accepts a DOM container, renders a chart, supports updates, and cleans up. The framework controls everything except the rendering logic.
- **Scenario**: A specific benchmark test combining a scenario type (cold-render, data-update, interaction-stress, memory-delta), chart type (line, bar), and data size (1K, 10K, 100K). Uses fixed viewport and fixed datasets.
- **Data Set**: A deterministically generated collection of (x, y) data points using a seeded PRNG for reproducibility.
- **Metrics**: The measured outputs — `renderTimeMs`, `updateTimeMs`, `avgFps`, `droppedFrames`, `jsHeapDeltaMB`.

## Development Workflow

1. `npm run dev` — start Vite dev server on port 3000
2. Open browser, select adapter, run benchmarks interactively
3. `npm run bench -- --adapter=recharts` — headless CLI benchmark via Playwright
4. `npm run bench -- --all` — benchmark all registered adapters
5. Results land in `results/<adapter>-<timestamp>.json`

## Important Files to Know

| File | Purpose |
|------|---------|
| `src/framework/types.ts` | All core interfaces (`VizAdapter`, `DataSet`, `BenchmarkResult`, etc.) |
| `src/framework/benchmarkRunner.ts` | Benchmark execution engine |
| `src/framework/metrics.ts` | Performance measurement utilities |
| `src/framework/dataSets.ts` | Deterministic data generation |
| `src/adapters/registry.ts` | Adapter registration |
| `src/ui/BenchmarkPage.tsx` | Main dashboard UI component |
| `scripts/bench.js` | CLI entry point |
| `playwright/benchmark.spec.ts` | E2E automation |
