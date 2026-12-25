"use client";

import type { PuckComponent } from "@puckeditor/core";
import { useQuery } from "@tanstack/react-query";
import { productQuery } from "@/features/commerce/products/queries";
import { toLookup, type ProductLookup, type ProductMetadata } from "../../utils/product-lookup";

/**
 * Trong editor, từng block tự theo dõi sản phẩm của nó: đổi sản phẩm không render lại phần còn lại của canvas.
 * Các mã được hỏi cùng lúc vẫn gộp vào một request (xem loadProduct).
 */
export function withProduct<P extends { productId: string }>(Render: PuckComponent<P>): PuckComponent<P> {
  return function ProductBoundBlock(props) {
    const productId = props.productId ?? "";
    const { data, isPending, isError } = useQuery(productQuery(productId));
    let lookup: ProductLookup = toLookup(productId, data);
    if (productId && !data && isPending) lookup = { status: "loading", product: null };
    if (productId && !data && isError) lookup = { status: "error", product: null };
    const metadata: ProductMetadata = { lookup };
    return <Render {...props} puck={{ ...props.puck, metadata }} />;
  };
}
