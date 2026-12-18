import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  use: {
    baseURL: "http://127.0.0.1:3000",
    trace: "on-first-retry",
  },
  webServer: {
    command: "npm run dev",
    url: "http://127.0.0.1:3000",
    reuseExistingServer: !process.env.CI,
  },
  projects: [
    {
      name: "portrait",
      use: { ...devices["iPhone 12"], viewport: { width: 390, height: 780 } },
    },
    {
      name: "landscape",
      use: { viewport: { width: 760, height: 450 } },
    },
    {
      name: "desktop",
      use: { viewport: { width: 1160, height: 760 } },
    },
  ],
});
