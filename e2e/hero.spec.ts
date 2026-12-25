import { expect, test, type Page } from "@playwright/test";
import {
  block, box, byId, canvas, drag, dragColumn, dragFromLibrary, dragInto, flatten, insertHero, newPageId,
  openEditor, pointIn, savedDoc, seed, swap, tree, writeStored, type Node,
} from "./helpers";

const hero = (...columns: string[]) => `Hero[Container[Row[${columns.map((c) => `Column[${c}]`).join(",")}]]]`;
const DEFAULT = hero("Heading,Text,Button", "Image");
const SWAPPED = hero("Image", "Heading,Text,Button");
const byNodeId = (nodes: Node[]) =>
  Object.fromEntries(flatten(nodes).map(({ props: { id, items, ...rest } }) => [id, { rest, leaf: !items }]));

const columnA = (page: Page) => block(page, "Column").filter({ has: page.locator('[data-block-id^="Heading-"]') });
const moveImageLeft = async (page: Page, beforeDrop?: () => Promise<unknown>) =>
  dragColumn(page, block(page, "Image"), await pointIn(columnA(page), 0.2, 0.5), beforeDrop);
const moveImageRight = async (page: Page) =>
  dragColumn(page, block(page, "Image"), await pointIn(columnA(page), 0.8, 0.5));

let pageId: string;
test.beforeEach(async ({ page }) => {
  pageId = newPageId("hero");
  await openEditor(page, pageId);
  await insertHero(page);
});

test("POC-05 chèn Hero tạo đủ node con với ID riêng", async ({ page }) => {
  const doc = await savedDoc(page, pageId);
  expect(tree(doc)).toBe(DEFAULT);
  const ids = flatten(doc).map((n) => n.props.id);
  expect(new Set(ids).size).toBe(9);
  await expect(block(page, "Heading")).toHaveText("Giải pháp AI bán hàng tự động");
  const [content, image] = [await box(columnA(page)), await box(block(page, "Image"))];
  expect(content.x + content.width).toBeLessThan(image.x);
  expect(Math.abs(content.width - image.width)).toBeLessThan(2);
});

test("POC-06 chọn Image hiện thuộc tính ảnh", async ({ page }) => {
  await block(page, "Image").click();
  await page.getByRole("tab", { name: "Nội dung" }).click();
  await expect(page.getByRole("textbox", { name: "Mô tả ảnh (alt)" })).toHaveValue("Giải pháp AI bán hàng");
});

test("POC-07/08/26 kéo Image sang trái rồi về phải, tài liệu và Outline đổi theo", async ({ page }) => {
  const before = await savedDoc(page, pageId);
  await page.screenshot({ path: "docs/screenshots/hero-truoc.png" });
  await moveImageLeft(page, () => page.screenshot({ path: "docs/screenshots/hero-dang-keo.png" }));
  await page.screenshot({ path: "docs/screenshots/hero-sau.png" });

  const image = await box(block(page, "Image"));
  const content = await box(columnA(page));
  expect(image.x + image.width).toBeLessThan(content.x);

  const after = await savedDoc(page, pageId);
  expect(tree(after)).toBe(SWAPPED);
  expect(byNodeId(after)).toEqual(byNodeId(before));

  await page.getByRole("list").getByText("Lớp", { exact: true }).click();
  const collapsed = page.getByRole("button", { name: "Mở rộng", exact: true });
  while (await collapsed.count()) await collapsed.first().click();
  const layers = await page.locator("body").innerText();
  expect(layers.indexOf("Hình ảnh")).toBeLessThan(layers.indexOf("Tiêu đề"));

  await moveImageRight(page);
  expect(await savedDoc(page, pageId)).toEqual(before);
});

test("đưa Image sang Column A và Button sang Column B", async ({ page }) => {
  const before = await savedDoc(page, pageId);
  await drag(page, await pointIn(block(page, "Image")), await pointIn(block(page, "Text"), 0.3, 0.2));
  const moved = await savedDoc(page, pageId);
  expect([hero("Heading,Image,Text,Button", ""), hero("Heading,Text,Image,Button", "")]).toContain(tree(moved));
  expect(Object.keys(byNodeId(moved)).sort()).toEqual(Object.keys(byNodeId(before)).sort());
  await page.getByRole("button", { name: "Hoàn tác" }).click();
  expect(await savedDoc(page, pageId)).toEqual(before);

  await drag(page, await pointIn(block(page, "Button")), await pointIn(block(page, "Image"), 0.5, 0.9));
  const after = await savedDoc(page, pageId);
  expect(tree(after)).toBe(hero("Heading,Text", "Image,Button"));
  expect(byNodeId(after)).toEqual(byNodeId(before));
});

