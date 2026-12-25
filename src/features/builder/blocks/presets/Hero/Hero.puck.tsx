import type { Slot } from "@puckeditor/core";
import { colorField, fieldTabs, numberField } from "../../../fields";
import { slotField } from "../../../schemas/nesting";
import type { BlockEditorConfig } from "../../editor.types";
import { columnEditor } from "../../layouts/Column/Column.puck";
import { containerEditor } from "../../layouts/Container/Container.puck";
import { rowEditor } from "../../layouts/Row/Row.puck";
import { buttonEditor } from "../../primitives/Button/Button.puck";
import { headingEditor } from "../../primitives/Heading/Heading.puck";
import { imageEditor } from "../../primitives/Image/Image.puck";
import { textEditor } from "../../primitives/Text/Text.puck";

const heroColumn = { ...columnEditor.defaultProps, gap: 24, justifyContent: "center" as const };

const heroContent: Slot = [
  {
    type: "Heading",
    props: {
      ...headingEditor.defaultProps,
      text: "Giải pháp AI bán hàng tự động",
      level: "h1",
      fontSize: { desktop: 52, tablet: 36, mobile: 32 },
    },
  },
  {
    type: "Text",
    props: {
      ...textEditor.defaultProps,
      text: "Tự động tư vấn, chăm sóc khách hàng và hỗ trợ chốt đơn 24/7 trên mọi kênh bán hàng.",
      fontSize: { desktop: 18, tablet: 16 },
    },
  },
  {
    type: "Button",
    props: { ...buttonEditor.defaultProps, label: "Dùng thử miễn phí" },
  },
];

export const heroEditor: BlockEditorConfig<"Hero"> = {
  label: "Hero Banner",
  fields: {
    items: slotField("Hero"),
    backgroundColor: colorField("Màu nền"),
    paddingY: numberField("Đệm dọc (px)"),
    paddingX: numberField("Đệm ngang (px)"),
  },
  renderFields: fieldTabs({
    "Giao diện": ["backgroundColor"],
    "Bố cục": ["paddingY", "paddingX"],
  }),
  // Không khai báo id: Puck sinh id riêng cho từng node con mỗi lần chèn.
  defaultProps: {
    backgroundColor: "#f8fafc",
    paddingY: 80,
    paddingX: 24,
    items: [
      {
        type: "Container",
        props: {
          ...containerEditor.defaultProps,
          padding: 0,
          items: [
            {
              type: "Row",
              props: {
                ...rowEditor.defaultProps,
                gap: 48,
                items: [
                  {
                    type: "Column",
                    props: { ...heroColumn, items: heroContent },
                  },
                  {
                    type: "Column",
                    props: {
                      ...heroColumn,
                      items: [
                        {
                          type: "Image",
                          props: { ...imageEditor.defaultProps, alt: "Giải pháp AI bán hàng" },
                        },
                      ],
                    },
                  },
                ],
              },
            },
          ],
        },
      },
    ],
  },
};
