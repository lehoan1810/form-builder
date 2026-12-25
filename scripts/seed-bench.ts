// Nạp trang benchmark vào server đang chạy: node scripts/seed-bench.ts [http://localhost:3000]
import { createBenchmarkPage } from "../src/features/builder/fixtures/benchmark.ts";

const base = process.argv[2] ?? "http://localhost:3000";
for (const nodes of [100, 300, 500, 1000]) {
  const response = await fetch(`${base}/api/pages/bench-${nodes}/draft`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ baseRevision: 0, data: createBenchmarkPage(nodes) }),
  });
  // 409: trang đã được nạp từ trước.
  if (!response.ok && response.status !== 409)
    throw new Error(`bench-${nodes}: ${response.status} ${await response.text()}`);
  console.log(`${base}/editor/bench-${nodes}`);
}
