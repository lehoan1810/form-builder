import { expect, test, type Page } from "@playwright/test";
import {
  block, byId, canvas, dragFromLibrary, flatten, newPageId, openEditor, pointIn, savedDoc, seed, tree, type Node,
} from "./helpers";

const SHIRT = "Áo thun cotton cổ tròn";
const style = { fontSize: { desktop: 24 }, color: "#0f172a", align: "left" };
const node = (type: string, id: string, props = {}): Node => ({ type, props: { id: `${type}-${id}`, ...props } });
const section = (id: string, productId: string): Node => node("ProductSection", id, {
  productId, backgroundColor: "#ffffff", paddingY: 24, paddingX: 24,
  items: [
    node("ProductGallery", id, { width: 40 }),
    node("ProductTitle", id, { ...style, level: "h2", fontWeight: 700 }),
    node("ProductPrice", id, style),
    node("VariantSelector", id), node("QuantitySelector", id),
  ],
});
const card = (id: string, productId: string) => node("ProductCard", id, { productId, borderRadius: 8 });
const page1 = (...content: Node[]) => ({ root: { props: { title: "Sản phẩm" } }, content });

let pageId: string;
let problems: string[];
let apiCalls: string[];
test.beforeEach(async ({ page }) => {
  pageId = newPageId("prod");
  problems = [];
  apiCalls = [];
  page.on("pageerror", (error) => problems.push(error.message));
  page.on("console", (m) => (m.type() === "error" || /hydrat|unique "key"/i.test(m.text())) && problems.push(m.text()));
  page.on("request", (r) => r.url().includes("/api/products") && apiCalls.push(`${r.method()} ${new URL(r.url()).pathname}`));
});

// Puck render thêm một bảng thuộc tính ẩn dành cho màn hình nhỏ.
const selected = (page: Page) => page.getByTestId("selected-product").filter({ visible: true });
const openContent = (page: Page) => page.getByRole("tab", { name: "Nội dung" }).click();

test("AC08 kéo Khu vực sản phẩm, tìm, chọn, đổi, bỏ liên kết; tài liệu chỉ lưu mã", async ({ page }) => {
  await openEditor(page, pageId);
  await dragFromLibrary(page, "Khu vực sản phẩm", await pointIn(canvas(page).locator("main"), 0.5, 0.1));
  await expect(block(page, "ProductSection")).toContainText("Chưa chọn sản phẩm");
  await openContent(page);
  const search = page.getByRole("searchbox", { name: "Tìm sản phẩm" });
  await expect(page.getByRole("list", { name: "Kết quả sản phẩm" }).getByRole("listitem")).toHaveCount(11);
  await search.fill("zzz");
  await expect(page.getByText("Không tìm thấy sản phẩm.")).toBeVisible();
  await search.fill("ao thun cotton");
  await page.getByRole("button", { name: SHIRT }).click();
  await expect(block(page, "ProductTitle")).toHaveText(SHIRT);
  await expect(block(page, "ProductPrice")).toContainText("199.000");
  await expect(selected(page)).toContainText(SHIRT);

  const doc = await savedDoc(page, pageId);
  await page.screenshot({ path: "docs/screenshots/product-editor.png" });
  expect(tree(doc)).toBe("ProductSection[Container[Row[Column[ProductGallery],Column[ProductTitle,ProductPrice,ProductDescription,VariantSelector,QuantitySelector,Stack[Button,Button]]]]]");
  expect(doc[0].props.productId).toBe("ao-thun-co-tron");
  expect(JSON.stringify(doc)).not.toMatch(/199000|cotton|stock/);

  await page.getByRole("button", { name: "Đổi sản phẩm" }).click();
  await search.fill("tui da");
  await page.getByRole("button", { name: /Túi da cầm tay/ }).click();
  await expect(block(page, "ProductTitle")).toHaveText("Túi da cầm tay");
  await expect(block(page, "VariantSelector")).toContainText("một phiên bản");
  await page.waitForTimeout(400);
  await page.getByRole("button", { name: "Hoàn tác" }).click();
  await expect(block(page, "ProductTitle")).toHaveText(SHIRT);

  await page.getByRole("button", { name: "Bỏ liên kết" }).click();
  await expect(block(page, "ProductSection")).toContainText("Chưa chọn sản phẩm");
  await expect(block(page, "ProductTitle")).toContainText("Tên sản phẩm");
  // Dữ liệu lấy từ kết quả tìm kiếm nên canvas không gọi thêm API theo mã.
  expect(apiCalls.filter((c) => c.startsWith("POST"))).toEqual([]);
  expect(problems).toEqual([]);
});

