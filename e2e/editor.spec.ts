import { readFile } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";
import {
  block, box, byId, canvas, drag, dragFromLibrary, dragInto, flatten, insertHero, newPageId,
  openEditor, pointIn, savedDoc, seed, tree, type Node,
} from "./helpers";

const ROOT = { props: { title: "Test", description: "", backgroundColor: "#ffffff" } };
const heading = (id: string, text = id): Node => ({ type: "Heading", props: { id: `Heading-${id}`, text } });
const stack = (id: string, items: Node[], extra = {}): Node => ({
  type: "Stack",
  props: { id: `Stack-${id}`, items, direction: "vertical", gap: 16, alignItems: "stretch", justifyContent: "start", ...extra },
});

let pageId: string;
let problems: string[];
test.beforeEach(async ({ page }) => {
  pageId = newPageId("edit");
  problems = [];
  page.on("pageerror", (error) => problems.push(error.message));
  page.on("console", (m) => (m.type() === "error" || /hydrat|unique "key"/i.test(m.text())) && problems.push(m.text()));
  page.on("response", (r) => r.status() >= 400 && problems.push(`${r.status()} ${r.url()}`));
});

const addHeading = async (page: Page) => {
  await dragFromLibrary(page, "Tiêu đề", await pointIn(canvas(page).locator("main"), 0.5, 0.05));
  await expect(block(page, "Heading")).toBeVisible();
};

test("POC-01..04 mở editor, kéo Heading, sửa nội dung và màu", async ({ page }) => {
  await openEditor(page, pageId);
  await addHeading(page);
  await page.getByRole("textbox", { name: "Nội dung" }).fill("Xin chào");
  await expect(block(page, "Heading")).toHaveText("Xin chào");
  await page.getByRole("tab", { name: "Giao diện" }).click();
  const hex = page.getByRole("textbox", { name: "Màu chữ (HEX)" });
  await hex.fill("#dc26");
  await expect(hex).toHaveAttribute("aria-invalid", "true");
  await expect(block(page, "Heading")).toHaveCSS("color", "rgb(15, 23, 42)");
  await hex.fill("#dc2626");
  await expect(block(page, "Heading")).toHaveCSS("color", "rgb(220, 38, 38)");
  await page.getByRole("button", { name: "Căn giữa" }).click();
  await expect(block(page, "Heading")).toHaveCSS("text-align", "center");
  expect(problems).toEqual([]);
});

test("Tailwind, CSS variables và font có trong iframe; typography theo breakpoint", async ({ page }) => {
  await openEditor(page, pageId);
  await insertHero(page);
  const h = block(page, "Heading");
  await expect(h).toHaveCSS("font-size", "52px");
  expect(await h.evaluate((el) => getComputedStyle(el).fontFamily)).toContain("Be Vietnam Pro");
  await page.getByRole("button", { name: "Chuyển sang khung nhìn Máy tính bảng" }).click();
  await expect(h).toHaveCSS("font-size", "36px");
  await page.getByRole("button", { name: "Chuyển sang khung nhìn Điện thoại" }).click();
  await expect(h).toHaveCSS("font-size", "32px");
});

