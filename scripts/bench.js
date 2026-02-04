#!/usr/bin/env node

import { execSync } from "node:child_process";

const args = process.argv.slice(2);

let adapters = ["dummy"];
let all = false;

for (let i = 0; i < args.length; i++) {
  const arg = args[i];
  if (arg === "--all") {
    all = true;
  } else if (arg.startsWith("--adapter=")) {
    adapters = arg.replace("--adapter=", "").split(",");
  } else if (!arg.startsWith("--")) {
    adapters = [arg];
  }
}

if (all) {
  adapters = ["dummy", "recharts"];
}

console.log(`Running benchmarks for: ${adapters.join(", ")}`);

const env = {
  ...process.env,
  BENCH_ADAPTER: adapters.join(","),
};

try {
  execSync("npx playwright test playwright/benchmark.spec.ts", {
    stdio: "inherit",
    env,
  });
} catch {
  process.exit(1);
}
