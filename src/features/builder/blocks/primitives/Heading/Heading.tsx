import { responsiveVars } from "../../../utils/style";
import type { BlockViewProps } from "../../block.types";

export function Heading({
  ref,
  id,
  text,
  level: Tag = "h2",
  fontSize,
  fontWeight,
  color,
  align,
}: BlockViewProps<"Heading">) {
  return (
    <Tag
      ref={ref}
      data-block-id={id}
      className="block-font-size leading-tight tracking-tight wrap-break-word"
      style={{
        ...responsiveVars("fs", fontSize, "px"),
        fontWeight,
        color,
        textAlign: align,
      }}
    >
      {text}
    </Tag>
  );
}
