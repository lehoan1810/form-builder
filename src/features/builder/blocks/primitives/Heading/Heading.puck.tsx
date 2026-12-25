import { alignField, colorField, fieldTabs, responsiveField } from "../../../fields";
import type { BlockEditorConfig } from "../../editor.types";

export const headingEditor: BlockEditorConfig<"Heading"> = {
  label: "Tiêu đề",
  fields: {
    text: { type: "textarea", label: "Nội dung" },
    level: {
      type: "select",
      label: "Cấp tiêu đề",
      options: (["h1", "h2", "h3", "h4", "h5", "h6"] as const).map((level) => ({
        label: level.toUpperCase(),
        value: level,
      })),
    },
    fontSize: responsiveField("Cỡ chữ (px)", 10, 120),
    fontWeight: {
      type: "select",
      label: "Độ đậm",
      options: [
        { label: "Thường", value: 400 },
        { label: "Vừa", value: 500 },
        { label: "Đậm vừa", value: 600 },
        { label: "Đậm", value: 700 },
        { label: "Rất đậm", value: 800 },
      ],
    },
    color: colorField("Màu chữ"),
    align: alignField("Căn chữ"),
  },
  renderFields: fieldTabs({
    "Nội dung": ["text", "level"],
    "Giao diện": ["color", "align", "fontWeight", "fontSize"],
  }),
  defaultProps: {
    text: "Tiêu đề mới",
    level: "h2",
    fontSize: { desktop: 36, tablet: 32, mobile: 28 },
    fontWeight: 700,
    color: "#0f172a",
    align: "left",
  },
};
