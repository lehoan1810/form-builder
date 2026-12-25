import { px } from "../../../utils/style";
import type { BlockViewProps } from "../../block.types";

/** Chỉ lo nền và đệm. Bố cục cột là Container > Row > Column thật trong tài liệu nên sửa được như mọi block. */
export function Hero({
  ref,
  id,
  items: Items,
  backgroundColor,
  paddingY,
  paddingX,
}: BlockViewProps<"Hero">) {
  return (
    <section
      ref={ref}
      data-block-id={id}
      // Đích của hành động Cuộn tới khu vực.
      id={id}
      style={{
        backgroundColor,
        paddingBlock: px(paddingY),
        paddingInline: px(paddingX),
      }}
    >
      <Items />
    </section>
  );
}
