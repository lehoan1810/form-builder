import { fieldTabs } from "../../../fields";
import type { BlockEditorConfig } from "../../editor.types";
import { textEditor } from "../../primitives/Text/Text.puck";

const { fontSize, lineHeight, color, align } = textEditor.fields!;

export const productDescriptionEditor: BlockEditorConfig<"ProductDescription"> = {
  label: "Mô tả sản phẩm",
  fields: { fontSize, lineHeight, color, align },
  renderFields: fieldTabs({ "Giao diện": ["color", "align", "lineHeight", "fontSize"] }),
  defaultProps: { fontSize: { desktop: 16 }, lineHeight: 1.6, color: "#475569", align: "left" },
};
