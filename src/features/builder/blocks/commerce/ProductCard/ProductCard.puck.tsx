import { fieldTabs, numberField, productField } from "../../../fields";
import type { BlockEditorConfig } from "../../editor.types";

export const productCardEditor: BlockEditorConfig<"ProductCard"> = {
  label: "Thẻ sản phẩm",
  fields: {
    productId: productField("Sản phẩm"),
    borderRadius: numberField("Bo góc ảnh (px)", 0, 200),
  },
  renderFields: fieldTabs({ "Nội dung": ["productId"], "Giao diện": ["borderRadius"] }),
  defaultProps: { productId: "", borderRadius: 12 },
};
