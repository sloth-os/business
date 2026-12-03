import { existsSync } from "node:fs";
import { defineConfig } from "@playwright/test";

const chromiumPath =
  process.env.PLAYWRIGHT_CHROMIUM_PATH ||
  (existsSync("/usr/bin/chromium") ? "/usr/bin/chromium" : undefined);

export default defineConfig({
  testDir: "./tests",
  testMatch: "**/pwa.spec.js",
  timeout: 60000,
  expect: { timeout: 15000 },
  fullyParallel: true,
  workers: 2,
  reporter: "list",
  outputDir: "test-results/pwa",
  use: {
    baseURL: "http://127.0.0.1:4173/foundry-test/",
    viewport: { width: 1440, height: 1000 },
    headless: true,
    launchOptions: { executablePath: chromiumPath, args: ["--no-sandbox"] },
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
    serviceWorkers: "allow",
  },
  webServer: {
    command:
      "npm run build -- --outDir .pwa-test-dist && npm exec -- vite preview --host 127.0.0.1 --port 4173 --strictPort --outDir .pwa-test-dist",
    url: "http://127.0.0.1:4173/foundry-test/",
    env: { VITE_BASE_PATH: "/foundry-test/" },
    reuseExistingServer: false,
    timeout: 120000,
  },
});
