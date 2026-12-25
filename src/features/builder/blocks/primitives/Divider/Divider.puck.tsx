import { colorField, fieldTabs, numberField } from "../../../fields";
import type { BlockEditorConfig } from "../../editor.types";

export const dividerEditor: BlockEditorConfig<"Divider"> = {
  label: "Đường kẻ",
  fields: {
    color: colorField("Màu đường kẻ"),
    thickness: numberField("Độ dày (px)", 1, 40),
  },
  renderFields: fieldTabs({ "Giao diện": ["color", "thickness"] }),
  defaultProps: { color: "#e2e8f0", thickness: 1 },
};
