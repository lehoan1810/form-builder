import { px, responsiveVars } from "../../../utils/style";
import type { BlockViewProps } from "../../block.types";

export function Grid({
  ref,
  id,
  items: Items,
  columns,
  gap,
  alignItems,
}: BlockViewProps<"Grid">) {
  return (
    <div ref={ref} data-block-id={id} className="w-full min-w-0">
      <Items
        className="block-grid-columns grid"
        style={{ ...responsiveVars("cols", columns), gap: px(gap), alignItems }}
      />
    </div>
  );
}
