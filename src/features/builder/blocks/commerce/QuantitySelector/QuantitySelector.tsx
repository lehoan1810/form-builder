"use client";

import { QuantityPicker } from "@/features/commerce/products/components/QuantityPicker";
import { maxQuantity } from "@/features/commerce/products/product";
import { useScopedProduct } from "@/features/commerce/products/ProductScope";
import type { BlockViewProps } from "../../block.types";
import { ProductPlaceholder } from "../ProductPlaceholder";

export function QuantitySelector({ ref, id, isEditing }: BlockViewProps<"QuantitySelector"> & { isEditing: boolean }) {
  const quantity = useScopedProduct((s) => s.quantity);
  const variant = useScopedProduct((s) => s.variant);
  const setQuantity = useScopedProduct((s) => s.setQuantity);
  if (quantity === null || !variant || !setQuantity)
    return <ProductPlaceholder ref={ref} id={id} label="Số lượng" isEditing={isEditing} />;
  return (
    <div ref={ref} data-block-id={id}>
      <div inert={isEditing}>
        <QuantityPicker quantity={quantity} max={maxQuantity(variant)} stock={variant.stock} onChange={setQuantity} />
      </div>
    </div>
  );
}