test("xóa và nhân bản component con", async ({ page }) => {
  await block(page, "Text").click();
  await canvas(page).getByRole("button", { name: "Nhân bản" }).click();
  const doc = await savedDoc(page, pageId);
  expect(tree(doc)).toBe(hero("Heading,Text,Text,Button", "Image"));
  expect(new Set(flatten(doc).map((n) => n.props.id)).size).toBe(10);
  await block(page, "Text").first().click();
  await canvas(page).getByRole("button", { name: "Xóa" }).click();
  expect(tree(await savedDoc(page, pageId))).toBe(DEFAULT);
});

test("Đổi chỗ: Image với Text khác cột, giữ ID và props, hoàn tác và làm lại được", async ({ page }) => {
  const before = await savedDoc(page, pageId);
  await swap(page, block(page, "Image"), block(page, "Text"));
  const after = await savedDoc(page, pageId);
  expect(tree(after)).toBe(hero("Heading,Image,Button", "Text"));
  expect(byNodeId(after)).toEqual(byNodeId(before));
  await page.getByRole("button", { name: "Hoàn tác" }).click();
  expect(await savedDoc(page, pageId)).toEqual(before);
  await page.getByRole("button", { name: "Làm lại" }).click();
  expect(await savedDoc(page, pageId)).toEqual(after);
});

test("Đổi chỗ: hai đầu của ba phần tử là hoán đổi, không phải chèn; cha với con bị từ chối", async ({ page }) => {
  const before = await savedDoc(page, pageId);
  await swap(page, block(page, "Heading"), block(page, "Button"));
  expect(tree(await savedDoc(page, pageId))).toBe(hero("Button,Text,Heading", "Image"));
  await page.getByRole("button", { name: "Hoàn tác" }).click();

  await block(page, "Text").click();
  await page.getByRole("button", { name: "Đổi chỗ với…" }).click();
  await canvas(page).getByRole("button", { name: "Chọn thành phần cha" }).click();
  await expect(page.getByTestId("notice")).toContainText("nằm trong nó");
  expect(await savedDoc(page, pageId)).toEqual(before);
});

test("trang lưu theo schema v1 được nâng cấp khi mở, đủ nội dung ở editor và trang public", async ({ page }) => {
  const oldId = newPageId("v1");
  await seed(page, oldId, { root: { props: {} }, content: [] });
  const items = [
    { type: "HeroContent", props: { id: "HeroContent-1", gap: 24, alignItems: "start", items: [{ type: "Heading", props: { id: "Heading-1", text: "Trang cũ", level: "h1" } }] } },
    { type: "Image", props: { id: "Image-1", src: "/images/hero.svg", alt: "Ảnh cũ", width: 100 } },
  ];
  await writeStored(oldId, {
    schemaVersion: 1, revision: 1,
    data: { root: { props: {} }, content: [{ type: "Hero", props: { id: "Hero-1", gap: 48, maxWidth: 1152, items } }] },
  });
  await openEditor(page, oldId);
  await expect(block(page, "Heading")).toHaveText("Trang cũ");
  const [text, image] = [await box(block(page, "Heading")), await box(block(page, "Image"))];
  expect(text.x + text.width).toBeLessThan(image.x);
  await page.goto(`/preview/${oldId}`);
  await expect(page.locator("h1")).toHaveText("Trang cũ");
  await expect(page.getByRole("img", { name: "Ảnh cũ" })).toBeVisible();
});

test("POC-09 kéo Button lên trên Text", async ({ page }) => {
  const before = await savedDoc(page, pageId);
  await drag(page, await pointIn(block(page, "Button")), await pointIn(block(page, "Text"), 0.2, 0.1));
  const after = await savedDoc(page, pageId);
  expect(tree(after)).toBe(hero("Heading,Button,Text", "Image"));
  expect(byNodeId(after)).toEqual(byNodeId(before));
});

test("Kịch bản D: kéo Heading xuống dưới Text", async ({ page }) => {
  const before = await savedDoc(page, pageId);
  await drag(page, await pointIn(block(page, "Heading"), 0.3), await pointIn(block(page, "Text"), 0.3, 0.3));
  const after = await savedDoc(page, pageId);
  expect(tree(after)).toBe(hero("Text,Heading,Button", "Image"));
  expect(byNodeId(after)).toEqual(byNodeId(before));
});

