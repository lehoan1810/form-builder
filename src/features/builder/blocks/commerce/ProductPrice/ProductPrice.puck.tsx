import { alignField, colorField, fieldTabs, responsiveField } from "../../../fields";
import type { BlockEditorConfig } from "../../editor.types";

export const productPriceEditor: BlockEditorConfig<"ProductPrice"> = {
  label: "Giá sản phẩm",
  fields: {
    fontSize: responsiveField("Cỡ chữ (px)", 10, 120),
    color: colorField("Màu chữ"),
    align: alignField("Căn chữ"),
  },
  renderFields: fieldTabs({ "Giao diện": ["color", "align", "fontSize"] }),
  defaultProps: { fontSize: { desktop: 28, mobile: 24 }, color: "#0f172a", align: "left" },
};
