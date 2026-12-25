import { fieldTabs } from "../../../fields";
import type { BlockEditorConfig } from "../../editor.types";
import { headingEditor } from "../../primitives/Heading/Heading.puck";

const { level, fontSize, fontWeight, color, align } = headingEditor.fields!;

export const productTitleEditor: BlockEditorConfig<"ProductTitle"> = {
  label: "Tên sản phẩm",
  fields: { level, fontSize, fontWeight, color, align },
  renderFields: fieldTabs({
    "Nội dung": ["level"],
    "Giao diện": ["color", "align", "fontWeight", "fontSize"],
  }),
  defaultProps: {
    level: "h2",
    fontSize: { desktop: 32, tablet: 28, mobile: 24 },
    fontWeight: 700,
    color: "#0f172a",
    align: "left",
  },
};
