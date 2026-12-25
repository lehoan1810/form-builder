import { alignField, fieldTabs, numberField } from "../../../fields";
import { slotField } from "../../../schemas/nesting";
import type { BlockEditorConfig } from "../../editor.types";

export const containerEditor: BlockEditorConfig<"Container"> = {
  label: "Khung chứa",
  fields: {
    items: slotField("Container"),
    maxWidth: numberField("Chiều rộng tối đa (px)", 100, 2400),
    align: alignField("Vị trí ngang"),
    padding: numberField("Đệm (px)"),
  },
  renderFields: fieldTabs({ "Bố cục": ["maxWidth", "align", "padding"] }),
  defaultProps: { items: [], maxWidth: 1152, align: "center", padding: 16 },
};
