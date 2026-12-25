import { flexValue, px } from "../../../utils/style";
import type { BlockViewProps } from "../../block.types";

export function Stack({
  ref,
  id,
  items: Items,
  direction,
  gap,
  alignItems,
  justifyContent,
}: BlockViewProps<"Stack">) {
  return (
    <div ref={ref} data-block-id={id} className="min-w-0">
      <Items
        className={
          direction === "horizontal" ? "flex flex-row flex-wrap" : "flex flex-col"
        }
        style={{
          gap: px(gap),
          alignItems: flexValue(alignItems),
          justifyContent: flexValue(justifyContent),
        }}
      />
    </div>
  );
}
