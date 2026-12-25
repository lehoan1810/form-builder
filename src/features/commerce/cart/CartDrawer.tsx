"use client";

import { QueryClient, QueryClientProvider, useQueries } from "@tanstack/react-query";
import { X } from "lucide-react";
import { useLayoutEffect, useRef } from "react";
import { Button } from "@/components/Button";
import { ImageWithFallback } from "@/components/ImageWithFallback";
import { QuantityPicker } from "../products/components/QuantityPicker";
import { formatVnd, maxQuantity } from "../products/product";
import { productQuery } from "../products/queries";
import type { CartItem } from "./cart-store";
import { useCart } from "./CartProvider";

// Module này chỉ chạy ở trình duyệt; giữ cache qua các lần đóng mở giỏ.
const queryClient = new QueryClient();

export default function CartDrawer() {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = useCart((s) => s.close)!;

  // <dialog> gốc lo giữ focus, phím Esc và trả focus về nút đã mở.
  useLayoutEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-label="Giỏ hàng"
      className="m-0 ml-auto h-dvh max-h-none w-full max-w-md bg-white text-slate-900 shadow-xl backdrop:bg-slate-900/40"
      onClose={(event) => !event.currentTarget.open && close()}
      onClick={(event) => event.target === event.currentTarget && close()}
    >
      <div className="flex h-full flex-col">
        <header className="flex items-center justify-between border-b border-slate-200 p-4">
          <h2 className="text-lg font-semibold">Giỏ hàng</h2>
          <Button variant="ghost" aria-label="Đóng giỏ hàng" onClick={close}>
            <X />
          </Button>
        </header>
        <QueryClientProvider client={queryClient}>
          <CartContents />
        </QueryClientProvider>
      </div>
    </dialog>
  );
}

function CartContents() {
  const items = useCart((s) => s.items) ?? [];
  const clear = useCart((s) => s.clear)!;
  const productIds = [...new Set(items.map((item) => item.productId))];
  const queries = useQueries({ queries: productIds.map(productQuery) });

  if (items.length === 0)
    return <p className="p-8 text-center text-slate-500">Giỏ hàng đang trống.</p>;
  if (queries.some((query) => query.isError))
    return (
      <div role="alert" className="grid justify-items-center gap-3 p-8 text-center text-red-700">
        Không tải được thông tin sản phẩm.
        <Button variant="outline" onClick={() => queries.forEach((query) => query.isError && void query.refetch())}>
          Thử lại
        </Button>
      </div>
    );
  if (queries.some((query) => query.isPending))
    return <p role="status" className="p-8 text-center text-slate-500">Đang tải giỏ hàng…</p>;

  const lines = items.map((item) => {
    const product = queries[productIds.indexOf(item.productId)].data;
    const variant = product?.status === "active" ? product.variants.find((v) => v.id === item.variantId) : undefined;
    return { item, product, variant };
  });
  // Tạm tính để hiển thị; tổng tiền chính thức do server tính khi đặt hàng.
  const subtotal = lines.reduce(
    (sum, { item, variant }) => sum + (variant?.stock ? variant.price * item.quantity : 0),
    0,
  );

  return (
    <>
      <ul className="flex-1 list-none divide-y divide-slate-200 overflow-y-auto overscroll-contain px-4">
        {lines.map(({ item, product, variant }) => (
          <li key={item.variantId} className="flex gap-3 py-4">
            <div className="size-20 shrink-0 overflow-hidden rounded-lg bg-slate-100">
              {product && (variant?.image ?? product.images[0]) && (
                <ImageWithFallback
                  src={variant?.image ?? product.images[0]}
                  alt=""
                  className="block size-full object-cover"
                />
              )}
            </div>
            <div className="grid min-w-0 flex-1 gap-2">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="line-clamp-2 text-sm font-medium">{product?.name ?? "Sản phẩm không còn tồn tại"}</p>
                  {variant && (
                    <p className="text-sm text-slate-500">{Object.values(variant.attributes).join(", ")}</p>
                  )}
                </div>
                <RemoveButton item={item} name={product?.name} />
              </div>
              {variant ? (
                <ItemQuantity item={item} max={maxQuantity(variant)} stock={variant.stock} />
              ) : (
                <p className="text-sm font-medium text-red-600">Không còn được bán</p>
              )}
              {variant && item.quantity > variant.stock && variant.stock > 0 && (
                <p className="text-sm text-red-600">Số lượng vượt quá hàng còn lại.</p>
              )}
              {variant && variant.stock > 0 && (
                <p className="text-sm font-semibold tabular-nums">{formatVnd(variant.price * item.quantity)}</p>
              )}
            </div>
          </li>
        ))}
      </ul>
      <footer className="grid gap-3 border-t border-slate-200 p-4">
        <p className="flex justify-between font-semibold">
          <span>Tạm tính</span>
          <span data-testid="cart-subtotal" className="tabular-nums">{formatVnd(subtotal)}</span>
        </p>
        <Button variant="ghost" onClick={clear}>
          Xóa tất cả
        </Button>
      </footer>
    </>
  );
}

function RemoveButton({ item, name }: { item: CartItem; name: string | undefined }) {
  const remove = useCart((s) => s.remove)!;
  return (
    <Button variant="ghost" aria-label={`Xóa ${name ?? "sản phẩm"}`} onClick={() => remove(item.variantId)}>
      <X />
    </Button>
  );
}

function ItemQuantity({ item, max, stock }: { item: CartItem; max: number; stock: number }) {
  const setQuantity = useCart((s) => s.setQuantity)!;
  return (
    <QuantityPicker
      quantity={item.quantity}
      max={max}
      stock={stock}
      onChange={(quantity) => setQuantity(item.variantId, Math.min(quantity, Math.max(1, max)))}
    />
  );
}
