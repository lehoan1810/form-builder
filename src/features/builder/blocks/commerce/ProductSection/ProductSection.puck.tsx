import type { Slot } from "@puckeditor/core";
import { colorField, fieldTabs, numberField, productField } from "../../../fields";
import { slotField } from "../../../schemas/nesting";
import type { BlockEditorConfig } from "../../editor.types";
import { columnEditor } from "../../layouts/Column/Column.puck";
import { containerEditor } from "../../layouts/Container/Container.puck";
import { rowEditor } from "../../layouts/Row/Row.puck";
import { stackEditor } from "../../layouts/Stack/Stack.puck";
import { buttonEditor } from "../../primitives/Button/Button.puck";
import { productDescriptionEditor } from "../ProductDescription/ProductDescription.puck";
import { productGalleryEditor } from "../ProductGallery/ProductGallery.puck";
import { productPriceEditor } from "../ProductPrice/ProductPrice.puck";
import { productTitleEditor } from "../ProductTitle/ProductTitle.puck";

const details: Slot = [
  { type: "ProductTitle", props: { ...productTitleEditor.defaultProps } },
  { type: "ProductPrice", props: { ...productPriceEditor.defaultProps } },
  { type: "ProductDescription", props: { ...productDescriptionEditor.defaultProps } },
  { type: "VariantSelector", props: {} },
  { type: "QuantitySelector", props: {} },
  {
    type: "Stack",
    props: {
      ...stackEditor.defaultProps,
      direction: "horizontal",
      gap: 12,
      items: [
        {
          type: "Button",
          props: { ...buttonEditor.defaultProps, label: "Thêm vào giỏ hàng", action: { type: "ADD_TO_CART" } },
        },
        {
          type: "Button",
          props: {
            ...buttonEditor.defaultProps,
            label: "Mua ngay",
            action: { type: "BUY_NOW" },
            variant: "outline",
            textColor: buttonEditor.defaultProps.backgroundColor,
          },
        },
      ],
    },
  },
];
const gallery: Slot = [{ type: "ProductGallery", props: { ...productGalleryEditor.defaultProps } }];

export const productSectionEditor: BlockEditorConfig<"ProductSection"> = {
  label: "Khu vực sản phẩm",
  fields: {
    items: slotField("ProductSection"),
    productId: productField("Sản phẩm"),
    backgroundColor: colorField("Màu nền"),
    paddingY: numberField("Đệm dọc (px)"),
    paddingX: numberField("Đệm ngang (px)"),
  },
  renderFields: fieldTabs({
    "Nội dung": ["productId"],
    "Giao diện": ["backgroundColor"],
    "Bố cục": ["paddingY", "paddingX"],
  }),
  defaultProps: {
    productId: "",
    backgroundColor: "#ffffff",
    paddingY: 64,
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
                  { type: "Column", props: { ...columnEditor.defaultProps, items: gallery } },
                  { type: "Column", props: { ...columnEditor.defaultProps, gap: 20, items: details } },
                ],
              },
            },
          ],
        },
      },
    ],
  },
};
