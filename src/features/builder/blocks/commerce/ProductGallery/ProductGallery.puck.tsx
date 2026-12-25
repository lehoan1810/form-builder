import { fieldTabs, numberField } from "../../../fields";
import type { BlockEditorConfig } from "../../editor.types";

export const productGalleryEditor: BlockEditorConfig<"ProductGallery"> = {
  label: "Thư viện ảnh sản phẩm",
  fields: { width: numberField("Chiều rộng (%)", 10, 100) },
  renderFields: fieldTabs({ "Bố cục": ["width"] }),
  defaultProps: { width: 100 },
};