test("POC-20/21 bản xuất bản không có UI editor và không đổi khi sửa nháp", async ({ page, context }) => {
  await openEditor(page, pageId);
  await insertHero(page);
  // Xuất bản ngay khi còn thay đổi chưa lưu.
  await page.getByRole("button", { name: "Xuất bản" }).click();
  await expect(page.getByTestId("notice")).toContainText("Đã xuất bản");
  const url = `/preview/${pageId}?mode=published`;
  const before = await (await page.request.get(url)).text();
  expect(before).toContain("Giải pháp AI bán hàng tự động");

  await block(page, "Heading").click();
  await page.getByRole("tab", { name: "Nội dung" }).click();
  await page.getByRole("textbox", { name: "Nội dung" }).fill("Chỉ ở bản nháp");
  const opened = context.waitForEvent("page");
  await page.getByRole("button", { name: "Xem trước" }).click();
  const draft = await opened;
  await expect(draft.locator("h1")).toHaveText("Chỉ ở bản nháp");

  const scripts: string[] = [];
  draft.on("request", (r) => r.resourceType() === "script" && scripts.push(r.url()));
  await draft.goto(url);
  await expect(draft.locator("h1")).toHaveText("Giải pháp AI bán hàng tự động");
  await expect(draft.locator("[data-puck-component], [data-puck-dropzone], iframe, header")).toHaveCount(0);
  await expect(draft.getByRole("link", { name: "Dùng thử miễn phí" })).toHaveAttribute("href", "#");
  let bytes = 0;
  for (const script of scripts) {
    const body = await (await page.request.get(script)).text();
    bytes += body.length;
    expect(body).not.toContain("data-puck-dropzone");
    // zod chỉ dùng ở server và editor; lọt vào đây làm trang nặng thêm khoảng 110 KB.
    expect(body).not.toContain("invalid_union");
  }
  console.log(`JS trang public: ${scripts.length} tệp, ${Math.round(bytes / 1024)} KB chưa nén`);
  expect(problems).toEqual([]);
});

test("POC-17 trang public trên điện thoại: một cột, không cuộn ngang", async ({ page }) => {
  await openEditor(page, pageId);
  await insertHero(page);
  await savedDoc(page, pageId);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`/preview/${pageId}`);
  const text = await box(page.locator('[data-block-id^="Column-"]').first());
  const image = await box(page.locator('[data-block-id^="Image-"]'));
  expect(image.y).toBeGreaterThan(text.y + text.height);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await page.screenshot({ path: "docs/screenshots/public-mobile.png" });
  expect(problems).toEqual([]);
});

test("POC-22/23 xuất, nhập JSON; JSON sai không làm mất dữ liệu", async ({ page }) => {
  await openEditor(page, pageId);
  await insertHero(page);
  const original = await savedDoc(page, pageId);
  const downloading = page.waitForEvent("download");
  await page.getByRole("button", { name: "Xuất JSON" }).click();
  const exported = await readFile(await (await downloading).path(), "utf8");
  expect(JSON.parse(exported)).toMatchObject({ schemaVersion: 2, data: { content: original } });

  const input = page.getByTestId("import-input");
  const upload = (text: string) =>
    input.setInputFiles({ name: "a.json", mimeType: "application/json", buffer: Buffer.from(text) });
  for (const [text, message] of [
    ["{", "không phải JSON"],
    ["{}", "không đúng định dạng"],
    [exported.replaceAll('"Heading"', '"Marquee"'), "không xác định"],
  ]) {
    await upload(text);
    await expect(page.getByTestId("notice")).toContainText(message);
    expect(await savedDoc(page, pageId)).toEqual(original);
  }

  await block(page, "Button").click();
  await page.keyboard.press("Delete");
  await expect(block(page, "Button")).toHaveCount(0);
  // Puck gộp các thao tác cách nhau dưới 250ms thành một bước lịch sử.
  await page.waitForTimeout(400);
  await upload(exported);
  await expect(block(page, "Button")).toBeVisible();
  expect(await savedDoc(page, pageId)).toEqual(original);
  await page.waitForTimeout(400);
  await page.getByRole("button", { name: "Hoàn tác" }).click();
  await expect(block(page, "Button")).toHaveCount(0);
});

test("POC-24 thả vào khung rỗng", async ({ page }) => {
  await openEditor(page, pageId);
  await dragFromLibrary(page, "Khu vực", await pointIn(canvas(page).locator("main"), 0.5, 0.05));
  await dragFromLibrary(page, "Văn bản", await pointIn(block(page, "Section")));
  expect(tree(await savedDoc(page, pageId))).toBe("Section[Text]");
});