test("POC-10 thêm Button thứ hai, sửa và sắp xếp độc lập", async ({ page }) => {
  await dragFromLibrary(page, "Nút bấm", await pointIn(block(page, "Button"), 0.5, 0.9));
  let doc = await savedDoc(page, pageId);
  expect(tree(doc)).toBe(hero("Heading,Text,Button,Button", "Image"));
  const [first, second] = flatten(doc).filter((n) => n.type === "Button").map((n) => n.props.id);
  await byId(page, second).click();
  await page.getByRole("tab", { name: "Nội dung" }).click();
  await page.getByRole("textbox", { name: "Nhãn" }).fill("Xem bảng giá");
  await expect(byId(page, second)).toHaveText("Xem bảng giá");
  await expect(byId(page, first)).toHaveText("Dùng thử miễn phí");
  await drag(page, await pointIn(byId(page, second)), await pointIn(byId(page, first), 0.3, 0.1));
  doc = await savedDoc(page, pageId);
  expect(flatten(doc).filter((n) => n.type === "Button").map((n) => n.props.id)).toEqual([second, first]);
});

test("hai Button trên một hàng nhờ Ngăn xếp ngang trong Hero", async ({ page }) => {
  await dragFromLibrary(page, "Ngăn xếp", await pointIn(block(page, "Button"), 0.5, 0.9));
  expect(tree(await savedDoc(page, pageId))).toBe(hero("Heading,Text,Button,Stack[]", "Image"));
  await block(page, "Stack").click();
  await page.getByText("Ngang", { exact: true }).filter({ visible: true }).click();
  const [button] = flatten(await savedDoc(page, pageId)).filter((n) => n.type === "Button");
  await dragInto(page, button.props.id, block(page, "Stack"), () => pointIn(block(page, "Stack")));
  await dragFromLibrary(page, "Nút bấm", await pointIn(block(page, "Button"), 0.9, 0.5));
  expect(tree(await savedDoc(page, pageId))).toBe(hero("Heading,Text,Stack[Button,Button]", "Image"));
  const sameRow = async () => {
    const [a, b] = [await box(block(page, "Button").first()), await box(block(page, "Button").last())];
    expect(Math.abs(a.y - b.y)).toBeLessThan(1);
    expect(a.x + a.width).toBeLessThan(b.x);
  };
  await sameRow();
  await page.screenshot({ path: "test-results/hai-nut.png" });

  await moveImageLeft(page);
  expect(tree(await savedDoc(page, pageId))).toBe(hero("Image", "Heading,Text,Stack[Button,Button]"));
  await sameRow();
  // Kéo cả cột lên đúng hàng nút vẫn là đổi thứ tự cột, không lồng vào Ngăn xếp.
  await dragColumn(page, block(page, "Image"), await pointIn(block(page, "Stack"), 0.8, 0.5));
  expect(tree(await savedDoc(page, pageId))).toBe(hero("Heading,Text,Stack[Button,Button]", "Image"));
});

test("POC-11 chuyển Button sang Ngăn xếp khác và hoàn tác", async ({ page }) => {
  const main = canvas(page).locator("main");
  const heroBox = await box(block(page, "Hero"));
  await dragFromLibrary(page, "Ngăn xếp", { x: (await pointIn(main)).x, y: heroBox.y + heroBox.height + 60 });
  const before = await savedDoc(page, pageId);
  expect(tree(before)).toBe(`${DEFAULT},Stack[]`);
  await drag(page, await pointIn(block(page, "Button")), await pointIn(block(page, "Stack")));
  const after = await savedDoc(page, pageId);
  expect(tree(after)).toBe(`${hero("Heading,Text", "Image")},Stack[Button]`);
  expect(flatten(after).map((n) => n.props.id).sort()).toEqual(flatten(before).map((n) => n.props.id).sort());
  await page.getByRole("button", { name: "Hoàn tác" }).click();
  expect(await savedDoc(page, pageId)).toEqual(before);
});

test("POC-12/13 nhân bản Hero: ID riêng, sửa và sắp xếp độc lập", async ({ page }) => {
  const heroes = block(page, "Hero");
  await heroes.click({ position: { x: 20, y: 200 } });
  await canvas(page).getByRole("button", { name: "Nhân bản" }).click();
  await expect(heroes).toHaveCount(2);
  const doc = await savedDoc(page, pageId);
  expect(tree(doc)).toBe(`${DEFAULT},${DEFAULT}`);
  const ids = flatten(doc).map((n) => n.props.id);
  expect(new Set(ids).size).toBe(18);

  const copy = flatten([doc[1]]);
  const idOf = (type: string) => copy.find((n) => n.type === type)!.props.id;
  await byId(page, idOf("Heading")).click();
  await page.getByRole("tab", { name: "Nội dung" }).click();
  await page.getByRole("textbox", { name: "Nội dung" }).fill("Bản sao");
  await byId(page, idOf("Image")).scrollIntoViewIfNeeded();
  await dragColumn(page, byId(page, idOf("Image")), await pointIn(byId(page, idOf("Column")), 0.2, 0.5));
  const after = await savedDoc(page, pageId);
  expect(after[0]).toEqual(doc[0]);
  expect(tree([after[1]])).toBe(SWAPPED);
  await expect(byId(page, idOf("Heading"))).toHaveText("Bản sao");
});

