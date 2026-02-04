import { test, expect } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const RESULTS_DIR = path.resolve("results");

const adapters = (process.env.BENCH_ADAPTER || "dummy").split(",");

for (const adapter of adapters) {
  test(`benchmark: ${adapter}`, async ({ page }) => {
    await page.goto(`/?autorun=true&adapter=${adapter}`);

    // wait for __BENCH_DONE__ to be set
    await page.waitForFunction(() => {
      return (window as unknown as Record<string, unknown>).__BENCH_DONE__ === true;
    }, null, { timeout: 240_000 });

    const results = await page.evaluate(() => {
      return (window as unknown as Record<string, unknown>).__BENCH_RESULTS__;
    });

    expect(results).toBeTruthy();
    expect(Array.isArray(results)).toBe(true);

    // ensure output dir
    if (!fs.existsSync(RESULTS_DIR)) {
      fs.mkdirSync(RESULTS_DIR, { recursive: true });
    }

    const filename = `${adapter}-${Date.now()}.json`;
    fs.writeFileSync(
      path.join(RESULTS_DIR, filename),
      JSON.stringify(results, null, 2)
    );

    console.log(`Results saved to results/${filename}`);
  });
}
