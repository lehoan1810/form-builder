import { readFile, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { expect, type FrameLocator, type Locator, type Page } from "@playwright/test";
import type { BuilderData, StoredPage } from "../src/features/builder/types/blocks";

export type Node = { type: string; props: { id: string; items?: Node[] } & Record<string, unknown> };
export const newPageId = (name: string) => `${name}-${randomUUID().slice(0, 8)}`;

export const canvas = (page: Page): FrameLocator => page.frameLocator("iframe");
/** Block theo loại, dựa trên thuộc tính data-block-id do ứng dụng sở hữu. */
export const block = (page: Page, type: string): Locator =>
  canvas(page).locator(`[data-block-id^="${type}-"]`);
export const byId = (page: Page, id: string): Locator =>
  canvas(page).locator(`[data-block-id="${id}"]`);

export async function openEditor(page: Page, pageId: string) {
  await page.goto(`/editor/${pageId}`);
  await expect(canvas(page).locator("main")).toBeVisible();
}

export async function seed(page: Page, pageId: string, data: unknown) {
  const response = await page.request.put(`/api/pages/${pageId}/draft`, {
    data: { baseRevision: 0, data },
  });
  expect(response.ok(), await response.text()).toBe(true);
}

export async function waitSaved(page: Page) {
  await page.getByRole("button", { name: "Lưu nháp" }).click();
  await expect(page.getByTestId("save-status")).toHaveText("Đã lưu");
}

const storedFile = (pageId: string, kind: string) =>
  `${process.env.BUILDER_DATA_DIR ?? ".data-e2e"}/page-${pageId}.${kind}.json`;

async function readStored(pageId: string, kind: string): Promise<StoredPage> {
  return JSON.parse(await readFile(storedFile(pageId, kind), "utf8"));
}

/** Ghi thẳng bản nháp, dùng để giả lập tệp do phiên bản cũ tạo ra. */
export const writeStored = (pageId: string, page: unknown) =>
  writeFile(storedFile(pageId, "draft"), JSON.stringify(page));

/** Tài liệu đã serialize trên đĩa sau khi lưu. */
export async function savedDoc(page: Page, pageId: string): Promise<Node[]> {
  await waitSaved(page);
  return (await readStored(pageId, "draft")).data.content as Node[];
}

export const tree = (nodes: Node[]): string =>
  nodes.map((n) => n.type + (n.props.items ? `[${tree(n.props.items)}]` : "")).join(",");
export const flatten = (nodes: Node[]): Node[] =>
  nodes.flatMap((n) => [n, ...flatten(n.props.items ?? [])]);

export async function box(locator: Locator) {
  const result = await locator.boundingBox();
  if (!result) throw new Error("Phần tử không hiển thị");
  return result;
}

/** Điểm theo tỷ lệ trong phần tử, tính bằng toạ độ trang chính (đã gồm vị trí iframe và zoom). */
export async function pointIn(locator: Locator, x = 0.5, y = 0.5) {
  const b = await box(locator);
  return { x: b.x + b.width * x, y: b.y + b.height * y };
}

type Point = { x: number; y: number };
/** Kéo bằng sự kiện chuột thật, đi qua các bước trung gian. */
export async function drag(page: Page, from: Point, to: Point, beforeDrop?: () => Promise<unknown>) {
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(from.x + 8, from.y + 8, { steps: 4 });
  await page.mouse.move(to.x, to.y, { steps: 25 });
  // Puck tính va chạm có debounce, cần con trỏ dừng lại như người dùng thật trước khi thả.
  await page.waitForTimeout(250);
  await page.mouse.move(to.x + 1, to.y, { steps: 2 });
  await page.waitForTimeout(150);
  await beforeDrop?.();
  await page.mouse.up();
  await page.waitForTimeout(400);
}

/**
 * Bản xem trước đẩy mục tiêu đi chỗ khác: rê theo `aim` và chỉ thả khi bản xem trước đã nằm trong `slot`,
 * như người dùng nhìn canvas trước khi thả.
 */
export async function dragInto(page: Page, sourceId: string, slot: Locator, aim: () => Promise<Point>) {
  const preview = slot.locator(`[data-block-id="${sourceId}"]`);
  await drag(page, await pointIn(byId(page, sourceId), 0.1), await aim(), async () => {
    for (let i = 0; i < 10 && (i === 0 || !(await preview.count())); i++) {
      const target = await aim();
      await page.mouse.move(target.x, target.y, { steps: 5 });
      await page.waitForTimeout(300);
    }
  });
}

export async function dragFromLibrary(page: Page, label: string, target: Point) {
  const item = page.getByText(label, { exact: true }).first();
  await item.scrollIntoViewIfNeeded();
  await drag(page, await pointIn(item), target);
}

/** Column kéo bằng drag handle: nội dung bên trong che gần hết bề mặt của nó. */
export async function dragColumn(page: Page, child: Locator, target: Point, beforeDrop?: () => Promise<unknown>) {
  await child.click();
  await canvas(page).getByRole("button", { name: "Chọn thành phần cha" }).click();
  const handle = canvas(page).getByRole("button", { name: "Kéo để sắp xếp" });
  await drag(page, await pointIn(handle), target, beforeDrop);
}

/** Lệnh Đổi chỗ trên thanh công cụ: chọn A, bấm nút, chọn B. */
export async function swap(page: Page, a: Locator, b: Locator) {
  await a.click();
  await page.getByRole("button", { name: "Đổi chỗ với…" }).click();
  await b.click();
  await expect(page.getByTestId("notice")).toContainText("Đã đổi chỗ");
  // Puck ghi lịch sử sau 250ms; hoàn tác sớm hơn sẽ lùi nhầm bước trước đó.
  await page.waitForTimeout(400);
}

export async function insertHero(page: Page) {
  await dragFromLibrary(page, "Hero Banner", await pointIn(canvas(page).locator("main"), 0.5, 0.1));
  await expect(block(page, "Hero").first()).toBeVisible();
}

export type { BuilderData };
