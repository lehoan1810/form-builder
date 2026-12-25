import { expect, test, type Page } from "@playwright/test";
import { block, box, byId, canvas, dragFromLibrary, newPageId, openEditor, pointIn, savedDoc, seed, writeStored, type Node } from "./helpers";

const SHIRT = "ao-thun-co-tron";
const node = (type: string, id: string, props = {}): Node => ({ type, props: { id: `${type}-${id}`, ...props } });
const button = (id: string, label: string, action: object) => node("Button", id, { label, action, backgroundColor: "#4f46e5", textColor: "#ffffff" });
const section = (id: string, productId: string) => node("ProductSection", id, {
  productId, paddingY: 24, paddingX: 24,
  items: [node("ProductPrice", id), node("VariantSelector", id), node("QuantitySelector", id),
    button(`${id}-add`, "Thêm vào giỏ", { type: "ADD_TO_CART" }), button(`${id}-buy`, "Mua ngay", { type: "BUY_NOW" })],
});
const doc = (...content: Node[]) => ({ root: { props: { title: "Giỏ hàng" } }, content });

let pageId: string;
let problems: string[];
let orders: string[];
test.beforeEach(async ({ page }) => {
  pageId = newPageId("cart");
  problems = [];
  orders = [];
  page.on("pageerror", (error) => problems.push(error.message));
  page.on("console", (m) => (m.type() === "error" || /hydrat|unique "key"/i.test(m.text())) && problems.push(m.text()));
  page.on("request", (r) => r.method() !== "GET" && !/\/(draft|publish|batch)$/.test(new URL(r.url()).pathname) && orders.push(r.url()));
});

const icon = (page: Page, count: number) => page.getByRole("button", { name: `Giỏ hàng, ${count} sản phẩm` });
const drawer = (page: Page) => page.getByRole("dialog", { name: "Giỏ hàng" });

test("AC11/12/13 thêm vào giỏ, badge, giỏ hàng, sửa, xóa, tải lại trang", async ({ page }) => {
  await seed(page, pageId, doc(node("CartIcon", "i", { color: "#0f172a" }), section("a", SHIRT), section("b", SHIRT)));
  const scripts: string[] = [];
  page.on("request", (r) => r.resourceType() === "script" && scripts.push(r.url()));
  await page.goto(`/preview/${pageId}`);
  await page.waitForLoadState("networkidle");
  const initial = scripts.length;
  const a = page.locator('[data-block-id="ProductSection-a"]');
  const b = page.locator('[data-block-id="ProductSection-b"]');
  await a.getByText("Trắng", { exact: true }).click();
  await a.getByText("XL", { exact: true }).click();
  await a.getByRole("button", { name: "Tăng số lượng" }).click();
  await a.getByRole("button", { name: "Thêm vào giỏ" }).click();
  await expect(page.getByText("Đã thêm vào giỏ hàng.")).toBeVisible();
  await expect(icon(page, 2)).toBeVisible();
  await b.getByRole("button", { name: "Thêm vào giỏ" }).click();
  await b.getByRole("button", { name: "Thêm vào giỏ" }).click();
  await expect(icon(page, 4)).toBeVisible();
  // Tồn kho của Trắng XL là 3.
  await a.getByRole("button", { name: "Thêm vào giỏ" }).click();
  await expect(page.getByText("tối đa 3")).toBeVisible();
  await expect(icon(page, 5)).toBeVisible();
  expect(scripts.length).toBe(initial);

  await icon(page, 5).click();
  const rows = drawer(page).getByRole("listitem");
  await expect(rows).toHaveCount(2);
  expect(scripts.length).toBeGreaterThan(initial);
  await expect(rows.first()).toContainText("Trắng, XL");
  await expect(rows.first()).toContainText("657.000");
  await expect(rows.last()).toContainText("Đen, S");
  await expect(page.getByTestId("cart-subtotal")).toContainText("1.055.000");
  await expect(rows.first().getByRole("button", { name: "Tăng số lượng" })).toBeDisabled();
  await page.screenshot({ path: "docs/screenshots/cart-drawer.png" });
  await rows.first().getByRole("button", { name: "Giảm số lượng" }).click();
  await expect(page.getByTestId("cart-subtotal")).toContainText("836.000");

  await page.reload();
  await expect(icon(page, 4)).toBeVisible();
  await icon(page, 4).click();
  await rows.last().getByRole("button", { name: /^Xóa/ }).click();
  await expect(rows).toHaveCount(1);
  await page.keyboard.press("Escape");
  await expect(drawer(page)).toHaveCount(0);
  await expect(icon(page, 2)).toBeFocused();
  await icon(page, 2).click();
  await drawer(page).getByRole("button", { name: "Xóa tất cả" }).click();
  await expect(drawer(page)).toContainText("Giỏ hàng đang trống");
  await drawer(page).getByRole("button", { name: "Đóng giỏ hàng" }).click();
  await expect(icon(page, 0)).toBeVisible();
  expect(orders).toEqual([]);
  expect(problems).toEqual([]);
});

