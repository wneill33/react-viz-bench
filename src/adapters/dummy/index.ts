import type { VizAdapter, DataSet } from "../../framework/types";

export const dummyAdapter: VizAdapter = {
  name: "dummy",

  async render(container: HTMLElement, data: DataSet) {
    const canvas = document.createElement("canvas");
    canvas.width = container.clientWidth || 800;
    canvas.height = container.clientHeight || 600;
    container.appendChild(canvas);

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    drawChart(ctx, data, canvas.width, canvas.height);
  },

  async update(data: DataSet) {
    const canvas = document.querySelector("canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    drawChart(ctx, data, canvas.width, canvas.height);
  },

  async destroy() {
    const canvas = document.querySelector("canvas");
    canvas?.remove();
  },
};

function drawChart(
  ctx: CanvasRenderingContext2D,
  data: DataSet,
  width: number,
  height: number
) {
  ctx.clearRect(0, 0, width, height);

  const { points, chartType } = data;
  if (points.length === 0) return;

  const padding = 40;
  const plotW = width - padding * 2;
  const plotH = height - padding * 2;

  const xMax = points[points.length - 1].x;
  const yMax = Math.max(...points.map((p) => p.y));
  const yMin = Math.min(...points.map((p) => p.y));
  const yRange = yMax - yMin || 1;

  const scaleX = (x: number) => padding + (x / xMax) * plotW;
  const scaleY = (y: number) =>
    padding + plotH - ((y - yMin) / yRange) * plotH;

  // axes
  ctx.strokeStyle = "#555";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(padding, padding);
  ctx.lineTo(padding, padding + plotH);
  ctx.lineTo(padding + plotW, padding + plotH);
  ctx.stroke();

  if (chartType === "line") {
    ctx.strokeStyle = "#4fc3f7";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    // downsample for large datasets
    const step = Math.max(1, Math.floor(points.length / plotW));
    for (let i = 0; i < points.length; i += step) {
      const px = scaleX(points[i].x);
      const py = scaleY(points[i].y);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  } else {
    ctx.fillStyle = "#4fc3f7";
    const maxBars = Math.min(points.length, Math.floor(plotW / 2));
    const step = Math.max(1, Math.floor(points.length / maxBars));
    const barWidth = Math.max(1, plotW / maxBars - 1);
    for (let i = 0; i < points.length; i += step) {
      const px = scaleX(points[i].x);
      const py = scaleY(points[i].y);
      const barH = padding + plotH - py;
      ctx.fillRect(px, py, barWidth, barH);
    }
  }
}
