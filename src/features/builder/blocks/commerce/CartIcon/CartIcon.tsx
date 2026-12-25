"use client";

import { ShoppingBag } from "lucide-react";
import { useCart } from "@/features/commerce/cart/CartProvider";
import type { BlockViewProps } from "../../block.types";

export function CartIcon({ ref, id, color, isEditing }: BlockViewProps<"CartIcon"> & { isEditing: boolean }) {
  const count = useCart((s) => s.items.reduce((sum, item) => sum + item.quantity, 0)) ?? 0;
  const open = useCart((s) => s.open);
  return (
    <div ref={ref} data-block-id={id} className="w-fit">
      <button
        type="button"
        inert={isEditing}
        aria-label={`Giỏ hàng, ${count} sản phẩm`}
        className="relative grid size-11 place-items-center rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        style={{ color }}
        onClick={() => open?.()}
      >
        <ShoppingBag aria-hidden className="size-6" />
        {count > 0 && (
          <span
            aria-hidden
            className="absolute top-0 right-0 grid h-5 min-w-5 place-items-center rounded-full bg-red-600 px-1 text-xs font-semibold text-white tabular-nums"
          >
            {count > 99 ? "99+" : count}
          </span>
        )}
      </button>
    </div>
  );
}
