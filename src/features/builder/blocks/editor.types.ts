import type { BlockType, BuilderConfig } from "../types/blocks";

/** Phần cấu hình chỉ dành cho editor; `render` luôn đến từ render-config. */
export type BlockEditorConfig<K extends BlockType> = Omit<
  BuilderConfig["components"][K],
  "render" | "inline" | "defaultProps"
> & {
  defaultProps: NonNullable<BuilderConfig["components"][K]["defaultProps"]>;
};
