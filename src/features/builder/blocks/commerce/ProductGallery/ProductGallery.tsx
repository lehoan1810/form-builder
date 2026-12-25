"use client";

import { Gallery } from "@/features/commerce/products/components/Gallery";
import { useScopedProduct } from "@/features/commerce/products/ProductScope";
import type { BlockViewProps } from "../../block.types";
import { ProductPlaceholder } from "../ProductPlaceholder";

export function ProductGallery({
  ref,
  id,
  width,
  isEditing,
}: BlockViewProps<"ProductGallery"> & { isEditing: boolean }) {
  const product = useScopedProduct((s) => s.product);
  const variant = useScopedProduct((s) => s.variant);
  if (!product || !variant)
    return <ProductPlaceholder ref={ref} id={id} label="Thư viện ảnh" isEditing={isEditing} />;
  return (
    <div ref={ref} data-block-id={id} className="max-w-full min-w-0" style={{ width: width == null ? undefined : `${width}%` }}>
      {/* inert: trong editor, bấm vào bên trong là chọn block chứ không đổi ảnh. */}
      <div inert={isEditing}>
        <Gallery product={product} variant={variant} />
      </div>
    </div>
  );
}