test("Hàng, Cột, Đường kẻ, Khoảng trống: kéo vào, lồng, và hiển thị ở trang public", async ({ page }) => {
  await openEditor(page, pageId);
  await dragFromLibrary(page, "Khung chứa", await pointIn(canvas(page).locator("main"), 0.5, 0.05));
  await dragFromLibrary(page, "Hàng", await pointIn(block(page, "Container")));
  await dragFromLibrary(page, "Hình ảnh", await pointIn(block(page, "Column").first()));
  await dragFromLibrary(page, "Đường kẻ", await pointIn(block(page, "Column").last()));
  expect(tree(await savedDoc(page, pageId))).toBe("Container[Row[Column[Image],Column[Divider]]]");
  const container = await box(block(page, "Container"));
  await dragFromLibrary(page, "Khoảng trống", { x: container.x + 300, y: container.y + container.height + 40 });
  expect(tree(await savedDoc(page, pageId))).toBe("Container[Row[Column[Image],Column[Divider]]],Spacer");
  await page.goto(`/preview/${pageId}`);
  await expect(page.locator('[data-block-id^="Spacer-"]')).toHaveCSS("height", "40px");
  await expect(page.locator("hr")).toHaveCSS("height", "1px");
  const [left, right] = [await box(page.locator('[data-block-id^="Image-"]')), await box(page.locator("hr"))];
  expect(left.x + left.width).toBeLessThan(right.x);
  expect(problems).toEqual([]);
});

test("POC-25 lồng 5 và 10 cấp; không thể thả cha vào con", async ({ page }) => {
  const nest = (prefix: string, depth: number) => {
    // Slot thấp hơn ~20px khó nhận thả vì Puck chừa 6px mỗi mép, nên dùng cỡ chữ thực tế.
    let node = heading(`${prefix}leaf`);
    node.props.fontSize = { desktop: 40 };
    for (let i = depth; i > 0; i--) node = stack(`${prefix}${i}`, [node]);
    return node;
  };
  await seed(page, pageId, { root: ROOT, content: [nest("a", 5), nest("b", 10), heading("x", "Di chuyển")] });
  await openEditor(page, pageId);
  const before = await savedDoc(page, pageId);
  const dropOnLeaf = (id: string, slotId: string) =>
    dragInto(page, "Heading-x", byId(page, slotId), () => pointIn(byId(page, id), 0.1, 0.6));
  await dropOnLeaf("Heading-aleaf", "Stack-a5");
  const at5 = await savedDoc(page, pageId);
  console.log("DEEP5", tree(at5));
  expect(flatten(at5).find((n) => n.props.id === "Stack-a5")?.props.items?.map((n) => n.props.id)).toContain("Heading-x");
  await dropOnLeaf("Heading-bleaf", "Stack-b10");
  const at10 = await savedDoc(page, pageId);
  console.log("DEEP10", tree(at10));
  expect(flatten(at10).find((n) => n.props.id === "Stack-b10")?.props.items?.map((n) => n.props.id)).toContain("Heading-x");
  // Kéo Stack-a1 (qua drag handle) vào chính hậu duệ của nó.
  await byId(page, "Heading-aleaf").click();
  for (let i = 0; i < 5; i++) await canvas(page).getByRole("button", { name: "Chọn thành phần cha" }).click();
  await drag(page, await pointIn(canvas(page).getByRole("button", { name: "Kéo để sắp xếp" })), await pointIn(byId(page, "Heading-aleaf")));
  const after = await savedDoc(page, pageId);
  expect(flatten(after).map((n) => n.props.id).sort()).toEqual(flatten(before).map((n) => n.props.id).sort());
  // Cây con còn nguyên dù rơi vào nhánh nào; một chu trình sẽ làm mất node.
  const moved = flatten(after).find((n) => n.props.id === "Stack-a1");
  console.log("PARENT", tree(after));
  expect(tree(moved ? [moved] : [])).toBe("Stack[Stack[Stack[Stack[Stack[Heading]]]]]");
});

test("POC-28 slot ba phần tử: ghi nhận ngữ nghĩa chèn hay hoán đổi", async ({ page }) => {
  await seed(page, pageId, { root: ROOT, content: [stack("row", [heading("A"), heading("B"), heading("C")])] });
  await openEditor(page, pageId);
  await drag(page, await pointIn(byId(page, "Heading-C"), 0.1), await pointIn(byId(page, "Heading-A"), 0.1, 0.4));
  const order = flatten(await savedDoc(page, pageId)).slice(1).map((n) => n.props.text).join("");
  console.log("THREE", order);
  // Chèn cho CAB, còn hoán đổi hai node sẽ cho CBA.
  expect(order).toBe("CAB");
});