test("AC09/10 trang public: biến thể đồng bộ giá, ảnh, tồn kho; hai khu vực độc lập", async ({ page }) => {
  await seed(page, pageId, page1(section("a", "ao-thun-co-tron"), section("b", "ao-thun-co-tron")));
  const html = await (await page.request.get(`/preview/${pageId}`)).text();
  expect(html).toMatch(new RegExp(`<h2[^>]*>${SHIRT}</h2>`));
  expect(html).toContain("199.000");

  await page.goto(`/preview/${pageId}`);
  const at = (id: string) => ({
    image: page.locator(`[data-block-id="ProductGallery-${id}"]`).getByRole("img", { name: SHIRT }),
    price: page.locator(`[data-block-id="ProductPrice-${id}"]`),
    options: page.locator(`[data-block-id="VariantSelector-${id}"]`),
    quantity: page.locator(`[data-block-id="QuantitySelector-${id}"]`),
  });
  const [a, b] = [at("a"), at("b")];
  const plus = a.quantity.getByRole("button", { name: "Tăng số lượng" });
  await plus.click();
  await plus.click();
  await expect(a.quantity.locator("output")).toHaveText("3");
  await a.options.getByText("Trắng", { exact: true }).click();
  await a.options.getByText("XL", { exact: true }).click();
  await expect(a.image).toHaveAttribute("src", /ao-thun-trang/);
  await expect(a.price).toContainText("219.000");
  await expect(a.quantity).toContainText("Còn 3 sản phẩm");
  await expect(plus).toBeDisabled();
  await a.options.getByText("Xanh", { exact: true }).click();
  await expect(a.quantity).toContainText("Hết hàng");
  await expect(a.quantity.locator("output")).toHaveText("1");
  await a.quantity.page().getByRole("button", { name: "Xem ảnh 1" }).first().click();
  await expect(a.image).toHaveAttribute("src", /ao-thun-den/);

  await page.screenshot({ path: "docs/screenshots/product-public.png" });

  await expect(b.quantity.locator("output")).toHaveText("1");
  await expect(b.price).toContainText("199.000");
  await expect(b.image).toHaveAttribute("src", /ao-thun-den/);
  await expect(b.options.getByRole("radio", { name: "Đen" })).toBeChecked();
  expect(apiCalls).toEqual([]);
  expect(problems).toEqual([]);
});

test("editor gộp mọi sản phẩm vào một request; bấm biến thể trong canvas chỉ chọn block", async ({ page }) => {
  await seed(page, pageId, page1(
    section("a", "ao-thun-co-tron"), section("b", "ao-thun-co-tron"),
    node("Grid", "g", { columns: { desktop: 4 }, gap: 16, alignItems: "start", items: ["mu-luoi-trai", "tat-co-cao", "vay-lua-midi", "ao-thun-co-tron"].map((id, i) => card(`${i}`, id)) }),
  ));
  await openEditor(page, pageId);
  await expect(block(page, "ProductCard").last()).toContainText(SHIRT);
  expect(apiCalls).toEqual(["POST /api/products/batch"]);

  const white = byId(page, "VariantSelector-a").getByText("Trắng", { exact: true });
  const point = await pointIn(white);
  await page.mouse.click(point.x, point.y);
  await expect(page.getByRole("heading", { name: "Chọn phiên bản" })).toBeVisible();
  await expect(byId(page, "VariantSelector-a").getByRole("radio", { name: "Đen", includeHidden: true })).toBeChecked();
  const before = await savedDoc(page, pageId);
  await byId(page, "ProductCard-0").click();
  await openContent(page);
  await expect(selected(page)).toContainText("Mũ lưỡi trai");
  expect(flatten(await savedDoc(page, pageId))).toEqual(flatten(before));
  expect(apiCalls).toHaveLength(1);
  expect(problems).toEqual([]);
});

