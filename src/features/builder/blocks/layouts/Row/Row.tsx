import { px, responsiveVars } from "../../../utils/style";
import type { BlockViewProps } from "../../block.types";

/** Chỉ chứa Column, nên thả một Column lên Column khác luôn là đổi thứ tự chứ không lồng vào nhau. */
export function Row({ ref, id, items: Items, columns, gap }: BlockViewProps<"Row">) {
  return (
    <div ref={ref} data-block-id={id} className="w-full min-w-0">
      <Items
        className="block-grid-columns grid"
        style={{ ...responsiveVars("cols", columns), gap: px(gap) }}
      />
    </div>
  );
}
