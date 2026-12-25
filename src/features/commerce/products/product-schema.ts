import { z } from "zod";

export const PRODUCT_ID = /^[a-z0-9][a-z0-9-]{0,63}$/;
const vnd = z.number().int().nonnegative();

const variantSchema = z.object({
  id: z.string(),
  productId: z.string(),
  sku: z.string(),
  attributes: z.record(z.string(), z.string()),
  price: vnd,
  stock: z.number().int().nonnegative(),
  image: z.string().optional(),
});

export const productSchema = z.object({
  id: z.string().regex(PRODUCT_ID),
  name: z.string(),
  description: z.string(),
  images: z.array(z.string()),
  price: vnd,
  compareAtPrice: vnd.optional(),
  variants: z.array(variantSchema).min(1),
  status: z.enum(["active", "inactive"]),
});

export type Product = z.infer<typeof productSchema>;
export type ProductVariant = z.infer<typeof variantSchema>;
