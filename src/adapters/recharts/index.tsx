import { createRoot, type Root } from "react-dom/client";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";
import type { VizAdapter, DataSet } from "../../framework/types";

let root: Root | null = null;
let currentContainer: HTMLElement | null = null;

function RechartsLineChart({ data }: { data: DataSet }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data.points}>
        <CartesianGrid strokeDasharray="3 3" stroke="#333" />
        <XAxis dataKey="x" stroke="#888" tick={false} />
        <YAxis stroke="#888" />
        <Line
          type="monotone"
          dataKey="y"
          stroke="#4fc3f7"
          dot={false}
          isAnimationActive={false}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

function RechartsBarChart({ data }: { data: DataSet }) {
  // recharts struggles with large bar datasets; downsample
  const maxBars = 500;
  const step = Math.max(1, Math.floor(data.points.length / maxBars));
  const sampled =
    step > 1 ? data.points.filter((_, i) => i % step === 0) : data.points;

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={sampled}>
        <CartesianGrid strokeDasharray="3 3" stroke="#333" />
        <XAxis dataKey="x" stroke="#888" tick={false} />
        <YAxis stroke="#888" />
        <Bar dataKey="y" fill="#4fc3f7" isAnimationActive={false} />
      </BarChart>
    </ResponsiveContainer>
  );
}

function Chart({ data }: { data: DataSet }) {
  if (data.chartType === "line") {
    return <RechartsLineChart data={data} />;
  }
  return <RechartsBarChart data={data} />;
}

export const rechartsAdapter: VizAdapter = {
  name: "recharts",

  async render(container: HTMLElement, data: DataSet) {
    currentContainer = container;
    root = createRoot(container);
    root.render(<Chart data={data} />);
    // wait for react to flush
    await new Promise<void>((r) => setTimeout(r, 0));
  },

  async update(data: DataSet) {
    if (!root) return;
    root.render(<Chart data={data} />);
    await new Promise<void>((r) => setTimeout(r, 0));
  },

  async destroy() {
    if (root) {
      root.unmount();
      root = null;
    }
    if (currentContainer) {
      currentContainer.innerHTML = "";
      currentContainer = null;
    }
  },
};
