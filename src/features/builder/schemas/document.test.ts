import { describe, expect, it } from "vitest";
import { createBenchmarkPage } from "../fixtures/benchmark";
import { parseDocument, parseStoredPage } from "./document";

const heading = (id: string, props = {}) => ({ type: "Heading", props: { id, text: "A", ...props } });
const wrap = (type: string, id: string, items: unknown[]) => ({ type, props: { id, items } });
const doc = (...content: unknown[]) => ({ root: { props: { title: "T" } }, content });

describe("parseDocument", () => {
  it("chấp nhận Hero mặc định và trang benchmark", () => {
    const image = { type: "Image", props: { id: "i" } };
    const row = wrap("Row", "r", [wrap("Column", "a", [heading("h"), wrap("Stack", "s", [])]), wrap("Column", "b", [image])]);
    expect(() => parseDocument(doc(wrap("Hero", "x", [wrap("Container", "c", [row])])))).not.toThrow();
    const bench = createBenchmarkPage(100);
    expect(parseDocument(bench)).toBe(bench);
    expect(JSON.stringify(bench).match(/"id":/g)).toHaveLength(100);
  });

  it.each([
    ["không phải object", null, /Cấu trúc/],
    ["loại lạ", doc({ type: "Video", props: { id: "v" } }), /không xác định/],
    ["tên trùng prototype", doc({ type: "constructor", props: { id: "v" } }), /không xác định/],
    ["thiếu id", doc({ type: "Heading", props: {} }), /thiếu type hoặc id/],
    ["id trùng ở hai nhánh", doc(heading("a"), wrap("Stack", "s", [heading("a")])), /trùng/],
    ["Image nằm thẳng trong Row", doc(wrap("Row", "r", [{ type: "Image", props: { id: "i" } }])), /không được phép/],
    ["Column trong Section", doc(wrap("Section", "s", [wrap("Column", "c", [])])), /không được phép/],
    ["HeroContent của v1", doc(wrap("HeroContent", "c", [])), /không xác định/],
    ["Hero trong Section", doc(wrap("Section", "s", [wrap("Hero", "h", [])])), /không được phép/],
    ["con trong block lá", doc(heading("a", { items: [] })), /items/],
    ["prop sai kiểu", doc(heading("a", { text: 5 })), /"text"/],
    ["enum sai", doc(heading("a", { level: "script" })), /"level"/],
    ["zones cũ", { ...doc(), zones: { "a:b": [heading("a")] } }, /zones/],
  ])("từ chối: %s", (_name, input, message) => {
    expect(() => parseDocument(input)).toThrow(message);
  });

  it("chấp nhận 10 cấp lồng nhau và chặn lồng quá sâu", () => {
    const nest = (depth: number) => {
      let node: unknown = heading("leaf");
      for (let i = 0; i < depth; i++) node = wrap("Stack", `s${i}`, [node]);
      return doc(node);
    };
    expect(() => parseDocument(nest(10))).not.toThrow();
    expect(() => parseDocument(nest(60))).toThrow(/lồng quá/);
  });

  it("chấp nhận prop null do ô số bị xóa trống", () => {
    expect(() => parseDocument(doc(heading("a", { fontWeight: null })))).not.toThrow();
  });
});

describe("parseStoredPage", () => {
  it("bắt buộc đúng schemaVersion", () => {
    const page = { schemaVersion: 2, revision: 3, data: doc(heading("a")) };
    expect(parseStoredPage(page).revision).toBe(3);
    expect(() => parseStoredPage({ ...page, schemaVersion: 3 })).toThrow(/schemaVersion/);
  });

  it("Button cũ có url chuyển thành action, ở mọi cấp; chạy lại không đổi gì", () => {
    const button = (id: string, props: object) => ({ type: "Button", props: { id, label: "A", ...props } });
    const old = doc(wrap("Section", "s", [wrap("Stack", "t", [button("a", { url: "/gia" }), button("b", { url: "" })])]), button("c", { action: { type: "OPEN_CART" } }));
    const page = parseStoredPage({ schemaVersion: 2, revision: 1, data: old });
    expect(page.data.content).toEqual([
      wrap("Section", "s", [wrap("Stack", "t", [
        button("a", { action: { type: "OPEN_URL", url: "/gia" } }), button("b", { action: { type: "NONE" } }),
      ])]),
      button("c", { action: { type: "OPEN_CART" } }),
    ]);
    expect(parseStoredPage(page)).toEqual(page);
  });

  it.each([
    [{ type: "EVAL", code: "alert(1)" }], [{ type: "OPEN_URL" }], [{ type: "ADD_TO_CART", productId: "../x" }], ["OPEN_CART"],
  ])("từ chối action không hợp lệ: %j", (action) => {
    expect(() => parseDocument(doc({ type: "Button", props: { id: "b", action } }))).toThrow(/action/);
  });

  it("nâng cấp Hero v1, giữ thứ tự, ID và nội dung; kết quả ổn định khi đọc lại", () => {
    const image = { type: "Image", props: { id: "i", alt: "Ảnh" } };
    const content = { type: "HeroContent", props: { id: "c", gap: 20, alignItems: "center", items: [heading("h")] } };
    const hero = { type: "Hero", props: { id: "x", backgroundColor: "#fff", gap: 48, maxWidth: 900, items: [image, content] } };
    const v1 = { schemaVersion: 1, revision: 7, data: doc(hero, heading("sau")) };
    const page = parseStoredPage(v1);
    expect(page).toMatchObject({ schemaVersion: 2, revision: 7 });
    expect(page.data.content).toMatchObject([
      { type: "Hero", props: { id: "x", backgroundColor: "#fff", items: [
        { type: "Container", props: { maxWidth: 900, items: [
          { type: "Row", props: { gap: 48, items: [
            { type: "Column", props: { items: [image] } },
            { type: "Column", props: { id: "c", gap: 20, alignItems: "center", items: [heading("h")] } },
          ] } },
        ] } },
      ] } },
      heading("sau"),
    ]);
    expect(parseStoredPage(v1)).toEqual(page);
    expect(parseStoredPage(page)).toEqual(page);
  });
});
