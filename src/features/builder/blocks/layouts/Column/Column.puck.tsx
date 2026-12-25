import { fieldTabs, itemsAlignField, justifyField, numberField } from "../../../fields";
import { slotField } from "../../../schemas/nesting";
import type { BlockEditorConfig } from "../../editor.types";

export const columnEditor: BlockEditorConfig<"Column"> = {
  label: "Cột",
  fields: {
    items: slotField("Column"),
    gap: numberField("Khoảng cách (px)"),
    alignItems: itemsAlignField("Căn ngang"),
    justifyContent: justifyField("Căn dọc"),
  },
  renderFields: fieldTabs({ "Bố cục": ["gap", "alignItems", "justifyContent"] }),
  defaultProps: { items: [], gap: 16, alignItems: "start", justifyContent: "start" },
};
