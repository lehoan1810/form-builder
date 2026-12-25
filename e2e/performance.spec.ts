import { mkdir, writeFile } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";
import { createBenchmarkPage } from "../src/features/builder/fixtures/benchmark";
import { block, byId, canvas, newPageId, pointIn, savedDoc, seed } from "./helpers";

type Condition = { selector: string; inCanvas?: boolean; text?: string; color?: string };
declare global {
  interface Window { __wait: (event: string, condition: Condition) => void; __result: number | null; __frames: number[]; __sampling: boolean }
}

/** Từ thời điểm sự kiện nhập xảy ra tới frame đầu tiên mà kết quả đã có trên DOM (độ phân giải ~16ms). */
async function latency(page: Page, event: string, condition: Condition, act: () => Promise<unknown>) {
  await page.evaluate(([e, c]) => window.__wait(e as string, c as Condition), [event, condition]);
  await act();
  const handle = await page.waitForFunction(() => window.__result, null, { timeout: 15_000 });
  return (await handle.jsonValue()) as number;
}

const quantile = (values: number[], q: number) =>
  Math.round([...values].sort((a, b) => a - b)[Math.min(values.length - 1, Math.ceil(values.length * q) - 1)]);
const summary = (values: number[]) => ({ n: values.length, p50: quantile(values, 0.5), p95: quantile(values, 0.95), max: Math.round(Math.max(...values)) });

