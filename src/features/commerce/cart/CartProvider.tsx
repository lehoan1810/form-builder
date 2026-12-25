"use client";

import { createContext, lazy, Suspense, useContext, useEffect, useState, type ReactNode } from "react";
import { useStore } from "zustand";
import { createStore } from "zustand/vanilla";
import { createCartStore, type CartMode, type CartState } from "./cart-store";

const NOTICE_MS = 3000;
const NO_CART = createStore<CartState | null>(() => null);
const CartContext = createContext<ReturnType<typeof createCartStore> | null>(null);
// Chỉ tải khi khách mở giỏ lần đầu.
const CartDrawer = lazy(() => import("./CartDrawer"));

/** Trả về null khi không có giỏ hàng, tức là trong editor. Chỉ render lại khi giá trị được chọn thay đổi. */
export function useCart<T>(selector: (state: CartState) => T): T | null {
  const store = useContext(CartContext);
  return useStore(store ?? NO_CART, (state) => state && selector(state));
}

export function CartProvider({
  websiteId,
  mode,
  children,
}: {
  websiteId: string;
  mode: CartMode;
  children: ReactNode;
}) {
  const [store] = useState(() => createCartStore(websiteId, mode));

  useEffect(() => {
    void store.persist.rehydrate();
    // Tab khác vừa đổi giỏ: đọc lại để tab này không ghi đè mất.
    const onStorage = (event: StorageEvent) => {
      if (event.key === store.persist.getOptions().name) void store.persist.rehydrate();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [store]);

  return (
    <CartContext value={store}>
      {children}
      <CartOverlay />
    </CartContext>
  );
}

function CartOverlay() {
  const isOpen = useCart((s) => s.isOpen);
  const notice = useCart((s) => s.notice);
  const dismiss = useCart((s) => s.dismissNotice);

  useEffect(() => {
    if (!notice || !dismiss) return;
    const timer = setTimeout(dismiss, NOTICE_MS);
    return () => clearTimeout(timer);
  }, [notice, dismiss]);

  return (
    <>
      <div role="status" className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4">
        {notice && (
          <p className="rounded-lg bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-lg">{notice.text}</p>
        )}
      </div>
      {isOpen && (
        <Suspense>
          <CartDrawer />
        </Suspense>
      )}
    </>
  );
}
