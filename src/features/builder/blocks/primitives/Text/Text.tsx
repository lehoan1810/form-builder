import { responsiveVars } from "../../../utils/style";
import type { BlockViewProps } from "../../block.types";

export function Text({
  ref,
  id,
  text,
  fontSize,
  lineHeight,
  color,
  align,
}: BlockViewProps<"Text">) {
  return (
    <p
      ref={ref}
      data-block-id={id}
      className="block-font-size whitespace-pre-line wrap-break-word"
      style={{
        ...responsiveVars("fs", fontSize, "px"),
        lineHeight,
        color,
        textAlign: align,
      }}
    >
      {text}
    </p>
  );
}
