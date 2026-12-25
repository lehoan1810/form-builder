// Chỉ import type: component trên trang public dùng tệp này, zod không được lọt vào bundle của khách.
import type { Product, ProductVariant } from "./product-schema";

export type { Product, ProductVariant };

const MAX_QUANTITY = 99;
export const maxQuantity = (variant: ProductVariant) => Math.min(variant.stock, MAX_QUANTITY);

const currency = new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" });
export const formatVnd = (amount: number) => currency.format(amount);

export const isSoldOut = (product: Product) => product.variants.every((v) => v.stock === 0);

/** Các thuộc tính và giá trị theo thứ tự xuất hiện trong danh sách biến thể. */
export function productOptions(product: Product) {
  const options = new Map<string, Set<string>>();
  for (const { attributes } of product.variants)
    for (const [name, value] of Object.entries(attributes))
      options.set(name, (options.get(name) ?? new Set()).add(value));
  return [...options].map(([name, values]) => ({ name, values: [...values] }));
}

/** Biến thể khớp khi chỉ đổi một thuộc tính, giữ nguyên các thuộc tính còn lại. */
export const matchVariant = (product: Product, current: ProductVariant, name: string, value: string) =>
  product.variants.find((variant) =>
    Object.entries({ ...current.attributes, [name]: value }).every(
      ([key, wanted]) => variant.attributes[key] === wanted,
    ),
  );
