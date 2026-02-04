# Project Rules

## Identity

This project IS:
- A controlled benchmark harness for visualization libraries
- Adapter-driven
- Browser-based (all measurements happen in the browser)
- Deterministic and repeatable

This project is NOT:
- A monorepo of chart libraries
- A submodule-based system
- A user's full application
- A Node.js benchmark suite

## General

- This is a TypeScript + React project using Vite as the build tool.
- All source code lives under `src/`. Do not place source files outside this directory.
- Use ES module syntax (`import`/`export`). No CommonJS (`require`).
- Strict TypeScript is enforced — no `any` types, no unused variables or parameters.
- No Git submodules. All code lives in this single repository.
- No Node-only benchmarks. All measurements must run in the browser.

## Adapters

- Every visualization adapter must implement the `VizAdapter` interface defined in `src/framework/types.ts`.
- Adapters must be registered in `src/adapters/registry.ts` to be discoverable.
- Adapters must disable animations to ensure consistent benchmark measurements.
- Adapters must handle all three data sizes (1K, 10K, 100K) without crashing.
- Adapters must not change datasets, scenarios, or viewport settings. The framework controls everything except the rendering logic.
- Adapters must accept a DOM container, render a chart (line or bar), support data updates, and clean up after themselves.

## Benchmarks

- All benchmark data generation must use the seeded RNG in `src/framework/dataSets.ts` for reproducibility.
- Never modify the seed value (`SEED=42`) without documenting the reason in `decisions.md`.
- Benchmark scenarios use fixed dataset sizes (1K, 10K, 100K), fixed chart types, and a fixed viewport.
- Benchmark results are written to `results/` and must not be committed to git.

## Metrics

The framework collects these metrics per scenario:
- `renderTimeMs` — time to first render
- `updateTimeMs` — time to update data
- `avgFps` — average frames per second during stress
- `droppedFrames` — frames exceeding target frame time
- `jsHeapDeltaMB` — JS heap size change

Measurement tools: `performance.now()`, `requestAnimationFrame` sampling, `performance.memory` (Chromium only).

## Testing

- Playwright tests run in headless Chromium with memory profiling flags enabled.
- Tests have a 5-minute timeout — keep this in mind when adding new scenarios.
- The CLI entry point is `scripts/bench.js`; it delegates to Playwright.

## Dependencies

- Keep production dependencies minimal. Only add chart libraries that are being benchmarked.
- Dev dependencies should be limited to build tools, types, and test infrastructure.
