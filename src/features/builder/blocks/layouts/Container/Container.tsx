import { px } from "../../../utils/style";
import type { BlockViewProps } from "../../block.types";

export function Container({
  ref,
  id,
  items: Items,
  maxWidth,
  align = "center",
  padding,
}: BlockViewProps<"Container">) {
  return (
    <div
      ref={ref}
      data-block-id={id}
      className="w-full"
      style={{
        maxWidth: px(maxWidth),
        padding: px(padding),
        marginLeft: align === "left" ? 0 : "auto",
        marginRight: align === "right" ? 0 : "auto",
      }}
    >
      <Items />
    </div>
  );
}
