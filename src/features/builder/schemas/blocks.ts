import { z } from "zod";
import { PRODUCT_ID } from "@/features/commerce/products/product-schema";

export const responsiveNumberSchema = z.object({
  desktop: z.number(),
  tablet: z.number().optional(),
  mobile: z.number().optional(),
});

const align = z.enum(["left", "center", "right"]);
const itemsAlign = z.enum(["start", "center", "end", "stretch"]);
const justify = z.enum(["start", "center", "end", "between"]);

const headingStyle = z.object({
  level: z.enum(["h1", "h2", "h3", "h4", "h5", "h6"]),
  fontSize: responsiveNumberSchema,
  fontWeight: z.number(),
  color: z.string(),
  align,
});
const textStyle = z.object({
  fontSize: responsiveNumberSchema,
  lineHeight: z.number(),
  color: z.string(),
  align,
});

/** Chuỗi rỗng là chưa chọn sản phẩm. */
const productId = z.union([z.literal(""), z.string().regex(PRODUCT_ID)]);

/** Thêm vào giỏ, Mua ngay: không có productId thì dùng sản phẩm đang chọn trong Khu vực sản phẩm chứa nút. */
const productTarget = { productId: productId.optional(), variantId: z.string().optional() };

export const buttonAction = z.discriminatedUnion("type", [
  z.object({ type: z.literal("NONE") }),
  z.object({ type: z.literal("OPEN_URL"), url: z.string() }),
  z.object({ type: z.literal("SCROLL_TO_SECTION"), targetId: z.string() }),
  z.object({ type: z.literal("OPEN_CART") }),
  z.object({ type: z.literal("ADD_TO_CART"), ...productTarget }),
  z.object({ type: z.literal("BUY_NOW"), ...productTarget }),
]);

/** Props của từng block, không gồm slot `items` (xem nesting.ts). Type TypeScript được suy ra từ đây. */
export const blockSchemas = {
  Heading: headingStyle.extend({ text: z.string() }),
  Text: textStyle.extend({ text: z.string() }),
  Button: z.object({
    label: z.string(),
    action: buttonAction,
    variant: z.enum(["solid", "outline", "ghost"]),
    backgroundColor: z.string(),
    textColor: z.string(),
    borderRadius: z.number(),
    paddingX: z.number(),
    paddingY: z.number(),
  }),
  Image: z.object({
    src: z.string(),
    alt: z.string(),
    width: z.number(),
    aspectRatio: z.enum(["auto", "1/1", "4/3", "3/2", "16/9", "3/4"]),
    objectFit: z.enum(["cover", "contain", "fill"]),
    borderRadius: z.number(),
  }),
  Divider: z.object({
    color: z.string(),
    thickness: z.number(),
  }),
  Spacer: z.object({
    height: responsiveNumberSchema,
  }),
  Section: z.object({
    backgroundColor: z.string(),
    paddingTop: z.number(),
    paddingBottom: z.number(),
    paddingLeft: z.number(),
    paddingRight: z.number(),
    minHeight: z.number(),
  }),
  Container: z.object({
    maxWidth: z.number(),
    align,
    padding: z.number(),
  }),
  Row: z.object({
    columns: responsiveNumberSchema,
    gap: z.number(),
  }),
  Column: z.object({
    gap: z.number(),
    alignItems: itemsAlign,
    justifyContent: justify,
  }),
  Grid: z.object({
    columns: responsiveNumberSchema,
    gap: z.number(),
    alignItems: itemsAlign,
  }),
  Stack: z.object({
    direction: z.enum(["vertical", "horizontal"]),
    gap: z.number(),
    alignItems: itemsAlign,
    justifyContent: justify,
  }),
  Hero: z.object({
    backgroundColor: z.string(),
    paddingY: z.number(),
    paddingX: z.number(),
  }),
  ProductSection: z.object({
    productId,
    backgroundColor: z.string(),
    paddingY: z.number(),
    paddingX: z.number(),
  }),
  ProductGallery: z.object({ width: z.number() }),
  ProductTitle: headingStyle,
  ProductPrice: z.object({
    fontSize: responsiveNumberSchema,
    color: z.string(),
    align,
  }),
  ProductDescription: textStyle,
  VariantSelector: z.object({}),
  QuantitySelector: z.object({}),
  CartIcon: z.object({ color: z.string() }),
  ProductCard: z.object({
    productId,
    borderRadius: z.number(),
  }),
};

export const rootSchema = z.object({
  title: z.string(),
  description: z.string(),
  backgroundColor: z.string(),
});
