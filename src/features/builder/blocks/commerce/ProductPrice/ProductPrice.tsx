"use client";

import { Price } from "@/features/commerce/products/components/Price";
import { useScopedProduct } from "@/features/commerce/products/ProductScope";
import { responsiveVars } from "../../../utils/style";
import type { BlockViewProps } from "../../block.types";
import { ProductPlaceholder } from "../ProductPlaceholder";

export function ProductPrice({
  ref,
  id,
  fontSize,
  color,
  align,
  isEditing,
}: BlockViewProps<"ProductPrice"> & { isEditing: boolean }) {
  const price = useScopedProduct((s) => s.variant.price);
  const compareAt = useScopedProduct((s) => s.product.compareAtPrice);
  if (price === null) return <ProductPlaceholder ref={ref} id={id} label="Giá" isEditing={isEditing} />;
  return (
    <p
      ref={ref}
      data-block-id={id}
      aria-live="polite"
      className="block-font-size font-bold tabular-nums"
      style={{ ...responsiveVars("fs", fontSize, "px"), color, textAlign: align }}
    >
      <Price amount={price} compareAt={compareAt ?? undefined} />
    </p>
  );
}
