import { fieldTabs, responsiveField } from "../../../fields";
import type { BlockEditorConfig } from "../../editor.types";

export const spacerEditor: BlockEditorConfig<"Spacer"> = {
  label: "Khoảng trống",
  fields: { height: responsiveField("Chiều cao (px)", 1, 400) },
  renderFields: fieldTabs({ "Bố cục": ["height"] }),
  defaultProps: { height: { desktop: 40 } },
};
