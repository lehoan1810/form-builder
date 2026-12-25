"use client";

import type { CSSProperties } from "react";
import { useCart } from "@/features/commerce/cart/CartProvider";
import type { CartState } from "@/features/commerce/cart/cart-store";
import type { ProductVariant } from "@/features/commerce/products/product";
import { useScopedProduct } from "@/features/commerce/products/ProductScope";
import type { ButtonAction } from "../../../types/blocks";

export type CommerceActionType = Exclude<ButtonAction["type"], "NONE" | "OPEN_URL" | "SCROLL_TO_SECTION">;
type Context = { cart: Pick<CartState, "add" | "open">; variant: ProductVariant | null; quantity: number };

/** Thêm một loại vào ButtonAction mà thiếu handler ở đây là lỗi biên dịch. */
const handlers: Record<CommerceActionType, (context: Context) => void> = {
  OPEN_CART: ({ cart }) => cart.open(),
  ADD_TO_CART: ({ cart, variant, quantity }) => {
    if (variant) cart.add(variant, quantity);
  },
  // Chưa có thanh toán (Phase 4) nên Mua ngay đưa khách tới giỏ hàng.
  BUY_NOW: ({ cart, variant, quantity }) => {
    if (!variant) return;
    cart.add(variant, quantity);
    cart.open();
  },
};

export function CommerceButton({
  id,
  label,
  type,
  hasOwnProduct,
  ownVariant,
  className,
  style,
}: {
  id: string;
  label: string;
  type: CommerceActionType;
  /** Nút được gắn sản phẩm riêng thì không dùng sản phẩm của khu vực chứa nó. */
  hasOwnProduct: boolean;
  ownVariant: ProductVariant | null;
  className: string;
  style: CSSProperties;
}) {
  const add = useCart((s) => s.add);
  const open = useCart((s) => s.open);
  const scopedVariant = useScopedProduct((s) => s.variant);
  const scopedQuantity = useScopedProduct((s) => s.quantity);

  const variant = hasOwnProduct ? ownVariant : scopedVariant;
  const quantity = hasOwnProduct ? 1 : (scopedQuantity ?? 1);
  const needsProduct = type !== "OPEN_CART";
  const soldOut = needsProduct && variant?.stock === 0;

  return (
    <button
      type="button"
      data-block-id={id}
      disabled={needsProduct && !variant?.stock}
      className={`${className} disabled:cursor-not-allowed disabled:opacity-50`}
      style={style}
      onClick={() => add && open && handlers[type]({ cart: { add, open }, variant, quantity })}
    >
      {soldOut ? "Hết hàng" : label}
    </button>
  );
}
