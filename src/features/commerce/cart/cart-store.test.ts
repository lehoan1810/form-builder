// @vitest-environment happy-dom
import { beforeEach, expect, it } from "vitest";
import { catalog } from "../products/catalog";
import { createCartStore, sanitizeItems } from "./cart-store";

const shirt = catalog.find((p) => p.id === "ao-thun-co-tron")!;
const [small, medium] = shirt.variants; // tồn kho 12 và 20
const soldOut = shirt.variants[5];

beforeEach(() => localStorage.clear());

it("cùng biến thể thì cộng dồn, khác biến thể thì thêm dòng, không vượt tồn kho", () => {
  const cart = createCartStore("w", "published");
  const { add } = cart.getState();
  add(small, 2);
  add(medium, 1);
  add(small, 3);
  expect(cart.getState().items.map((i) => [i.variantId, i.quantity])).toEqual([[small.id, 5], [medium.id, 1]]);
  add(small, 50);
  expect(cart.getState().items[0].quantity).toBe(12);
  expect(cart.getState().notice?.text).toContain("tối đa 12");
});

it("không nhận số lượng 0, âm, NaN; hàng hết không vào giỏ", () => {
  const cart = createCartStore("w", "published");
  const { add, setQuantity, remove, clear } = cart.getState();
  add(soldOut, 1);
  expect(cart.getState().items).toEqual([]);
  add(small, -5);
  expect(cart.getState().items[0].quantity).toBe(1);
  for (const [input, expected] of [[0, 1], [-1, 1], [NaN, 1], [4.9, 4], [1000, 99]]) {
    setQuantity(small.id, input);
    expect(cart.getState().items[0].quantity).toBe(expected);
  }
  add(medium, 1);
  remove(small.id);
  expect(cart.getState().items.map((i) => i.variantId)).toEqual([medium.id]);
  clear();
  expect(cart.getState().items).toEqual([]);
});

it("chỉ lưu mã và số lượng, khôi phục được, tách theo website và chế độ", async () => {
  createCartStore("w", "published").getState().add(small, 2);
  expect(JSON.parse(localStorage.getItem("cart:w:published")!).state).toEqual({
    items: [{ productId: shirt.id, variantId: small.id, quantity: 2 }],
  });
  const load = async (website: string, mode: "preview" | "published") => {
    const store = createCartStore(website, mode);
    expect(store.getState().items).toEqual([]);
    await store.persist.rehydrate();
    return store.getState().items.length;
  };
  expect(await load("w", "published")).toBe(1);
  expect(await load("w", "preview")).toBe(0);
  expect(await load("khac", "published")).toBe(0);
});

it("dữ liệu localStorage bị sửa hỏng không làm lỗi giỏ hàng", async () => {
  const good = { productId: "a", variantId: "a-1", quantity: 2 };
  expect(sanitizeItems([good, null, 5, { ...good, variantId: "x", quantity: 0 }, { ...good, variantId: "y", quantity: "3" }, { ...good, variantId: "z", quantity: 500, price: 1 }]))
    .toEqual([good, { productId: "a", variantId: "z", quantity: 99 }]);
  for (const broken of ["{", '{"state":{"items":"x"},"version":0}', '{"state":null,"version":0}', "[]"]) {
    localStorage.setItem("cart:w:published", broken);
    const store = createCartStore("w", "published");
    await store.persist.rehydrate();
    expect(store.getState().items).toEqual([]);
    store.getState().add(small, 1);
    expect(store.getState().items).toHaveLength(1);
  }
});
