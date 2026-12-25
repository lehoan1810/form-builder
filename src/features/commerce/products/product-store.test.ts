import { expect, it } from "vitest";
import { catalog } from "./catalog";
import { productSchema, type Product } from "./product-schema";
import { createProductStore } from "./product-store";

const get = (id: string) => catalog.find((p) => p.id === id)!;

it("catalog đúng schema, ID và SKU không trùng, đủ các trường hợp của spec", () => {
  for (const product of catalog) expect(productSchema.safeParse(product).success, product.id).toBe(true);
  expect(new Set(catalog.map((p) => p.id)).size).toBe(catalog.length);
  const variants = catalog.flatMap((p) => p.variants);
  expect(new Set(variants.map((v) => v.sku)).size).toBe(variants.length);
  expect(catalog.length).toBeGreaterThanOrEqual(10);
  const some = (test: (p: Product) => boolean) => expect(catalog.some(test)).toBe(true);
  some((p) => p.variants.length === 1);
  some((p) => p.compareAtPrice !== undefined);
  some((p) => p.variants.every((v) => v.stock === 0));
  some((p) => p.variants.some((v) => v.stock === 0) && p.variants.some((v) => v.stock > 0));
  some((p) => p.images.length === 0);
  some((p) => p.name.length > 80);
  some((p) => p.status === "inactive");
});

it("đổi một thuộc tính giữ nguyên thuộc tính còn lại và cập nhật giá", () => {
  const store = createProductStore(get("ao-thun-co-tron"));
  store.getState().selectOption("Kích thước", "XL");
  expect(store.getState().variant).toMatchObject({ attributes: { "Màu sắc": "Đen", "Kích thước": "XL" }, price: 219000 });
  store.getState().selectOption("Màu sắc", "Trắng");
  expect(store.getState().variant.attributes).toEqual({ "Màu sắc": "Trắng", "Kích thước": "XL" });
});

it("chọn sẵn biến thể còn hàng đầu tiên; hết sạch thì vẫn có biến thể để hiển thị", () => {
  const product = get("quan-kaki-ong-dung");
  const [first, ...rest] = product.variants;
  expect(createProductStore({ ...product, variants: [{ ...first, stock: 0 }, ...rest] }).getState().variant).toBe(rest[0]);
  expect(createProductStore(get("ao-thun-phien-ban-gioi-han")).getState().variant.stock).toBe(0);
});

it("số lượng luôn từ 1 tới tồn kho, kể cả khi đổi sang biến thể ít hàng hơn", () => {
  const store = createProductStore(get("ao-so-mi-oxford"));
  const { setQuantity, selectOption } = store.getState();
  for (const [input, expected] of [[4, 4], [0, 1], [-3, 1], [NaN, 1], [2.7, 2], [999, 6]]) {
    setQuantity(input);
    expect(store.getState().quantity).toBe(expected);
  }
  selectOption("Màu sắc", "Xanh");
  expect(store.getState().quantity).toBe(4);
});

it("tổ hợp không tồn tại thì chuyển sang biến thể có giá trị vừa chọn, ưu tiên còn hàng", () => {
  const base = get("ao-so-mi-oxford");
  const [whiteM, , blueM, blueL] = base.variants;
  const store = createProductStore({ ...base, variants: [whiteM, { ...blueL, stock: 0, id: "x" , attributes: { "Màu sắc": "Xanh", "Kích thước": "XXL" } }, { ...blueM, attributes: { "Màu sắc": "Xanh", "Kích thước": "L" } }] });
  store.getState().selectOption("Màu sắc", "Xanh");
  expect(store.getState().variant.attributes["Kích thước"]).toBe("L");
  store.getState().selectOption("Màu sắc", "Tím");
  expect(store.getState().variant.attributes["Kích thước"]).toBe("L");
});
