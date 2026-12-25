import { expect, it } from "vitest";
import { parseDocument } from "../schemas/document";
import type { BuilderData } from "../types/blocks";
import { swapNodes } from "./swap";

const leaf = (type: string, id: string, props = {}) => ({ type, props: { id, ...props } });
const wrap = (type: string, id: string, items: unknown[]) => leaf(type, id, { items });
const text = leaf("Text", "text", { text: "Giữ nguyên", color: "#111111" });
const image = leaf("Image", "image", { src: "/a.png" });
const colA = wrap("Column", "colA", [leaf("Heading", "h"), text, leaf("Button", "b")]);
const colB = wrap("Column", "colB", [image]);
const other = wrap("Section", "other", [leaf("Text", "t2")]);
const doc = parseDocument({
  root: { props: {} },
  content: [wrap("Hero", "hero", [wrap("Row", "row", [colA, colB, wrap("Column", "colC", [])])]), other],
});

type Node = { type: string; props: { id: string; items?: Node[] } };
const shape = (nodes: Node[]): string =>
  nodes.map((n) => n.props.id + (n.props.items ? `[${shape(n.props.items)}]` : "")).join(",");
const show = (data: BuilderData) => shape(data.content as Node[]);

it("đổi chỗ hai node khác container, giữ nguyên node và nhánh không liên quan", () => {
  const result = swapNodes(doc, "text", "image");
  expect(show(result)).toBe("hero[row[colA[h,image,b],colB[text],colC[]]],other[t2]");
  expect(JSON.stringify(result)).toContain(JSON.stringify(text));
  expect(result.content[1]).toBe(doc.content[1]);
  expect(() => parseDocument(result)).not.toThrow();
  expect(swapNodes(result, "text", "image")).toEqual(doc);
});

it("là hoán đổi chứ không phải chèn, kể cả khi ở cùng slot ba phần tử", () => {
  expect(show(swapNodes(doc, "colA", "colC"))).toBe("hero[row[colC[],colB[image],colA[h,text,b]]],other[t2]");
});

it("từ chối cha với con, vị trí không hợp lệ và ID không tồn tại", () => {
  expect(() => swapNodes(doc, "colA", "text")).toThrow(/nằm trong nó/);
  expect(() => swapNodes(doc, "text", "hero")).toThrow(/nằm trong nó/);
  expect(() => swapNodes(doc, "colA", "t2")).toThrow(/vị trí của nhau/);
  expect(() => swapNodes(doc, "hero", "t2")).toThrow(/nằm|vị trí/);
  expect(() => swapNodes(doc, "text", "x")).toThrow(/Không tìm thấy/);
});
