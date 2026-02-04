import type { VizAdapter } from "../framework/types";
import { dummyAdapter } from "./dummy";
import { rechartsAdapter } from "./recharts";

const adapters: Record<string, VizAdapter> = {
  dummy: dummyAdapter,
  recharts: rechartsAdapter,
};

export function getAdapter(name: string): VizAdapter | undefined {
  return adapters[name];
}

export function getAdapterNames(): string[] {
  return Object.keys(adapters);
}

export function getAllAdapters(): VizAdapter[] {
  return Object.values(adapters);
}
