# Security Considerations

## Scope

This is a local-only developer tool — a controlled benchmark harness, not a production web application. Security concerns are limited but still relevant.

## Key Points

### No User Input Processing
- The benchmark harness does not accept user-supplied data from external sources.
- All data is generated internally via the seeded PRNG.
- URL parameters (`autorun`, `adapter`) are read but only used to select from a fixed set of registered adapters — no injection risk.
- Adapters cannot change datasets or scenarios. The framework controls everything except rendering logic.

### No Network Requests
- The app runs entirely locally. No data is sent to external servers.
- Benchmark results are saved to the local filesystem only.

### No Git Submodules
- All code lives in this repository. No submodule-based dependencies that could introduce supply chain risks.

### Dependency Awareness
- Production dependencies are intentionally minimal (React, ReactDOM, and chart libraries under test).
- Chart libraries added as adapters become part of the attack surface — only add well-maintained, trusted libraries.
- Run `npm audit` periodically to check for known vulnerabilities in dependencies.

### Playwright / Chromium Flags
- The benchmark uses `--js-flags=--expose-gc` and `--enable-precise-memory-info` launch flags.
- These flags expose additional browser APIs and should only be used in the controlled benchmark environment, never in production.

### Results Directory
- Benchmark results are written to `results/` as JSON files.
- This directory is gitignored. Do not commit benchmark results that might contain system-specific information (heap sizes, hardware-dependent timings).

### File System Access
- `scripts/bench.js` writes to the `results/` directory. Ensure this script is not modified to write elsewhere or execute arbitrary paths.
