"use client";

import { useScopedProduct } from "@/features/commerce/products/ProductScope";
import type { BlockViewProps } from "../../block.types";
import { Heading } from "../../primitives/Heading/Heading";
import { ProductPlaceholder } from "../ProductPlaceholder";

export function ProductTitle({ ref, id, isEditing, ...style }: BlockViewProps<"ProductTitle"> & { isEditing: boolean }) {
  const name = useScopedProduct((s) => s.product.name);
  if (name === null)
    return <ProductPlaceholder ref={ref} id={id} label="Tên sản phẩm" isEditing={isEditing} />;
  return <Heading ref={ref} id={id} {...style} text={name} />;
}
