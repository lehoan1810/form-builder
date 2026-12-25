"use client";

import { useScopedProduct } from "@/features/commerce/products/ProductScope";
import type { BlockViewProps } from "../../block.types";
import { Text } from "../../primitives/Text/Text";
import { ProductPlaceholder } from "../ProductPlaceholder";

export function ProductDescription({ ref, id, isEditing, ...style }: BlockViewProps<"ProductDescription"> & { isEditing: boolean }) {
  const description = useScopedProduct((s) => s.product.description);
  if (description === null)
    return <ProductPlaceholder ref={ref} id={id} label="Mô tả sản phẩm" isEditing={isEditing} />;
  return <Text ref={ref} id={id} {...style} text={description} />;
}
