import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./playwright",
  timeout: 300_000,
  use: {
    baseURL: "http://localhost:3000",
    headless: true,
    launchOptions: {
      args: ["--js-flags=--expose-gc", "--enable-precise-memory-info"],
    },
  },
  webServer: {
    command: "npm run dev",
    port: 3000,
    reuseExistingServer: true,
  },
});
