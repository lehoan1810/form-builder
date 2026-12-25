import { expect, it } from "vitest";
import { catalog } from "@/features/commerce/products/catalog";
import { parseDocument } from "../schemas/document";
import { collectProductIds, lookupProduct } from "./product-lookup";

const node = (type: string, id: string, props = {}) => ({ type, props: { id, ...props } });
const doc = (...content: unknown[]) => ({ root: { props: {} }, content });

it("gom mã sản phẩm ở mọi cấp, bỏ trùng và bỏ rỗng", () => {
  const data = parseDocument(doc(
    node("ProductSection", "a", { productId: "mu-luoi-trai", items: [node("ProductCard", "b", { productId: "tat-co-cao" })] }),
    node("Section", "c", { items: [node("Grid", "d", { items: [node("ProductCard", "e", { productId: "mu-luoi-trai" }), node("ProductCard", "f", { productId: "" }), node("Button", "g", { action: { type: "BUY_NOW", productId: "tui-da-cam-tay" } })] })] }),
  ));
  expect(collectProductIds(data)).toEqual(["mu-luoi-trai", "tat-co-cao", "tui-da-cam-tay"]);
});

it("từ chối mã sai định dạng và ProductSection lồng trực tiếp", () => {
  expect(() => parseDocument(doc(node("ProductCard", "a", { productId: "../x" })))).toThrow(/productId/);
  expect(() => parseDocument(doc(node("ProductSection", "a", { items: [node("ProductSection", "b")] })))).toThrow(/không được phép/);
});

it("phân biệt chưa chọn, không tồn tại, ngừng bán, sẵn sàng", () => {
  const metadata = { products: Object.fromEntries(catalog.map((p) => [p.id, p])) };
  const status = (id?: string) => lookupProduct(metadata, id).status;
  expect([status(), status(""), status("khong-co"), status("vay-suong-cu"), status("tat-co-cao")])
    .toEqual(["unset", "unset", "missing", "inactive", "ready"]);
});
