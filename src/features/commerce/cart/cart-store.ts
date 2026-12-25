import { createJSONStorage, persist } from "zustand/middleware";
import { createStore } from "zustand/vanilla";
import { maxQuantity, type ProductVariant } from "../products/product";

export type CartItem = { productId: string; variantId: string; quantity: number };
export type CartMode = "preview" | "published";

export type CartState = {
  items: CartItem[];
  isOpen: boolean;
  /** Thông báo ngắn cho khách; `at` đổi mỗi lần để cùng một nội dung vẫn hiện lại. */
  notice: { text: string; at: number } | null;
  add: (variant: ProductVariant, quantity: number) => void;
  setQuantity: (variantId: string, quantity: number) => void;
  remove: (variantId: string) => void;
  clear: () => void;
  open: () => void;
  close: () => void;
  dismissNotice: () => void;
};

const MAX_PER_ITEM = 99;

/** localStorage do người dùng sửa được: chỉ giữ các dòng hợp lệ, bỏ dòng trùng. */
export function sanitizeItems(value: unknown): CartItem[] {
  if (!Array.isArray(value)) return [];
  const items = new Map<string, CartItem>();
  for (const raw of value) {
    const { productId, variantId, quantity } = (raw ?? {}) as Record<string, unknown>;
    if (typeof productId !== "string" || typeof variantId !== "string") continue;
    if (typeof quantity !== "number" || !Number.isInteger(quantity) || quantity < 1) continue;
    items.set(variantId, { productId, variantId, quantity: Math.min(quantity, MAX_PER_ITEM) });
  }
  return [...items.values()];
}

/** Chỉ lưu mã và số lượng: giá và tồn kho luôn đọc lại từ API. */
export function createCartStore(websiteId: string, mode: CartMode) {
  return createStore<CartState>()(
    persist(
      (set, get) => ({
        items: [],
        isOpen: false,
        notice: null,
        add: (variant, quantity) => {
          const { items } = get();
          const current = items.find((item) => item.variantId === variant.id);
          const max = maxQuantity(variant);
          const wanted = (current?.quantity ?? 0) + Math.max(1, Math.trunc(quantity) || 1);
          if (max < 1) return set({ notice: { text: "Sản phẩm đã hết hàng.", at: Date.now() } });

          const next = { productId: variant.productId, variantId: variant.id, quantity: Math.min(wanted, max) };
          set({
            items: current ? items.map((item) => (item === current ? next : item)) : [...items, next],
            notice: {
              text: wanted > max ? `Chỉ có thể mua tối đa ${max} sản phẩm này.` : "Đã thêm vào giỏ hàng.",
              at: Date.now(),
            },
          });
        },
        setQuantity: (variantId, quantity) =>
          set(({ items }) => ({
            items: items.map((item) =>
              item.variantId === variantId
                ? { ...item, quantity: Math.min(MAX_PER_ITEM, Math.max(1, Math.trunc(quantity) || 1)) }
                : item,
            ),
          })),
        remove: (variantId) =>
          set(({ items }) => ({ items: items.filter((item) => item.variantId !== variantId) })),
        clear: () => set({ items: [] }),
        open: () => set({ isOpen: true, notice: null }),
        close: () => set({ isOpen: false }),
        dismissNotice: () => set({ notice: null }),
      }),
      {
        // Bản xem trước và trang thật không dùng chung giỏ hàng.
        name: `cart:${websiteId}:${mode}`,
        storage: createJSONStorage(() => localStorage),
        partialize: ({ items }) => ({ items }),
        merge: (saved, state) => ({
          ...state,
          items: sanitizeItems((saved as { items?: unknown } | undefined)?.items),
        }),
        // HTML từ server luôn là giỏ trống; CartProvider khôi phục sau khi hydrate.
        skipHydration: true,
      },
    ),
  );
}
