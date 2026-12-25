import { flexValue, px } from "../../../utils/style";
import type { BlockViewProps } from "../../block.types";

/**
 * Slot giãn hết chiều cao hàng để vùng thả lớn hơn nội dung: Puck chừa 6px ở mép slot,
 * slot ôm sát nội dung sẽ khó thả vào cuối.
 * Ngăn xếp giãn hết chiều ngang, nếu không sẽ co về 0 khi còn rỗng.
 */
export function Column({
  ref,
  id,
  items: Items,
  gap,
  alignItems,
  justifyContent,
}: BlockViewProps<"Column">) {
  return (
    <div ref={ref} data-block-id={id} className="flex min-w-0 flex-col">
      <Items
        className="flex flex-1 flex-col [&>[data-block-id^=Stack-]]:self-stretch"
        style={{
          gap: px(gap),
          alignItems: flexValue(alignItems),
          justifyContent: flexValue(justifyContent),
        }}
      />
    </div>
  );
}
