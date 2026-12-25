import {
  alignField,
  colorField,
  fieldTabs,
  numberField,
  responsiveField,
} from "../../../fields";
import type { BlockEditorConfig } from "../../editor.types";

export const textEditor: BlockEditorConfig<"Text"> = {
  label: "Văn bản",
  fields: {
    text: { type: "textarea", label: "Nội dung" },
    fontSize: responsiveField("Cỡ chữ (px)", 10, 72),
    lineHeight: numberField("Giãn dòng", 1, 3, 0.1),
    color: colorField("Màu chữ"),
    align: alignField("Căn chữ"),
  },
  renderFields: fieldTabs({
    "Nội dung": ["text"],
    "Giao diện": ["color", "align", "lineHeight", "fontSize"],
  }),
  defaultProps: {
    text: "Nhập nội dung văn bản tại đây.",
    fontSize: { desktop: 16 },
    lineHeight: 1.6,
    color: "#475569",
    align: "left",
  },
};
