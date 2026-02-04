# react-viz-bench

Browser-based benchmark harness for React visualization libraries. Adapters plug in via a standard interface and run under identical, controlled conditions.

## Quick Start

```bash
npm install
npm run dev
```

Open `http://localhost:3000`, pick an adapter, and click **Run Benchmark**.

## CLI Benchmarks

Run a single adapter:

```bash
npm run bench -- --adapter=recharts
```

Run all adapters:

```bash
npm run bench -- --all
```

Or pass the adapter name directly:

```bash
npm run bench -- dummy
```

Results are saved as JSON in `results/`.

## Playwright (CI)

```bash
npx playwright install chromium
npm run test:e2e
```

Set the `BENCH_ADAPTER` env var to control which adapter runs:

```bash
BENCH_ADAPTER=recharts npx playwright test
```

## Project Structure

```
src/
  framework/
    types.ts          — Core types (VizAdapter, DataSet, BenchmarkResult, etc.)
    dataSets.ts       — Deterministic data generation
    metrics.ts        — FPS sampler, heap measurement, timing helpers
    benchmarkRunner.ts — Scenario execution engine
  adapters/
    dummy/            — Canvas-based reference adapter
    recharts/         — Recharts adapter
    registry.ts       — Adapter lookup
  ui/
    BenchmarkPage.tsx — Benchmark UI
    App.tsx           — App shell
playwright/
  benchmark.spec.ts   — Playwright automation
scripts/
  bench.js            — CLI entry point
```

## Writing an Adapter

Implement the `VizAdapter` interface:

```ts
import type { VizAdapter, DataSet } from "../framework/types";

export const myAdapter: VizAdapter = {
  name: "my-library",

  async render(container: HTMLElement, data: DataSet) {
    // mount your chart into container
  },

  async update(data: DataSet) {
    // update chart with new data
  },

  async destroy() {
    // clean up
  },
};
```

Then register it in `src/adapters/registry.ts`.

## Scenarios

Each adapter is tested against these scenario types at 1k, 10k, and 100k data points for both line and bar charts:

| Scenario | What it measures |
|---|---|
| `cold-render` | Time to first render |
| `data-update` | Time to update with new data |
| `interaction-stress` | FPS under rapid updates |
| `memory-delta` | JS heap growth |

## Metrics

| Metric | Source |
|---|---|
| `renderMs` | `performance.now()` around render |
| `updateMs` | `performance.now()` around update |
| `fps` | `requestAnimationFrame` sampling |
| `droppedFrames` | Frame timing analysis |
| `heapDeltaMB` | `performance.memory` (Chromium only) |

## Output

```json
{
  "library": "recharts",
  "scenario": "cold-render-line-10000",
  "renderMs": 214,
  "updateMs": 0,
  "fps": 0,
  "droppedFrames": 0,
  "heapDeltaMB": 0,
  "timestamp": 1706900000000
}
```
