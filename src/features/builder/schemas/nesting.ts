import type { BlockType } from "../types/blocks";

type SlotRule = { allow?: BlockType[]; disallow?: BlockType[] };

// Hero chỉ đặt ở cấp trang; Column chỉ có nghĩa trong Row.
const generic: SlotRule = { disallow: ["Hero", "Column"] };

/** Nguồn duy nhất cho luật lồng nhau: slot field của Puck và bộ kiểm tra JSON cùng dùng. */
export const SLOT_RULES: Partial<Record<BlockType, SlotRule>> = {
  Hero: generic,
  Row: { allow: ["Column"] },
  Column: generic,
  ProductSection: { disallow: ["Hero", "Column", "ProductSection"] },
  Section: generic,
  Container: generic,
  Grid: generic,
  Stack: generic,
};

export function canNest(parent: BlockType, child: BlockType): boolean {
  const rule = SLOT_RULES[parent];
  if (!rule) return false;
  if (rule.allow) return rule.allow.includes(child);
  return !rule.disallow?.includes(child);
}

export function slotField(parent: BlockType) {
  return { type: "slot" as const, ...SLOT_RULES[parent] };
}
