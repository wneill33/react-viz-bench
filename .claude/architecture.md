# Architecture

## Overview

react-viz-bench is a controlled benchmark harness for comparing React visualization libraries under identical, reproducible conditions. It is adapter-driven, browser-based, and deterministic. It provides both an interactive web UI and a headless CLI for running benchmarks.

## Module Structure

```
src/
├── framework/          # Core benchmark engine (library-agnostic)
│   ├── types.ts        # Shared interfaces and type definitions
│   ├── dataSets.ts     # Deterministic data generation (seeded RNG)
│   ├── metrics.ts      # Performance measurement utilities (FPS, heap, timing)
│   └── benchmarkRunner.ts  # Scenario orchestration and execution
├── adapters/           # Pluggable visualization library integrations
│   ├── registry.ts     # Adapter lookup and registration
│   ├── dummy/          # Canvas 2D reference adapter (no dependencies)
│   ├── recharts/       # Recharts adapter
│   ├── visx/           # visx adapter (planned)
│   └── d3/            # D3 adapter (planned)
├── ui/                 # React web interface
│   ├── App.tsx         # App shell
│   └── BenchmarkPage.tsx  # Dashboard: controls, progress, results table
├── main.tsx            # React entry point
└── vite-env.d.ts       # Vite type declarations

scripts/
└── bench.js            # CLI entry point (invokes Playwright)

playwright/
└── benchmark.spec.ts   # E2E test that automates benchmark runs
```

## Adapter Contract

Every visualization library plugs in via the `VizAdapter` interface:

```ts
export interface VizAdapter {
  name: string
  render(container: HTMLElement, data: DataSet): Promise<void>
  update(data: DataSet): Promise<void>
  destroy(): Promise<void>
}
```

The framework controls everything except the rendering logic inside the adapter. Adapters:
- Accept a DOM container
- Render a chart (line or bar)
- Support data updates
- Clean up after themselves
- Must not modify datasets, scenarios, or viewport settings

## Scenario Matrix

Benchmarks are defined as a cross-product of:
- **4 scenario types**: cold-render, data-update, interaction-stress, memory-delta
- **2 chart types**: line, bar
- **3 data sizes**: 1K, 10K, 100K points

This produces 24 scenarios per adapter. All scenarios use fixed dataset sizes, fixed chart types, and a fixed viewport.

## Measurement Strategy

- **Render/Update timing**: `performance.now()` with frame synchronization (`requestAnimationFrame`).
- **FPS sampling**: RAF-based frame counter that detects dropped frames (>1.5x target frame time).
- **Memory**: Chromium-only `performance.memory` API for heap delta measurement.
- **Statistical robustness**: Median values from multiple iterations to reduce outlier impact.

## Metrics Collected

| Metric | Description |
|--------|-------------|
| `renderTimeMs` | Time to first render |
| `updateTimeMs` | Time to update data |
| `avgFps` | Average FPS during stress |
| `droppedFrames` | Frames exceeding target frame time |
| `jsHeapDeltaMB` | JS heap size change |

## Data Flow

1. **CLI path**: `scripts/bench.js` → sets env vars → runs Playwright → Playwright opens browser with `?autorun=true&adapter=<name>` → benchmark page triggers `runBenchmarks()` → results exposed on `window.__BENCH_RESULTS__` → Playwright extracts and saves JSON.
2. **UI path**: User selects adapter → clicks "Run Benchmark" → `runBenchmarks()` executes scenarios → results rendered in table + downloadable as JSON.

## Build & Runtime

- **Vite** bundles the app; dev server runs on port 3000.
- **Playwright** automates headless Chromium for CI benchmarks with GC and memory profiling flags.
- All data generation is deterministic (seeded PRNG) for reproducible results across runs.
- No Git submodules. No Node-only benchmarks.
