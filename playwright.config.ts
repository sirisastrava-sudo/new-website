import { defineConfig, devices } from "@playwright/test";

const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? "http://127.0.0.1:3000";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: "list",
  globalSetup: "./e2e/global-setup.ts",
  use: {
    baseURL,
    ...devices["Desktop Chrome"],
    trace: "retain-on-failure",
  },
  webServer: {
    command: "npm run dev -- --hostname 127.0.0.1",
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    env: {
      ...process.env,
      NODE_ENV: "development",
      DATABASE_URL: process.env.TEST_DATABASE_URL ?? "",
      NEXTAUTH_URL: baseURL,
      NEXTAUTH_SECRET: process.env.NEXTAUTH_SECRET ?? "e2e-only-session-secret-change-me",
      ENABLE_TEST_AUTH: "true",
      TEST_AUTH_SECRET: process.env.TEST_AUTH_SECRET ?? "e2e-only-fixture-secret-change-me",
      TEST_ADMIN_EMAIL: process.env.TEST_ADMIN_EMAIL ?? "admin@example.invalid",
      TEST_CLIENT_EMAIL: process.env.TEST_CLIENT_EMAIL ?? "client@example.invalid",
    },
  },
});
