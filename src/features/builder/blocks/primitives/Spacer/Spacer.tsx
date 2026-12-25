import { responsiveVars } from "../../../utils/style";
import type { BlockViewProps } from "../../block.types";

export function Spacer({ ref, id, height }: BlockViewProps<"Spacer">) {
  return (
    <div
      ref={ref}
      data-block-id={id}
      aria-hidden
      className="block-height w-full shrink-0"
      style={responsiveVars("h", height, "px")}
    />
  );
}
