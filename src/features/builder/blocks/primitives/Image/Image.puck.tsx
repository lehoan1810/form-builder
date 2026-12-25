import { fieldTabs, numberField } from "../../../fields";
import type { BlockEditorConfig } from "../../editor.types";

export const imageEditor: BlockEditorConfig<"Image"> = {
  label: "Hình ảnh",
  fields: {
    src: { type: "text", label: "Đường dẫn ảnh" },
    alt: { type: "text", label: "Mô tả ảnh (alt)" },
    width: numberField("Chiều rộng (%)", 10, 100),
    aspectRatio: {
      type: "select",
      label: "Tỷ lệ khung hình",
      options: [
        { label: "Tự động", value: "auto" },
        ...(["1/1", "4/3", "3/2", "16/9", "3/4"] as const).map((value) => ({
          label: value.replace("/", ":"),
          value,
        })),
      ],
    },
    objectFit: {
      type: "select",
      label: "Cách lấp khung",
      options: [
        { label: "Phủ kín", value: "cover" },
        { label: "Vừa khung", value: "contain" },
        { label: "Kéo giãn", value: "fill" },
      ],
    },
    borderRadius: numberField("Bo góc (px)", 0, 200),
  },
  renderFields: fieldTabs({
    "Nội dung": ["src", "alt"],
    "Giao diện": ["objectFit", "borderRadius"],
    "Bố cục": ["width", "aspectRatio"],
  }),
  defaultProps: {
    src: "/images/hero.svg",
    alt: "Hình minh họa",
    width: 100,
    aspectRatio: "4/3",
    objectFit: "cover",
    borderRadius: 16,
  },
};
