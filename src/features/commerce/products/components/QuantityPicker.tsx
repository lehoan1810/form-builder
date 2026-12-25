"use client";

const BUTTON =
  "grid size-10 place-items-center text-lg outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-30";

export function QuantityPicker({
  quantity,
  max,
  stock,
  onChange,
}: {
  quantity: number;
  max: number;
  stock: number;
  onChange: (quantity: number) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-3 text-slate-900">
      <div role="group" aria-label="Số lượng" className="flex items-center rounded-lg border border-slate-300">
        <button type="button" aria-label="Giảm số lượng" className={BUTTON} disabled={quantity <= 1} onClick={() => onChange(quantity - 1)}>
          −
        </button>
        <output aria-live="polite" className="min-w-8 text-center text-sm font-medium tabular-nums">
          {quantity}
        </output>
        <button type="button" aria-label="Tăng số lượng" className={BUTTON} disabled={quantity >= max} onClick={() => onChange(quantity + 1)}>
          +
        </button>
      </div>
      <span role="status" className={`text-sm ${stock ? "text-slate-500" : "font-medium text-red-600"}`}>
        {stock ? `Còn ${stock} sản phẩm` : "Hết hàng"}
      </span>
    </div>
  );
}
