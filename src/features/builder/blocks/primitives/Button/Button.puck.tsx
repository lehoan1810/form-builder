import { actionField, colorField, fieldTabs, numberField } from "../../../fields";
import type { BlockEditorConfig } from "../../editor.types";

export const buttonEditor: BlockEditorConfig<"Button"> = {
  label: "Nút bấm",
  fields: {
    label: { type: "text", label: "Nhãn" },
    action: actionField("Khi bấm"),
    variant: {
      type: "select",
      label: "Kiểu nút",
      options: [
        { label: "Nền đặc", value: "solid" },
        { label: "Viền", value: "outline" },
        { label: "Trong suốt", value: "ghost" },
      ],
    },
    backgroundColor: colorField("Màu nền"),
    textColor: colorField("Màu chữ"),
    borderRadius: numberField("Bo góc (px)", 0, 100),
    paddingX: numberField("Đệm ngang (px)", 0, 120),
    paddingY: numberField("Đệm dọc (px)", 0, 80),
  },
  renderFields: fieldTabs({
    "Nội dung": ["label", "action"],
    "Giao diện": ["variant", "backgroundColor", "textColor", "borderRadius"],
    "Bố cục": ["paddingX", "paddingY"],
  }),
  defaultProps: {
    label: "Nút bấm",
    action: { type: "OPEN_URL", url: "#" },
    variant: "solid",
    backgroundColor: "#4f46e5",
    textColor: "#ffffff",
    borderRadius: 10,
    paddingX: 24,
    paddingY: 12,
  },
};
