"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { useStore } from "zustand";
import { createStore } from "zustand/vanilla";
import type { Product } from "./product";
import { createProductStore, type ProductState } from "./product-store";

const NO_PRODUCT = createStore<ProductState | null>(() => null);
const ScopeContext = createContext<ReturnType<typeof createProductStore> | null>(null);

/** Mỗi instance có store riêng, nên hai khu vực cùng một sản phẩm vẫn độc lập. */
export function ProductScope({ product, children }: { product: Product | null; children: ReactNode }) {
  const store = useMemo(() => product && createProductStore(product), [product]);
  return <ScopeContext value={store}>{children}</ScopeContext>;
}

/**
 * Chỉ render lại khi giá trị được chọn thay đổi. Trả về null khi nằm ngoài ProductScope hoặc chưa có sản phẩm.
 * Selector phải trả về giá trị nguyên thủy hoặc reference có sẵn trong state.
 */
export function useScopedProduct<T>(selector: (state: ProductState) => T): T | null {
  const store = useContext(ScopeContext);
  return useStore(store ?? NO_PRODUCT, (state) => state && selector(state));
}