test("POC-14/15 một lần kéo là một bước hoàn tác/làm lại", async ({ page }) => {
  const before = await savedDoc(page, pageId);
  await moveImageLeft(page);
  const after = await savedDoc(page, pageId);
  expect(tree(after)).toBe(SWAPPED);
  await page.getByRole("button", { name: "Hoàn tác" }).click();
  expect(await savedDoc(page, pageId)).toEqual(before);
  await page.getByRole("button", { name: "Làm lại" }).click();
  expect(await savedDoc(page, pageId)).toEqual(after);
});

test("POC-16 lưu, tải lại, và preview khớp editor", async ({ page, request }) => {
  await moveImageLeft(page);
  await block(page, "Heading").click();
  await page.getByRole("tab", { name: "Nội dung" }).click();
  await page.getByRole("textbox", { name: "Nội dung" }).fill("Tiêu đề đã sửa");
  const saved = await savedDoc(page, pageId);
  const order = (scope: Page | ReturnType<typeof canvas>) =>
    scope.locator("[data-block-id]").evaluateAll((els) => els.map((el) => el.getAttribute("data-block-id")));

  await openEditor(page, pageId);
  await expect(block(page, "Heading")).toHaveText("Tiêu đề đã sửa");
  expect(await savedDoc(page, pageId)).toEqual(saved);
  const editorOrder = await order(canvas(page));

  const html = await (await request.get(`/preview/${pageId}?mode=draft`)).text();
  expect(html).toMatch(/<h1[^>]*>Tiêu đề đã sửa<\/h1>/);
  expect(html).toContain('src="/images/hero.svg"');
  expect(html).toContain("Tự động tư vấn");
  await page.goto(`/preview/${pageId}?mode=draft`);
  expect(await order(page)).toEqual(editorOrder);
});

const zooms = [
  { name: "Máy tính", zoom: 1 }, { name: "Máy tính", zoom: 0.75 }, { name: "Máy tính", zoom: 0.5 },
  { name: "Máy tính bảng", zoom: 1 }, { name: "Máy tính bảng", zoom: 0.75 }, { name: "Máy tính bảng", zoom: 0.5 },
  { name: "Điện thoại", zoom: 1 }, { name: "Điện thoại", zoom: 0.75 }, { name: "Điện thoại", zoom: 0.5 },
];
for (const { name, zoom } of zooms) {
  test(`POC-17/18/19 đổi chỗ Hero ở ${name}, zoom ${zoom * 100}%`, async ({ page }) => {
    // Puck không cho zoom vượt mức tự động, nên 100% ở khung 1440px cần cửa sổ đủ rộng.
    if (name === "Máy tính") await page.setViewportSize({ width: 2200, height: 1200 });
    else await page.getByRole("button", { name: `Chuyển sang khung nhìn ${name}`, exact: true }).click();
    await page.waitForTimeout(500);
    const frame = page.locator("iframe");
    const scale = async () => {
      const width = await frame.evaluate((el: HTMLIFrameElement) => el.offsetWidth);
      return (await box(frame)).width / width;
    };
    for (let i = 0; i < 8 && Math.abs((await scale()) - zoom) > 0.02; i++) {
      await page.getByRole("button", { name: (await scale()) > zoom ? "Thu nhỏ" : "Phóng to", exact: true }).click();
      await page.waitForTimeout(400);
    }
    expect(Math.abs((await scale()) - zoom)).toBeLessThan(0.02);

    await block(page, "Hero").first().scrollIntoViewIfNeeded();
    const stacked = name === "Điện thoại";
    const content = await box(columnA(page));
    const image = await box(block(page, "Image"));
    if (stacked) expect(image.y).toBeGreaterThanOrEqual(content.y + content.height);
    else expect(image.x).toBeGreaterThanOrEqual(content.x + content.width);
    // Chỉ xét block của trang: action bar của Puck được phóng ngược theo zoom và có thể tràn khung.
    const overflow = await canvas(page).locator("[data-block-id]").evaluateAll((els) =>
      Math.max(...els.map((el) => el.getBoundingClientRect().right - el.ownerDocument.documentElement.clientWidth)));
    expect(overflow).toBeLessThanOrEqual(0.5);

    await dragColumn(page, block(page, "Image"), await pointIn(columnA(page), stacked ? 0.5 : 0.2, stacked ? 0.15 : 0.5));
    expect(tree(await savedDoc(page, pageId))).toBe(SWAPPED);
  });
}
