# Design Decisions

## Browser-Only Measurement
**Decision**: All benchmarks run in the browser, never in Node.js.
**Rationale**: The goal is to measure real rendering performance as users experience it. Node.js cannot render DOM or run `requestAnimationFrame`, making it unsuitable for visualization benchmarks.

## Adapter-Driven Architecture
**Decision**: Chart libraries plug in via a `VizAdapter` interface; the framework controls everything else.
**Rationale**: Adapters only handle rendering logic. The framework owns datasets, scenarios, viewport, timing, and metrics collection. This ensures identical test conditions across all libraries.

## No Git Submodules
**Decision**: All code lives in a single repository with no submodules.
**Rationale**: Simplicity. Chart libraries are installed as npm dependencies, not embedded as source. This keeps the build straightforward and CI reproducible.

## Seeded PRNG for Data Generation
**Decision**: Use a fixed seed (`SEED=42`) for all pseudo-random data generation.
**Rationale**: Benchmark results must be reproducible across runs and machines. Using a seeded PRNG ensures every adapter receives identical datasets, eliminating data variance as a factor.

## Median Over Mean for Metrics
**Decision**: Report median values from multiple iterations rather than averages.
**Rationale**: Median is robust against outliers caused by GC pauses, OS scheduling, or browser background tasks. This produces more stable and representative benchmark numbers.

## Disable Animations in Adapters
**Decision**: All adapters must disable built-in animations.
**Rationale**: Animations introduce variable timing that makes measurements non-deterministic. Disabling them isolates the raw render/update performance of each library.

## Canvas 2D Dummy Adapter as Baseline
**Decision**: Include a no-dependency Canvas 2D adapter alongside React-based adapters.
**Rationale**: Provides a performance floor/ceiling reference. If a React library is slower than the dummy, the overhead comes from the library. If comparable, the library is well-optimized.

## Fixed Viewport and Dataset Sizes
**Decision**: Use fixed viewport dimensions and fixed dataset sizes (1K, 10K, 100K) across all scenarios.
**Rationale**: Eliminates variability from responsive layout or data shape differences. Every adapter renders the same data at the same size.

## Chromium-Only Memory Measurement
**Decision**: Use `performance.memory` API which is Chromium-specific.
**Rationale**: This is the only browser API that exposes JS heap size. Since benchmarks run in headless Chromium via Playwright, cross-browser support is not needed for this metric.

## Playwright for Headless Benchmarking
**Decision**: Use Playwright (not Puppeteer or Cypress) for automated benchmarking.
**Rationale**: Playwright supports Chromium launch flags needed for memory profiling (`--js-flags=--expose-gc`, `--enable-precise-memory-info`). It also integrates well with Vite's dev server via `webServer` config.

## Vite as Build Tool
**Decision**: Use Vite instead of Webpack or other bundlers.
**Rationale**: Fast dev server startup and HMR for interactive development. The benchmark harness is a simple SPA that doesn't need Webpack's advanced configuration. Minimal dependencies.

## Inline Styles in UI
**Decision**: Use inline CSS styles in React components rather than a CSS framework or CSS-in-JS.
**Rationale**: The UI is a benchmark dashboard, not a production app. Inline styles keep the dependency count low and avoid introducing styling libraries that could interfere with benchmark measurements.

## Downsampling for Large Bar Charts
**Decision**: Recharts adapter downsamples bar chart data to max 500 points.
**Rationale**: Recharts cannot handle 10K+ individual bar elements without severe performance degradation or crashes. Downsampling allows the benchmark to complete while still measuring relative performance.