for (const nodes of [20, 50, 100, 200, 300, 500, 1000]) {
  test(`POC-27 ${nodes} node`, async ({ page }) => {
    test.setTimeout(120_000);
    const pageId = newPageId(`bench${nodes}`);
    await seed(page, pageId, createBenchmarkPage(nodes));
    await page.addInitScript(() => {
      window.__wait = (event, { selector, inCanvas, text, color }) => {
        window.__result = null;
        const frame = document.querySelector("iframe")!;
        const targets = [window, frame.contentWindow!];
        const onEvent = () => {
          targets.forEach((t) => t.removeEventListener(event, onEvent, true));
          const start = performance.now();
          const check = () => {
            const el = (inCanvas ? frame.contentDocument! : document).querySelector(selector);
            const done = el && (text === undefined || el.textContent === text) && (color === undefined || getComputedStyle(el).color === color);
            if (done) window.__result = performance.now() - start;
            else requestAnimationFrame(check);
          };
          requestAnimationFrame(check);
        };
        targets.forEach((t) => t.addEventListener(event, onEvent, true));
      };
    });

    const load: number[] = [];
    for (let i = 0; i < 3; i++) {
      await page.goto(`/editor/${pageId}`);
      await page.waitForFunction((n) => document.querySelector("iframe")?.contentDocument?.querySelectorAll("[data-block-id]").length === n, nodes, { polling: "raf" });
      load.push(await page.evaluate(() => performance.now()));
    }
    await page.waitForTimeout(1000);
    const cdp = await page.context().newCDPSession(page);
    const heap = async () => {
      await cdp.send("HeapProfiler.collectGarbage");
      return (await cdp.send("Runtime.getHeapUsage")).usedSize / 1024 / 1024;
    };
    const heapStart = await heap();

    const ids = await canvas(page).locator('[data-block-id^="Heading-"], [data-block-id^="Text-"]').evaluateAll((els) =>
      els.filter((el) => el.getBoundingClientRect().bottom < 900).map((el) => el.getAttribute("data-block-id")!));
    const selection: number[] = [];
    for (let i = 0; i < 24; i++) {
      const id = ids[i % ids.length];
      const p = await pointIn(byId(page, id), 0.1);
      selection.push(await latency(page, "click", { selector: `[id^="${id}_"]` }, () => page.mouse.click(p.x, p.y)));
      await page.waitForTimeout(80);
    }

    const target = ids.find((id) => id.startsWith("Heading-"))!;
    const inCanvas = `[data-block-id="${target}"]`;
    await byId(page, target).click({ position: { x: 5, y: 5 } });
    await page.getByRole("tab", { name: "Nội dung" }).click();
    const field = page.getByRole("textbox", { name: "Nội dung" });
    await field.fill("");
    const typing: number[] = [];
    let text = "";
    for (let i = 0; i < 30; i++) {
      text += "a";
      typing.push(await latency(page, "keydown", { selector: inCanvas, inCanvas: true, text }, () => page.keyboard.press("a")));
      await page.waitForTimeout(40);
    }

    await page.getByRole("tab", { name: "Giao diện" }).click();
    const swatches = [["#dc2626", "rgb(220, 38, 38)"], ["#059669", "rgb(5, 150, 105)"]];
    const property: number[] = [];
    for (let i = 0; i < 20; i++) {
      const [hex, color] = swatches[i % 2];
      property.push(await latency(page, "click", { selector: inCanvas, inCanvas: true, color }, () =>
        page.getByRole("button", { name: `Màu chữ: ${hex}` }).click()));
      await page.waitForTimeout(300); // tách thành từng bước lịch sử (Puck debounce 250ms)
    }

    const history: number[] = [];
    for (let i = 0; i < 20; i++) {
      const undo = i % 2 === 0;
      const color = swatches[undo ? 0 : 1][1];
      history.push(await latency(page, "click", { selector: inCanvas, inCanvas: true, color }, () =>
        page.getByRole("button", { name: undo ? "Hoàn tác" : "Làm lại" }).click()));
      await page.waitForTimeout(50);
    }
    const heapEnd = await heap();

    // Kéo một Heading qua lại trong 3 giây, đo khoảng cách giữa các frame.
    const from = await pointIn(block(page, "Heading").nth(1), 0.1);
    const to = await pointIn(block(page, "Text").first(), 0.5);
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    await page.mouse.move(from.x + 10, from.y + 10, { steps: 4 });
    await page.evaluate(() => {
      window.__frames = [];
      window.__sampling = true;
      let last = performance.now();
      const tick = (now: number) => {
        window.__frames.push(now - last);
        last = now;
        if (window.__sampling) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    // Bảo đảm đang đo lúc kéo thật chứ không phải lúc rê chuột.
    await expect(canvas(page).locator("[data-puck-dragging]").first()).toBeAttached();
    const until = Date.now() + 3000;
    for (let i = 0; Date.now() < until; i++) {
      const t = (1 - Math.cos(i / 20)) / 2;
      await page.mouse.move(from.x + (to.x - from.x) * t, from.y + (to.y - from.y) * t);
      await page.waitForTimeout(8);
    }
    const frames = (await page.evaluate(() => { window.__sampling = false; return window.__frames; })).slice(1);
    await page.mouse.up();
    await page.waitForTimeout(500);

    expect(await savedDoc(page, pageId)).toHaveLength(nodes / 10);
    const result = {
      nodes,
      loadMs: load.map(Math.round),
      selection: summary(selection), typing: summary(typing), property: summary(property), undoRedo: summary(history),
      drag: { fps: Math.round(1000 / (frames.reduce((a, b) => a + b, 0) / frames.length)), frameP95: quantile(frames, 0.95), frameMax: Math.round(Math.max(...frames)) },
      heapMB: [Math.round(heapStart), Math.round(heapEnd)],
    };
    console.log("PERF", JSON.stringify(result));
    await mkdir("test-results/perf", { recursive: true });
    await writeFile(`test-results/perf/${nodes}.json`, JSON.stringify(result));
  });
}

test("trang sản phẩm: 200 node, 20 khu vực và 80 thẻ", async ({ page }) => {
  const ids = ["ao-thun-co-tron", "ao-so-mi-oxford", "quan-kaki-ong-dung", "mu-luoi-trai", "tui-da-cam-tay"];
  const pageId = newPageId("bench-product");
  const node = (type: string, id: string, props = {}) => ({ type, props: { id: `${type}-${id}`, ...props } });
  const sections = Array.from({ length: 20 }, (_, i) => node("ProductSection", `${i}`, {
    // Khu vực đầu dùng áo thun vì cỡ XL có giá riêng.
    productId: ids[i % ids.length],
    items: ["ProductGallery", "ProductTitle", "ProductPrice", "VariantSelector", "QuantitySelector"].map((type) => node(type, `${i}`)),
  }));
  const cards = Array.from({ length: 80 }, (_, i) => node("ProductCard", `${i}`, { productId: ids[i % ids.length] }));
  await seed(page, pageId, { root: { props: {} }, content: [...sections, ...cards] });
  let requests = 0;
  page.on("request", (r) => r.url().includes("/api/products") && requests++);

  const load: number[] = [];
  for (let i = 0; i < 3; i++) {
    await page.goto(`/editor/${pageId}`);
    await page.waitForFunction(() => {
      const cards = document.querySelector("iframe")?.contentDocument?.querySelectorAll('[data-block-id^="ProductCard-"] h3');
      return cards?.length === 80;
    }, null, { polling: "raf" });
    load.push(Math.round(await page.evaluate(() => performance.now())));
  }
  expect(requests).toBe(3);

  await page.goto(`/preview/${pageId}`);
  await page.waitForLoadState("networkidle");
  const click = (selector: string, target: string) => page.evaluate(([from, watch]) => new Promise<number>((resolve) => {
    const before = document.querySelector(watch)!.textContent;
    const start = performance.now();
    document.querySelector<HTMLElement>(from)!.click();
    const check = () => document.querySelector(watch)!.textContent !== before ? resolve(performance.now() - start) : requestAnimationFrame(check);
    requestAnimationFrame(check);
  }), [selector, target] as const);
  const variant: number[] = [];
  const quantity: number[] = [];
  for (let i = 0; i < 20; i++) {
    variant.push(await click(`[data-block-id="VariantSelector-0"] input[value="${i % 2 ? "S" : "XL"}"]`, '[data-block-id="ProductPrice-0"]'));
    await page.waitForTimeout(50);
    quantity.push(await click(`[data-block-id="QuantitySelector-0"] button[aria-label^="${i % 2 ? "Giảm" : "Tăng"}"]`, '[data-block-id="QuantitySelector-0"] output'));
    await page.waitForTimeout(50);
  }
  expect(requests).toBe(3);
  console.log("PERF-PRODUCT", JSON.stringify({ editorLoadMs: load, requestsPerLoad: 1, variant: summary(variant), quantity: summary(quantity) }));
});
