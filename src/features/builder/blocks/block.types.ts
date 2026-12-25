import type { SlotComponent } from "@puckeditor/core";
import type { BlockProps, BlockType } from "../types/blocks";

/** Prop chung cho component trình bày: `ref` là điểm gắn kéo thả, null khi render public. */
type Base = { id: string; ref?: ((element: Element | null) => void) | null };

export type BlockViewProps<K extends BlockType> = Base & {
  [P in keyof BlockProps[K]]: P extends "items"
    ? SlotComponent
    : BlockProps[K][P];
};
