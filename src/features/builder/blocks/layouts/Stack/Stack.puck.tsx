import { fieldTabs, itemsAlignField, justifyField, numberField } from "../../../fields";
import { slotField } from "../../../schemas/nesting";
import type { BlockEditorConfig } from "../../editor.types";

export const stackEditor: BlockEditorConfig<"Stack"> = {
  label: "Ngăn xếp",
  fields: {
    items: slotField("Stack"),
    direction: {
      type: "radio",
      label: "Hướng",
      options: [
        { label: "Dọc", value: "vertical" },
        { label: "Ngang", value: "horizontal" },
      ],
    },
    gap: numberField("Khoảng cách (px)"),
    alignItems: itemsAlignField("Căn phần tử"),
    justifyContent: justifyField("Phân bố"),
  },
  renderFields: fieldTabs({
    "Bố cục": ["direction", "gap", "alignItems", "justifyContent"],
  }),
  defaultProps: {
    items: [],
    direction: "vertical",
    gap: 16,
    alignItems: "start",
    justifyContent: "start",
  },
};
