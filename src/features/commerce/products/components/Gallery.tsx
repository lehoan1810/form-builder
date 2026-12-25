"use client";

import { useState } from "react";
import { ImageWithFallback } from "@/components/ImageWithFallback";
import type { Product, ProductVariant } from "../product";

export function Gallery({ product, variant }: { product: Product; variant: ProductVariant }) {
  // Ảnh khách tự chọn chỉ có hiệu lực với biến thể hiện tại; đổi biến thể thì quay về ảnh của biến thể đó.
  const [picked, setPicked] = useState<{ variantId: string; src: string } | null>(null);
  const images = [...new Set([...product.images, ...product.variants.flatMap((v) => v.image ?? [])])];
  const current = picked?.variantId === variant.id ? picked.src : (variant.image ?? images[0]);

  return (
    <div className="grid gap-3">
      <div className="aspect-square overflow-hidden rounded-xl">
        <ImageWithFallback src={current} alt={product.name} emptyLabel="Chưa có ảnh" className="block size-full object-cover" />
      </div>
      {images.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {images.map((src, index) => (
            <button
              key={src}
              type="button"
              aria-label={`Xem ảnh ${index + 1}`}
              aria-pressed={src === current}
              className="size-16 overflow-hidden rounded-lg border-2 border-transparent outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 aria-pressed:border-slate-900"
              onClick={() => setPicked({ variantId: variant.id, src })}
            >
              <ImageWithFallback src={src} alt="" className="block size-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
