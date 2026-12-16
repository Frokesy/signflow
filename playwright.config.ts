import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:4173";

export default defineConfig({
  testDir: "./tests",
  use: {
    baseURL,
    browserName: "chromium",
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
    trace: "retain-on-failure",
  },
  webServer: {
    reuseExistingServer: true,
    command: "npm run build && npm start -- --hostname 127.0.0.1 --port 4173",
    url: baseURL,
    timeout: 180_000,
  },
});