test("Mua ngay mở giỏ; nút gắn sản phẩm riêng; hết hàng, chưa có sản phẩm thì nút bị khóa", async ({ page }) => {
  await seed(page, pageId, doc(
    section("a", "tui-da-cam-tay"), section("out", "ao-thun-phien-ban-gioi-han"),
    button("own", "Mua mũ be", { type: "BUY_NOW", productId: "mu-luoi-trai", variantId: "mu-luoi-trai-2" }),
    button("none", "Không sản phẩm", { type: "ADD_TO_CART" }),
    button("old", "Hàng cũ", { type: "ADD_TO_CART", productId: "vay-suong-cu", variantId: "vay-suong-cu-1" }),
    button("cart", "Xem giỏ", { type: "OPEN_CART" }),
  ));
  await page.goto(`/preview/${pageId}`);
  await expect(page.getByRole("button", { name: "Không sản phẩm" })).toBeDisabled();
  await expect(page.getByRole("button", { name: "Hàng cũ" })).toBeDisabled();
  const out = page.locator('[data-block-id="ProductSection-out"]').getByRole("button", { name: "Hết hàng" });
  await expect(out).toHaveCount(2);
  await expect(out.first()).toBeDisabled();
  await page.getByRole("button", { name: "Xem giỏ" }).click();
  await expect(drawer(page)).toContainText("Giỏ hàng đang trống");
  await page.keyboard.press("Escape");
  await page.locator('[data-block-id="ProductSection-a"]').getByRole("button", { name: "Mua ngay" }).click();
  await expect(drawer(page)).toContainText("Túi da cầm tay");
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Mua mũ be" }).click();
  await expect(drawer(page).getByRole("listitem").last()).toContainText("Be");
  await expect(page.getByTestId("cart-subtotal")).toContainText("1.440.000");
  expect(problems).toEqual([]);
});

test("giỏ xem trước tách khỏi trang đã xuất bản; hai tab cùng giỏ được đồng bộ", async ({ page, context }) => {
  await seed(page, pageId, doc(node("CartIcon", "i", { color: "#0f172a" }), section("a", SHIRT)));
  expect((await page.request.post(`/api/pages/${pageId}/publish`)).ok()).toBe(true);
  await page.goto(`/preview/${pageId}?mode=draft`);
  const other = await context.newPage();
  await other.goto(`/preview/${pageId}?mode=draft`);
  await page.getByRole("button", { name: "Thêm vào giỏ" }).click();
  await expect(icon(page, 1)).toBeVisible();
  await expect(icon(other, 1)).toBeVisible();
  await other.goto(`/preview/${pageId}?mode=published`);
  await expect(other.getByRole("button", { name: "Thêm vào giỏ" })).toBeEnabled();
  await expect(icon(other, 0)).toBeVisible();
});

test("giỏ có hàng đã ngừng bán, vượt tồn kho; lỗi API thử lại được", async ({ page }) => {
  await seed(page, pageId, doc(button("cart", "Xem giỏ", { type: "OPEN_CART" })));
  await page.addInitScript(() => localStorage.setItem("cart:demo:preview", JSON.stringify({ version: 0, state: { items: [
    { productId: "vay-suong-cu", variantId: "vay-suong-cu-1", quantity: 1 },
    { productId: "khong-co", variantId: "khong-co-1", quantity: 1 },
    { productId: "tui-da-cam-tay", variantId: "tui-da-cam-tay-1", quantity: 9 },
    { productId: "ao-thun-co-tron", variantId: "ao-thun-co-tron-6", quantity: 1 },
  ] } })));
  await page.route("**/api/products/batch", (route) => route.continue({ url: `${route.request().url()}?mock=500` }));
  await page.goto(`/preview/${pageId}`);
  await page.getByRole("button", { name: "Xem giỏ" }).click();
  const retry = drawer(page).getByRole("button", { name: "Thử lại" });
  await expect(retry).toBeVisible({ timeout: 8000 });
  await page.unroute("**/api/products/batch");
  await retry.click();
  const rows = drawer(page).getByRole("listitem");
  await expect(rows.nth(0)).toContainText("Không còn được bán");
  await expect(rows.nth(1)).toContainText("không còn tồn tại");
  await expect(rows.nth(2)).toContainText("vượt quá hàng còn lại");
  await expect(rows.nth(3)).toContainText("Hết hàng");
  await rows.nth(2).getByRole("button", { name: "Giảm số lượng" }).click();
  await expect(rows.nth(2).locator("output")).toHaveText("7");
  await expect(page.getByTestId("cart-subtotal")).toContainText("9.030.000");
});

