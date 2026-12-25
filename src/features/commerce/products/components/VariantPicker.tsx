"use client";

import { useId } from "react";
import { matchVariant, productOptions, type Product, type ProductVariant } from "../product";

export function VariantPicker({
  product,
  variant,
  onSelect,
}: {
  product: Product;
  variant: ProductVariant;
  onSelect: (name: string, value: string) => void;
}) {
  const group = useId();
  return (
    <div className="grid gap-4">
      {productOptions(product).map(({ name, values }) => (
        <fieldset key={name} className="min-w-0">
          <legend className="mb-2 text-sm font-medium text-slate-700">{name}</legend>
          <div className="flex flex-wrap gap-2">
            {values.map((value) => {
              const soldOut = !matchVariant(product, variant, name, value)?.stock;
              return (
                <label
                  key={value}
                  className={`relative cursor-pointer rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 has-checked:border-slate-900 has-checked:bg-slate-900 has-checked:text-white has-focus-visible:ring-2 has-focus-visible:ring-indigo-500 has-focus-visible:ring-offset-2 ${soldOut ? "line-through opacity-60" : ""}`}
                >
                  <input
                    type="radio"
                    className="sr-only"
                    name={`${group}-${name}`}
                    value={value}
                    aria-label={soldOut ? `${value} (hết hàng)` : value}
                    checked={variant.attributes[name] === value}
                    onChange={() => onSelect(name, value)}
                  />
                  {value}
                </label>
              );
            })}
          </div>
        </fieldset>
      ))}
    </div>
  );
}
