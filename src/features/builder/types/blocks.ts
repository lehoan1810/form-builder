import type { Config, Data, Slot, SlotField } from "@puckeditor/core";
import type { z } from "zod";
import type {
  blockSchemas,
  buttonAction,
  responsiveNumberSchema,
  rootSchema,
} from "../schemas/blocks";

type Schemas = typeof blockSchemas;
type PropsOf<K extends keyof Schemas> = z.infer<Schemas[K]>;
type WithItems<T> = T & { items: Slot };

export type ResponsiveNumber = z.infer<typeof responsiveNumberSchema>;

export type ButtonAction = z.infer<typeof buttonAction>;

export type BlockProps = {
  Heading: PropsOf<"Heading">;
  Text: PropsOf<"Text">;
  Button: PropsOf<"Button">;
  Image: PropsOf<"Image">;
  Divider: PropsOf<"Divider">;
  Spacer: PropsOf<"Spacer">;
  Section: WithItems<PropsOf<"Section">>;
  Container: WithItems<PropsOf<"Container">>;
  Row: WithItems<PropsOf<"Row">>;
  Column: WithItems<PropsOf<"Column">>;
  Grid: WithItems<PropsOf<"Grid">>;
  Stack: WithItems<PropsOf<"Stack">>;
  Hero: WithItems<PropsOf<"Hero">>;
  ProductSection: WithItems<PropsOf<"ProductSection">>;
  ProductGallery: PropsOf<"ProductGallery">;
  ProductTitle: PropsOf<"ProductTitle">;
  ProductPrice: PropsOf<"ProductPrice">;
  ProductDescription: PropsOf<"ProductDescription">;
  // Chưa có tùy chọn hiển thị nào.
  VariantSelector: object;
  QuantitySelector: object;
  CartIcon: PropsOf<"CartIcon">;
  ProductCard: PropsOf<"ProductCard">;
};

export type BlockType = keyof BlockProps;
export type RootProps = z.infer<typeof rootSchema>;
export type BuilderConfig = Config<
  BlockProps,
  RootProps,
  "basic" | "layout" | "templates" | "commerce"
>;
/** Config phía server chỉ cần khai báo slot, các field khác thuộc về editor. */
export type RenderConfig = Pick<BuilderConfig, "root"> & {
  components: {
    [K in BlockType]: Pick<BuilderConfig["components"][K], "render" | "inline"> & {
      fields?: { items: SlotField };
    };
  };
};
export type BuilderData = Data<BlockProps, RootProps>;

export const SCHEMA_VERSION = 2;

export interface StoredPage {
  schemaVersion: number;
  revision: number;
  data: BuilderData;
}
