import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  workers: 4,
  timeout: 60_000,
  reporter: [["list"]],
  use: {
    ...devices["Desktop Chrome"],
    baseURL: `http://localhost:${PORT}`,
    viewport: { width: 1920, height: 1080 },
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
  projects: [
    { name: "e2e", testIgnore: /performance/ },
    // Đo hiệu năng chạy riêng, sau các test khác, để không bị nhiễu do tranh CPU.
    { name: "performance", testMatch: /performance/, workers: 1, dependencies: ["e2e"] },
  ],
  // Chạy trên bản production: cần `pnpm build` trước.
  webServer: {
    command: `node node_modules/next/dist/bin/next start -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    env: { BUILDER_DATA_DIR: ".data-e2e" },
    reuseExistingServer: true,
  },
});
