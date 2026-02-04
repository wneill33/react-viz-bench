import { useEffect, useRef, useState, useCallback, type CSSProperties } from "react";
import type { BenchmarkResult, BenchmarkScenario } from "../framework/types";
import { runBenchmarks, createDefaultConfig } from "../framework/benchmarkRunner";
import { SCENARIOS } from "../framework/dataSets";
import { getAdapter, getAdapterNames } from "../adapters/registry";

interface BenchmarkPageProps {
  adapterName?: string;
  scenarioFilter?: string;
  onComplete?: (results: BenchmarkResult[]) => void;
}

export function BenchmarkPage({
  adapterName,
  scenarioFilter,
  onComplete,
}: BenchmarkPageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [results, setResults] = useState<BenchmarkResult[]>([]);
  const [running, setRunning] = useState(false);
  const [current, setCurrent] = useState<string>("");
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [selectedAdapter, setSelectedAdapter] = useState(
    adapterName || getAdapterNames()[0]
  );

  const filteredScenarios = scenarioFilter
    ? SCENARIOS.filter((s) => s.id.includes(scenarioFilter))
    : SCENARIOS;

  const run = useCallback(async () => {
    const adapter = getAdapter(selectedAdapter);
    if (!adapter || !containerRef.current) return;

    setRunning(true);
    setResults([]);

    const config = createDefaultConfig(adapter, filteredScenarios);
    const res = await runBenchmarks(config, containerRef.current, {
      onScenarioStart(scenario: BenchmarkScenario) {
        setCurrent(scenario.name);
      },
      onProgress(done: number, total: number) {
        setProgress({ done, total });
      },
    });

    setResults(res);
    setRunning(false);
    setCurrent("");
    onComplete?.(res);

    // expose results for Playwright
    (window as unknown as Record<string, unknown>).__BENCH_RESULTS__ = res;
    (window as unknown as Record<string, unknown>).__BENCH_DONE__ = true;
  }, [selectedAdapter, filteredScenarios, onComplete]);

  // auto-run if URL has ?autorun
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("autorun") === "true") {
      const adapterParam = params.get("adapter");
      if (adapterParam) setSelectedAdapter(adapterParam);
      setTimeout(() => run(), 100);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div style={{ padding: 24 }}>
      <h1 style={{ marginBottom: 16 }}>react-viz-bench</h1>

      <div style={{ marginBottom: 16, display: "flex", gap: 12, alignItems: "center" }}>
        <select
          value={selectedAdapter}
          onChange={(e) => setSelectedAdapter(e.target.value)}
          disabled={running}
          style={{
            padding: "8px 12px",
            background: "#222",
            color: "#e0e0e0",
            border: "1px solid #444",
            borderRadius: 4,
          }}
        >
          {getAdapterNames().map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>

        <button
          onClick={run}
          disabled={running}
          style={{
            padding: "8px 20px",
            background: running ? "#333" : "#4fc3f7",
            color: running ? "#888" : "#000",
            border: "none",
            borderRadius: 4,
            cursor: running ? "not-allowed" : "pointer",
            fontWeight: 600,
          }}
        >
          {running ? "Running…" : "Run Benchmark"}
        </button>

        {running && (
          <span style={{ color: "#888" }}>
            {progress.done}/{progress.total} — {current}
          </span>
        )}
      </div>

      {/* chart render target */}
      <div
        ref={containerRef}
        style={{
          width: 800,
          height: 600,
          border: "1px solid #333",
          borderRadius: 4,
          marginBottom: 24,
          background: "#1a1a1a",
        }}
      />

      {results.length > 0 && <ResultsTable results={results} />}
    </div>
  );
}

function ResultsTable({ results }: { results: BenchmarkResult[] }) {
  return (
    <div>
      <h2 style={{ marginBottom: 12 }}>Results</h2>
      <table
        style={{
          borderCollapse: "collapse",
          width: "100%",
          fontSize: 14,
        }}
      >
        <thead>
          <tr>
            {["Scenario", "Render (ms)", "Update (ms)", "FPS", "Dropped", "Heap Δ (MB)"].map(
              (h) => (
                <th
                  key={h}
                  style={{
                    textAlign: "left",
                    padding: "8px 12px",
                    borderBottom: "1px solid #444",
                    color: "#aaa",
                  }}
                >
                  {h}
                </th>
              )
            )}
          </tr>
        </thead>
        <tbody>
          {results.map((r) => (
            <tr key={r.scenario}>
              <td style={cellStyle}>{r.scenario}</td>
              <td style={cellStyle}>{r.renderMs || "—"}</td>
              <td style={cellStyle}>{r.updateMs || "—"}</td>
              <td style={cellStyle}>{r.fps || "—"}</td>
              <td style={cellStyle}>{r.droppedFrames || "—"}</td>
              <td style={cellStyle}>{r.heapDeltaMB || "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <button
        onClick={() => downloadJson(results)}
        style={{
          marginTop: 16,
          padding: "8px 16px",
          background: "#333",
          color: "#e0e0e0",
          border: "1px solid #555",
          borderRadius: 4,
          cursor: "pointer",
        }}
      >
        Download JSON
      </button>
    </div>
  );
}

const cellStyle: CSSProperties = {
  padding: "8px 12px",
  borderBottom: "1px solid #2a2a2a",
};

function downloadJson(data: BenchmarkResult[]) {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `bench-results-${Date.now()}.json`;
  a.click();
  URL.revokeObjectURL(url);
}
