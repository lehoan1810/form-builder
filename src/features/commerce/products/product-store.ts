import { createStore } from "zustand/vanilla";
import { matchVariant, maxQuantity, type Product, type ProductVariant } from "./product";

export type ProductState = {
  product: Product;
  /** Thuộc tính, giá, ảnh và tồn kho đang chọn đều suy ra từ biến thể này. */
  variant: ProductVariant;
  quantity: number;
  selectOption: (name: string, value: string) => void;
  setQuantity: (quantity: number) => void;
};

const clamp = (quantity: number, variant: ProductVariant) =>
  Math.max(1, Math.min(Math.trunc(quantity) || 1, maxQuantity(variant)));

export function createProductStore(product: Product) {
  const inStock = (variant: ProductVariant) => variant.stock > 0;
  return createStore<ProductState>((set) => ({
    product,
    variant: product.variants.find(inStock) ?? product.variants[0],
    quantity: 1,
    selectOption: (name, value) =>
      set((state) => {
        // Tổ hợp không tồn tại: chuyển sang biến thể khác có đúng giá trị vừa chọn, ưu tiên còn hàng.
        const withValue = product.variants.filter((v) => v.attributes[name] === value);
        const variant =
          matchVariant(product, state.variant, name, value) ?? withValue.find(inStock) ?? withValue[0];
        return variant ? { variant, quantity: clamp(state.quantity, variant) } : state;
      }),
    setQuantity: (quantity) => set((state) => ({ quantity: clamp(quantity, state.variant) })),
  }));
}
