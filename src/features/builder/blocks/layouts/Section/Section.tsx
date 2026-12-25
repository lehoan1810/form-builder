import { px } from "../../../utils/style";
import type { BlockViewProps } from "../../block.types";

export function Section({
  ref,
  id,
  items: Items,
  backgroundColor,
  paddingTop,
  paddingBottom,
  paddingLeft,
  paddingRight,
  minHeight,
}: BlockViewProps<"Section">) {
  return (
    <section
      ref={ref}
      data-block-id={id}
      // Đích của hành động Cuộn tới khu vực.
      id={id}
      style={{
        backgroundColor,
        paddingTop: px(paddingTop),
        paddingBottom: px(paddingBottom),
        paddingLeft: px(paddingLeft),
        paddingRight: px(paddingRight),
        minHeight: px(minHeight),
      }}
    >
      <Items />
    </section>
  );
}