test("phím tắt: Ctrl+Z trong ô nhập là hoàn tác văn bản, Backspace không xóa block, Ctrl+S lưu", async ({ page }) => {
  await openEditor(page, pageId);
  await addHeading(page);
  await page.waitForTimeout(400);
  const field = page.getByRole("textbox", { name: "Nội dung" });
  await field.click();
  await page.keyboard.press("End");
  await page.keyboard.type("!!");
  await expect(field).toHaveValue("Tiêu đề mới!!");
  // Undo gốc của trình duyệt lùi từng ký tự; block vừa chèn không bị hoàn tác theo.
  await page.keyboard.press("Control+z");
  await page.keyboard.press("Control+z");
  await expect(field).toHaveValue("Tiêu đề mới");
  await page.keyboard.press("Backspace");
  await expect(block(page, "Heading")).toHaveText("Tiêu đề mớ");
  await page.keyboard.press("Control+s");
  await expect(page.getByTestId("save-status")).toHaveText("Đã lưu", { timeout: 1000 });
});

test("autosave tự chạy; lưu lỗi được báo và có thể thử lại; xung đột không ghi đè", async ({ page }) => {
  await openEditor(page, pageId);
  await page.route("**/draft", (route) => route.abort());
  await addHeading(page);
  await expect(page.getByTestId("save-status")).toHaveText("Lưu thất bại", { timeout: 5000 });
  await page.unroute("**/draft");
  await page.getByRole("button", { name: "Lưu nháp" }).click();
  await expect(page.getByTestId("save-status")).toHaveText("Đã lưu");

  const other = await page.request.put(`/api/pages/${pageId}/draft`, {
    data: { baseRevision: 1, data: { root: ROOT, content: [] } },
  });
  expect(other.ok()).toBe(true);
  await page.getByRole("textbox", { name: "Nội dung" }).fill("Bản cũ");
  await expect(page.getByTestId("save-status")).toHaveText("Lưu thất bại", { timeout: 5000 });
  await page.getByRole("button", { name: "Lưu nháp" }).click();
  await expect(page.getByTestId("notice")).toContainText("cửa sổ khác");
});

test("ảnh lỗi hiện fallback ở editor và trang public; tìm thành phần không dấu", async ({ page }) => {
  await seed(page, pageId, {
    root: ROOT,
    content: [{ type: "Image", props: { id: "Image-x", src: "/khong-ton-tai.png", alt: "Ảnh hỏng", width: 50 } },
      { type: "Button", props: { id: "Button-x", label: "Xấu", url: "javascript:alert(1)" } }],
  });
  await openEditor(page, pageId);
  await expect(canvas(page).getByRole("img", { name: "Ảnh hỏng" })).toContainText("Không tải được ảnh");
  await page.getByLabel("Tìm thành phần").fill("tieu de");
  await dragFromLibrary(page, "Tiêu đề", await pointIn(byId(page, "Button-x"), 0.5, 0.9));
  await expect(block(page, "Heading")).toBeVisible();
  await page.goto(`/preview/${pageId}`);
  await expect(page.getByRole("img", { name: "Ảnh hỏng" })).toContainText("Không tải được ảnh");
  await expect(page.getByText("Xấu")).not.toHaveAttribute("href");
});

test("API từ chối pageId và tài liệu không hợp lệ", async ({ request }) => {
  const put = (id: string, data: unknown) => request.put(`/api/pages/${id}/draft`, { data });
  expect((await put("..%2F..%2Fx", { baseRevision: 0, data: {} })).status()).toBe(400);
  expect((await put("ok", { baseRevision: 0, data: { root: {}, content: [{ type: "X", props: { id: "1" } }] } })).status()).toBe(422);
  expect((await put("ok", "khong phai json")).status()).toBe(400);
  expect((await request.get("/preview/chua-xuat-ban?mode=published")).status()).toBe(404);
});
