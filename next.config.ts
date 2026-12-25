import type { NextConfig } from "next";

// cacheComponents (mặc định của create-next-app) được tắt có chủ đích: preview đọc snapshot
// tại thời điểm request nên toàn bộ HTML nằm ngay trong response, không qua streaming placeholder.
const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;