test("editor: cấu hình từng loại hành động, hoàn tác; bấm nút trong canvas không chạm tới giỏ (AC18)", async ({ page }) => {
  await openEditor(page, pageId);
  await dragFromLibrary(page, "Hero Banner", await pointIn(canvas(page).locator("main"), 0.5, 0.1));
  await block(page, "Button").click();
  await page.getByRole("tab", { name: "Nội dung" }).click();
  const type = page.getByRole("combobox", { name: "Hành động khi bấm" });
  const action = async () => (await savedDoc(page, pageId)).flatMap(function walk(n): Node[] { return [n, ...(n.props.items ?? []).flatMap(walk)]; }).find((n) => n.type === "Button")!.props.action;

  await page.getByRole("textbox", { name: "Liên kết" }).fill("javascript:alert(1)");
  await expect(page.getByRole("textbox", { name: "Liên kết" })).toHaveAttribute("aria-invalid", "true");
  await type.selectOption({ label: "Cuộn tới khu vực" });
  await page.getByRole("combobox", { name: "Khu vực đích" }).selectOption({ index: 1 });
  expect(await action()).toEqual({ type: "SCROLL_TO_SECTION", targetId: (await savedDoc(page, pageId))[0].props.id });

  await type.selectOption({ label: "Thêm vào giỏ hàng" });
  await expect(page.getByText("cần chọn một sản phẩm").filter({ visible: true })).toBeVisible();
  await page.getByRole("searchbox", { name: "Tìm sản phẩm của nút" }).fill("mu luoi");
  await page.getByRole("button", { name: /Mũ lưỡi trai/ }).click();
  await page.getByRole("combobox", { name: "Phiên bản", exact: true }).selectOption({ label: "Be" });
  expect(await action()).toEqual({ type: "ADD_TO_CART", productId: "mu-luoi-trai", variantId: "mu-luoi-trai-2" });
  await page.waitForTimeout(400);
  await type.selectOption({ label: "Mở giỏ hàng" });
  await page.waitForTimeout(400);
  await page.getByRole("button", { name: "Hoàn tác" }).click();
  expect(await action()).toEqual({ type: "ADD_TO_CART", productId: "mu-luoi-trai", variantId: "mu-luoi-trai-2" });

  await block(page, "Button").click();
  await block(page, "Button").click();
  expect(await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith("cart:")))).toEqual([]);
  await expect(canvas(page).getByRole("dialog")).toHaveCount(0);
  expect(orders).toEqual([]);
  expect(problems).toEqual([]);
});

test("cuộn tới khu vực; nút của trang lưu trước Phase 3 giữ nguyên liên kết", async ({ page }) => {
  await seed(page, pageId, { root: { props: {} }, content: [] });
  await writeStored(pageId, { schemaVersion: 2, revision: 1, data: { root: { props: {} }, content: [
    node("Button", "cu", { label: "Liên kết cũ", url: "https://example.com/gia" }),
    button("cuon", "Tới cuối", { type: "SCROLL_TO_SECTION", targetId: "Section-dich" }),
    node("Spacer", "s", { height: { desktop: 3000 } }),
    node("Section", "dich", { items: [], minHeight: 1200 }),
  ] } });
  await page.goto(`/preview/${pageId}`);
  await expect(page.getByRole("link", { name: "Liên kết cũ" })).toHaveAttribute("href", "https://example.com/gia");
  await page.getByRole("link", { name: "Tới cuối" }).click();
  await expect.poll(async () => Math.round((await box(page.locator("#Section-dich"))).y)).toBe(0);
  await openEditor(page, pageId);
  await byId(page, "Button-cu").click();
  await page.getByRole("tab", { name: "Nội dung" }).click();
  await expect(page.getByRole("textbox", { name: "Liên kết" })).toHaveValue("https://example.com/gia");
});