test("không tồn tại, ngừng bán, hết hàng, không ảnh: editor báo rõ, khách không thấy hàng ngừng bán", async ({ page }) => {
  await seed(page, pageId, page1(
    section("gone", "khong-ton-tai"), section("old", "vay-suong-cu"),
    card("old", "vay-suong-cu"), card("out", "ao-thun-phien-ban-gioi-han"), card("noimg", "tat-co-cao"), card("unset", ""),
  ));
  await openEditor(page, pageId);
  await expect(byId(page, "ProductSection-gone")).toContainText("không còn tồn tại");
  await expect(byId(page, "ProductSection-old")).toContainText("đã ngừng bán");
  await expect(byId(page, "ProductTitle-old")).toHaveText("Váy suông mẫu cũ");
  await expect(byId(page, "ProductCard-unset")).toContainText("Chưa chọn sản phẩm");

  await page.goto(`/preview/${pageId}`);
  await expect(page.getByText("Sản phẩm hiện không còn được bán.")).toHaveCount(2);
  await expect(page.getByText("Váy suông mẫu cũ")).toHaveCount(0);
  await expect(page.locator('[data-block-id="ProductCard-out"]')).toContainText("Hết hàng");
  await expect(page.locator('[data-block-id="ProductCard-noimg"]')).toContainText("Chưa có ảnh");
  await expect(page.locator('[data-block-id="ProductCard-unset"]')).toHaveCount(0);
  expect(problems).toEqual([]);
});

test("lỗi API sản phẩm: báo ở canvas và bảng thuộc tính, thử lại được", async ({ page }) => {
  await seed(page, pageId, page1(section("a", "ao-thun-co-tron")));
  await page.route("**/api/products/batch", (route) => route.continue({ url: `${route.request().url()}?mock=500` }));
  await openEditor(page, pageId);
  await expect(byId(page, "ProductSection-a")).toContainText("Không tải được sản phẩm", { timeout: 8000 });
  await byId(page, "ProductTitle-a").click();
  await canvas(page).getByRole("button", { name: "Chọn thành phần cha" }).click();
  await openContent(page);
  const retry = page.getByRole("button", { name: "Thử lại" });
  await expect(retry).toBeVisible({ timeout: 8000 });
  await page.unroute("**/api/products/batch");
  await retry.click();
  await expect(byId(page, "ProductTitle-a")).toHaveText(SHIRT);
});

test("Mock API sản phẩm", async ({ request }) => {
  const names = async (url: string) => ((await (await request.get(url)).json()).products as { id: string }[]).map((p) => p.id);
  expect(await names("/api/products")).toHaveLength(11);
  expect(await names("/api/products?q=tui%20da")).toEqual(["tui-da-cam-tay"]);
  expect((await (await request.get("/api/products/tui-da-cam-tay")).json()).product.price).toBe(1290000);
  expect((await request.get("/api/products/khong-co")).status()).toBe(404);
  const batch = (ids: unknown) => request.post("/api/products/batch", { data: { ids } });
  expect((await (await batch(["tat-co-cao", "tat-co-cao", "khong-co"])).json()).products).toHaveLength(1);
  expect((await batch(["../x"])).status()).toBe(400);
  expect((await batch("x")).status()).toBe(400);
  for (const status of [400, 404, 409, 500])
    expect((await request.get(`/api/products?mock=${status}`)).status()).toBe(status);
});
