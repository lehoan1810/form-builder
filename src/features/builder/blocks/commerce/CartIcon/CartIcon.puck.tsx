import { colorField, fieldTabs } from "../../../fields";
import type { BlockEditorConfig } from "../../editor.types";

export const cartIconEditor: BlockEditorConfig<"CartIcon"> = {
  label: "Biểu tượng giỏ hàng",
  fields: { color: colorField("Màu biểu tượng") },
  renderFields: fieldTabs({ "Giao diện": ["color"] }),
  defaultProps: { color: "#0f172a" },
};
