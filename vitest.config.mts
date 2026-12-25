import { defineConfig } from "vitest/config";

// Vitest nạp cấu hình bằng cú pháp ESM nên tệp này có đuôi .mts.
export default defineConfig({
  resolve: { alias: { "@": `${import.meta.dirname}/src` } },
  test: { include: ["src/**/*.test.{ts,tsx}"] },
});
