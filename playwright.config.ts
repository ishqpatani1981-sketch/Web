import { defineConfig, devices } from "@playwright/test";
import { HOOK_PORT, HOOK_SECRET } from "./e2e/webhook-receiver";

/**
 * End-to-end tests: `npm run test:e2e`.
 *
 * Most tests run against a production build (`next build` then `next start`). The
 * enquiry delivery tests need the forms to send somewhere, so they run against the
 * development server with a local webhook receiver (plain-http localhost webhooks are
 * only accepted in development). Both servers are started for you, and reused if they
 * are already running locally.
 */
const PORT = 3100;
const DEV_PORT = 3200;

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  timeout: 60_000,
  expect: { timeout: 10_000 },
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "off",
  },
  projects: [
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } },
      testIgnore: /delivery\.spec\.ts/,
    },
    {
      name: "mobile",
      use: { ...devices["Pixel 7"] },
      testMatch: /(accessibility|navigation)\.spec\.ts/,
    },
    {
      name: "delivery",
      use: { ...devices["Desktop Chrome"], baseURL: `http://localhost:${DEV_PORT}` },
      testMatch: /delivery\.spec\.ts/,
    },
  ],
  webServer: [
    {
      command: `npm run build && npm run start -- -p ${PORT}`,
      url: `http://localhost:${PORT}`,
      reuseExistingServer: !process.env.CI,
      timeout: 600_000,
    },
    {
      // Started after the build above finishes; development output lives in .next/dev.
      command: `npx next dev -p ${DEV_PORT}`,
      url: `http://localhost:${DEV_PORT}`,
      reuseExistingServer: !process.env.CI,
      timeout: 180_000,
      env: {
        ENQUIRY_WEBHOOK_URL: `http://127.0.0.1:${HOOK_PORT}/hook`,
        ENQUIRY_WEBHOOK_SECRET: HOOK_SECRET,
      },
    },
  ],
});
