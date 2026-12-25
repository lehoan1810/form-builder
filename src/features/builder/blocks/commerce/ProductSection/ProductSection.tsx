import { ProductScope } from "@/features/commerce/products/ProductScope";
import { px } from "../../../utils/style";
import type { ProductLookup } from "../../../utils/product-lookup";
import type { BlockViewProps } from "../../block.types";
import { ProductNotice } from "../ProductNotice";

type Props = Omit<BlockViewProps<"ProductSection">, "productId"> & { lookup: ProductLookup; isEditing: boolean };

export function ProductSection({ ref, id, items: Items, backgroundColor, paddingY, paddingX, lookup, isEditing }: Props) {
  // Editor luôn giữ slot để sửa được; trang public ẩn cả khu vực khi sản phẩm không còn bán.
  const hidden = !isEditing && (lookup.status === "missing" || lookup.status === "inactive");
  return (
    <section
      ref={ref}
      data-block-id={id}
      // Đích của hành động Cuộn tới khu vực.
      id={id}
      style={{ backgroundColor, paddingBlock: px(paddingY), paddingInline: px(paddingX) }}
    >
      <ProductNotice status={lookup.status} isEditing={isEditing} />
      {!hidden && (
        <ProductScope product={lookup.product}>
          <Items />
        </ProductScope>
      )}
    </section>
  );
}
