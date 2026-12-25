import { ImageWithFallback } from "@/components/ImageWithFallback";
import { Price } from "@/features/commerce/products/components/Price";
import { isSoldOut } from "@/features/commerce/products/product";
import type { ProductLookup } from "../../../utils/product-lookup";
import { px } from "../../../utils/style";
import type { BlockViewProps } from "../../block.types";
import { ProductNotice } from "../ProductNotice";

type Props = Omit<BlockViewProps<"ProductCard">, "productId"> & { lookup: ProductLookup; isEditing: boolean };

/** Không có tương tác nên render hoàn toàn từ server; sản phẩm ngừng bán không hiện với khách. */
export function ProductCard({ ref, id, borderRadius, lookup, isEditing }: Props) {
  const { product, status } = lookup;
  if (!isEditing && status !== "ready") return null;
  const lowest = product && Math.min(...product.variants.map((v) => v.price));
  return (
    <article ref={ref} data-block-id={id} className="flex w-full min-w-0 flex-col gap-3">
      <ProductNotice status={status} isEditing={isEditing} />
      {product && lowest !== null && (
        <>
          <div className="relative aspect-square overflow-hidden" style={{ borderRadius: px(borderRadius) }}>
            <ImageWithFallback
              src={product.images[0]}
              alt={product.name}
              emptyLabel="Chưa có ảnh"
              lazy
              className="block size-full object-cover"
            />
            {isSoldOut(product) && (
              <span className="absolute top-2 left-2 rounded bg-slate-900 px-2 py-1 text-xs font-medium text-white">
                Hết hàng
              </span>
            )}
          </div>
          <h3 className="line-clamp-2 text-base font-medium text-slate-900" title={product.name}>
            {product.name}
          </h3>
          <p className="font-semibold text-slate-900 tabular-nums">
            <Price
              amount={lowest}
              compareAt={product.compareAtPrice}
              prefix={product.variants.some((v) => v.price !== lowest) ? "Từ " : undefined}
            />
          </p>
        </>
      )}
    </article>
  );
}
