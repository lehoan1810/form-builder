import { colorField, fieldTabs, numberField } from "../../../fields";
import { slotField } from "../../../schemas/nesting";
import type { BlockEditorConfig } from "../../editor.types";

export const sectionEditor: BlockEditorConfig<"Section"> = {
  label: "Khu vực",
  fields: {
    items: slotField("Section"),
    backgroundColor: colorField("Màu nền"),
    paddingTop: numberField("Đệm trên (px)"),
    paddingBottom: numberField("Đệm dưới (px)"),
    paddingLeft: numberField("Đệm trái (px)"),
    paddingRight: numberField("Đệm phải (px)"),
    minHeight: numberField("Chiều cao tối thiểu (px)"),
  },
  renderFields: fieldTabs({
    "Giao diện": ["backgroundColor"],
    "Bố cục": ["paddingTop", "paddingBottom", "paddingLeft", "paddingRight", "minHeight"],
  }),
  defaultProps: {
    items: [],
    backgroundColor: "#ffffff",
    paddingTop: 48,
    paddingBottom: 48,
    paddingLeft: 24,
    paddingRight: 24,
    minHeight: 0,
  },
};
