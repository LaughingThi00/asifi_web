import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 60_000,
  fullyParallel: false,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  workers: 1,
  expect: { timeout: 15_000 },
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: "http://127.0.0.1:3000",
    trace: "on-first-retry",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile-chromium", use: { ...devices["Pixel 7"] } },
  ],
  webServer: [
    {
      command: "node tests/e2e/mock-server.mjs",
      url: "http://127.0.0.1:4000/health",
      reuseExistingServer: false,
    },
    {
      command: "yarn test:e2e:server",
      url: "http://127.0.0.1:3000",
      timeout: 180_000,
      reuseExistingServer: false,
      env: {
        NEXT_PUBLIC_APP_ENV: "test",
        NEXT_PUBLIC_APP_URL: "http://127.0.0.1:3000",
        NEXT_PUBLIC_API_URL: "http://127.0.0.1:4000/api/v1",
        NEXT_PUBLIC_TURNSTILE_ENABLED: "false",
      },
    },
  ],
});
