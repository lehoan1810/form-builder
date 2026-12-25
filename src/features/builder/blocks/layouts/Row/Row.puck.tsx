import { fieldTabs, numberField, responsiveField } from "../../../fields";
import { slotField } from "../../../schemas/nesting";
import type { BlockEditorConfig } from "../../editor.types";
import { columnEditor } from "../Column/Column.puck";

export const rowEditor: BlockEditorConfig<"Row"> = {
  label: "Hàng",
  fields: {
    items: slotField("Row"),
    columns: responsiveField("Số cột trên một hàng", 1, 12),
    gap: numberField("Khoảng cách cột (px)"),
  },
  renderFields: fieldTabs({ "Bố cục": ["columns", "gap"] }),
  defaultProps: {
    items: [
      { type: "Column", props: { ...columnEditor.defaultProps } },
      { type: "Column", props: { ...columnEditor.defaultProps } },
    ],
    columns: { desktop: 2, tablet: 2, mobile: 1 },
    gap: 24,
  },
};
