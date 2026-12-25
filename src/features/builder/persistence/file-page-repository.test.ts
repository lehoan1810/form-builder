import { mkdtemp, readdir, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { createBenchmarkPage } from "../fixtures/benchmark";
import { pageRepository as repo } from "./file-page-repository";
import { RevisionConflictError } from "./page-repository";

vi.mock("server-only", () => ({}));

let dir: string;
beforeEach(async () => {
  dir = await mkdtemp(path.join(os.tmpdir(), "builder-"));
  vi.stubEnv("BUILDER_DATA_DIR", dir);
});
afterEach(async () => {
  vi.unstubAllEnvs();
  await rm(dir, { recursive: true });
});

const data = createBenchmarkPage(10);
const empty = { ...data, content: [] };

it("lưu, đọc lại, và tách bản nháp khỏi bản xuất bản", async () => {
  expect((await repo.getDraft("demo")).revision).toBe(0);
  expect(await repo.getPublished("demo")).toBeNull();
  expect(await repo.saveDraft("demo", data, 0)).toBe(1);
  await repo.publish("demo");
  await repo.saveDraft("demo", empty, 1);
  expect((await repo.getDraft("demo")).data.content).toHaveLength(0);
  expect((await repo.getPublished("demo"))?.data).toEqual(data);
});

it("từ chối bản lưu dựa trên revision cũ", async () => {
  await repo.saveDraft("demo", data, 0);
  await expect(repo.saveDraft("demo", empty, 0)).rejects.toThrow(RevisionConflictError);
  expect((await repo.getDraft("demo")).data).toEqual(data);
});

it("ghi đồng thời: đúng một bản thắng, tệp không hỏng", async () => {
  const results = await Promise.allSettled(Array.from({ length: 20 }, () => repo.saveDraft("demo", data, 0)));
  expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
  expect((await repo.getDraft("demo")).revision).toBe(1);
  expect(await readdir(dir)).toEqual(["page-demo.draft.json"]);
});

it.each(["../x", "a/b", "a\\b", "", "A", "a.b"])("chặn pageId %j", (id) => {
  expect(() => repo.getDraft(id)).toThrow("pageId");
});
