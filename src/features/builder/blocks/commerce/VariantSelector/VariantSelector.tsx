"use client";

import { VariantPicker } from "@/features/commerce/products/components/VariantPicker";
import { useScopedProduct } from "@/features/commerce/products/ProductScope";
import type { BlockViewProps } from "../../block.types";
import { ProductPlaceholder } from "../ProductPlaceholder";

export function VariantSelector({ ref, id, isEditing }: BlockViewProps<"VariantSelector"> & { isEditing: boolean }) {
  const product = useScopedProduct((s) => s.product);
  const variant = useScopedProduct((s) => s.variant);
  const selectOption = useScopedProduct((s) => s.selectOption);
  if (!product || !variant || !selectOption)
    return <ProductPlaceholder ref={ref} id={id} label="Chọn phiên bản" isEditing={isEditing} />;

  const single = Object.keys(variant.attributes).length === 0;
  if (single && !isEditing) return null;
  return (
    <div ref={ref} data-block-id={id}>
      {single ? (
        <p className="text-sm text-slate-500">Sản phẩm chỉ có một phiên bản, khách sẽ không thấy phần này.</p>
      ) : (
        <div inert={isEditing}>
          <VariantPicker product={product} variant={variant} onSelect={selectOption} />
        </div>
      )}
    </div>
  );
}
