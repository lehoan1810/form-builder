import type { Metadata } from "@puckeditor/core";
import type { Product } from "@/features/commerce/products/product";
import type { BuilderData, ButtonAction } from "../types/blocks";

export type ProductLookup =
  | { status: "ready" | "inactive"; product: Product }
  | { status: "unset" | "loading" | "error" | "missing"; product: null };

export function toLookup(productId: string | null | undefined, product: Product | null | undefined): ProductLookup {
  if (!productId) return { status: "unset", product: null };
  if (!product) return { status: "missing", product: null };
  return { status: product.status === "active" ? "ready" : "inactive", product };
}

/** Trang public truyền `products` cho cả trang; editor truyền `lookup` riêng cho từng block (withProduct). */
export type ProductMetadata = { products?: Record<string, Product>; lookup?: ProductLookup };

export function lookupProduct(metadata: Metadata, productId: string | null | undefined): ProductLookup {
  const { products, lookup }: ProductMetadata = metadata;
  return lookup ?? toLookup(productId, productId ? products?.[productId] : null);
}

/** Sản phẩm gắn riêng cho nút, nếu có. */
export const actionProductId = (action: ButtonAction | null | undefined) =>
  action && "productId" in action ? action.productId : undefined;

type Node = { props: { productId?: unknown; items?: unknown; action?: ButtonAction | null } };

/** Các mã sản phẩm được dùng trong trang, đã bỏ trùng. */
export function collectProductIds(data: BuilderData): string[] {
  const ids = new Set<string>();
  const walk = (nodes: Node[]) => {
    for (const { props } of nodes) {
      for (const id of [props.productId, actionProductId(props.action)])
        if (typeof id === "string" && id) ids.add(id);
      if (Array.isArray(props.items)) walk(props.items);
    }
  };
  walk(data.content as Node[]);
  return [...ids];
}
