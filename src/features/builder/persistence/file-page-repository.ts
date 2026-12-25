import "server-only";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { parseStoredPage } from "../schemas/document";
import { SCHEMA_VERSION, type StoredPage } from "../types/blocks";
import {
  isValidPageId,
  RevisionConflictError,
  type PageRepository,
} from "./page-repository";

// shortcut: tệp JSON + khóa trong một tiến trình, chỉ cho phát triển cục bộ; thay bằng DB khi có backend.
const dataDir = () =>
  path.resolve(/* turbopackIgnore: true */ process.env.BUILDER_DATA_DIR ?? ".data/pages");

// Đặt trên globalThis vì Next có thể nạp module này nhiều lần trong cùng một tiến trình.
const shared = globalThis as typeof globalThis & {
  builderPageLocks?: Map<string, Promise<unknown>>;
};
const locks = (shared.builderPageLocks ??= new Map());

/** Tuần tự hóa mọi thao tác trên cùng một trang. */
function withLock<T>(pageId: string, task: () => Promise<T>): Promise<T> {
  if (!isValidPageId(pageId)) throw new Error("pageId không hợp lệ");
  const run = (locks.get(pageId) ?? Promise.resolve()).then(task, task);
  locks.set(pageId, run);
  return run;
}

const fileFor = (pageId: string, kind: "draft" | "published") =>
  path.join(dataDir(), `page-${pageId}.${kind}.json`);

async function read(file: string): Promise<StoredPage | null> {
  let text: string;
  try {
    text = await readFile(file, "utf8");
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") return null;
    throw error;
  }
  return parseStoredPage(JSON.parse(text));
}

/** Ghi tệp tạm rồi rename để không bao giờ để lại tệp ghi dở. */
async function write(file: string, page: StoredPage) {
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(`${file}.tmp`, JSON.stringify(page, null, 2), "utf8");
  await rename(`${file}.tmp`, file);
}

const emptyPage = (): StoredPage => ({
  schemaVersion: SCHEMA_VERSION,
  revision: 0,
  data: {
    root: { props: { title: "Trang mới", description: "", backgroundColor: "#ffffff" } },
    content: [],
  },
});

const readDraft = async (pageId: string) =>
  (await read(fileFor(pageId, "draft"))) ?? emptyPage();

export const pageRepository: PageRepository = {
  getDraft: (pageId) => withLock(pageId, () => readDraft(pageId)),

  getPublished: (pageId) => withLock(pageId, () => read(fileFor(pageId, "published"))),

  saveDraft: (pageId, data, baseRevision) =>
    withLock(pageId, async () => {
      const { revision } = await readDraft(pageId);
      if (revision !== baseRevision) throw new RevisionConflictError();
      await write(fileFor(pageId, "draft"), {
        schemaVersion: SCHEMA_VERSION,
        revision: revision + 1,
        data,
      });
      return revision + 1;
    }),

  publish: (pageId) =>
    withLock(pageId, async () =>
      write(fileFor(pageId, "published"), await readDraft(pageId)),
    ),
};
