import { px } from "../../../utils/style";
import type { BlockViewProps } from "../../block.types";

export function Divider({ ref, id, color, thickness }: BlockViewProps<"Divider">) {
  return (
    <hr
      ref={ref}
      data-block-id={id}
      className="w-full border-0"
      style={{ backgroundColor: color, height: px(thickness) }}
    />
  );
}
