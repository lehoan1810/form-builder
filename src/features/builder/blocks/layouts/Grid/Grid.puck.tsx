import { fieldTabs, itemsAlignField, numberField, responsiveField } from "../../../fields";
import { slotField } from "../../../schemas/nesting";
import type { BlockEditorConfig } from "../../editor.types";

export const gridEditor: BlockEditorConfig<"Grid"> = {
  label: "Lưới",
  fields: {
    items: slotField("Grid"),
    columns: responsiveField("Số cột", 1, 12),
    gap: numberField("Khoảng cách (px)"),
    alignItems: itemsAlignField("Căn dọc"),
  },
  renderFields: fieldTabs({ "Bố cục": ["columns", "gap", "alignItems"] }),
  defaultProps: {
    items: [],
    columns: { desktop: 3, tablet: 2, mobile: 1 },
    gap: 24,
    alignItems: "start",
  },
};
