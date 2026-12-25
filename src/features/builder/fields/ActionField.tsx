"use client";

import { createUsePuck } from "@puckeditor/core";
import { useQuery } from "@tanstack/react-query";
import { useMemo, type ReactNode } from "react";
import { productQuery } from "@/features/commerce/products/queries";
import type { BlockType, BuilderConfig, BuilderData, ButtonAction } from "../types/blocks";
import { safeHref } from "../utils/url";
import { ProductField } from "./ProductField";

const usePuck = createUsePuck<BuilderConfig>();
const INPUT =
  "h-8 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 aria-invalid:border-red-500";

const LABELS: Record<ButtonAction["type"], string> = {
  NONE: "Không làm gì",
  OPEN_URL: "Mở liên kết",
  SCROLL_TO_SECTION: "Cuộn tới khu vực",
  OPEN_CART: "Mở giỏ hàng",
  ADD_TO_CART: "Thêm vào giỏ hàng",
  BUY_NOW: "Mua ngay",
};
const EMPTY: { [T in ButtonAction["type"]]: Extract<ButtonAction, { type: T }> } = {
  NONE: { type: "NONE" },
  OPEN_URL: { type: "OPEN_URL", url: "" },
  SCROLL_TO_SECTION: { type: "SCROLL_TO_SECTION", targetId: "" },
  OPEN_CART: { type: "OPEN_CART" },
  ADD_TO_CART: { type: "ADD_TO_CART" },
  BUY_NOW: { type: "BUY_NOW" },
};

type Props = { value: ButtonAction | undefined; onChange: (value: ButtonAction) => void; readOnly?: boolean };

export function ActionField({ value = EMPTY.NONE, onChange, readOnly }: Props) {
  return (
    <div className="grid gap-3">
      <select
        aria-label="Hành động khi bấm"
        className={INPUT}
        disabled={readOnly}
        value={value.type}
        onChange={(event) => onChange(EMPTY[event.target.value as ButtonAction["type"]])}
      >
        {Object.entries(LABELS).map(([type, label]) => (
          <option key={type} value={type}>{label}</option>
        ))}
      </select>
      {value.type === "OPEN_URL" && (
        <>
          <input
            aria-label="Liên kết"
            aria-invalid={value.url !== "" && !safeHref(value.url)}
            placeholder="https://"
            className={INPUT}
            readOnly={readOnly}
            value={value.url}
            onChange={(event) => onChange({ type: "OPEN_URL", url: event.target.value })}
          />
          <Hint>Chấp nhận http, https, mailto, tel, đường dẫn bắt đầu bằng / hoặc #.</Hint>
        </>
      )}
      {value.type === "SCROLL_TO_SECTION" && (
        <SectionSelect
          targetId={value.targetId}
          disabled={readOnly}
          onChange={(targetId) => onChange({ type: "SCROLL_TO_SECTION", targetId })}
        />
      )}
      {(value.type === "ADD_TO_CART" || value.type === "BUY_NOW") && (
        <ProductTarget value={value} onChange={onChange} readOnly={readOnly} />
      )}
    </div>
  );
}

const Hint = ({ children, warn }: { children: ReactNode; warn?: boolean }) => (
  <p className={`text-xs ${warn ? "text-red-700" : "text-slate-500"}`}>{children}</p>
);

const SECTIONS: Partial<Record<BlockType, string>> = {
  Hero: "Hero Banner",
  Section: "Khu vực",
  ProductSection: "Khu vực sản phẩm",
};
type Node = { type: BlockType; props: { id: string; text?: unknown; items?: unknown } };
const childrenOf = (node: Node) => (Array.isArray(node.props.items) ? (node.props.items as Node[]) : []);
const firstText = (nodes: Node[]): string => {
  for (const node of nodes) {
    const text = typeof node.props.text === "string" ? node.props.text : firstText(childrenOf(node));
    if (text) return text;
  }
  return "";
};

function listSections(data: BuilderData) {
  const sections: { id: string; label: string }[] = [];
  const walk = (nodes: Node[]) => {
    for (const node of nodes) {
      const name = SECTIONS[node.type];
      const text = name && firstText(childrenOf(node)).slice(0, 40);
      if (name) sections.push({ id: node.props.id, label: `${sections.length + 1}. ${name}${text ? `: ${text}` : ""}` });
      walk(childrenOf(node));
    }
  };
  walk(data.content as Node[]);
  return sections;
}

function SectionSelect({
  targetId,
  disabled,
  onChange,
}: {
  targetId: string;
  disabled?: boolean;
  onChange: (targetId: string) => void;
}) {
  const data = usePuck((s) => s.appState.data) as BuilderData;
  const sections = useMemo(() => listSections(data), [data]);
  const missing = targetId !== "" && !sections.some(({ id }) => id === targetId);
  return (
    <>
      <select
        aria-label="Khu vực đích"
        className={INPUT}
        disabled={disabled}
        value={missing ? "" : targetId}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="">Chọn khu vực…</option>
        {sections.map(({ id, label }) => (
          <option key={id} value={id}>{label}</option>
        ))}
      </select>
      {missing && <Hint warn>Khu vực đã chọn không còn trên trang.</Hint>}
    </>
  );
}

function ProductTarget({
  value,
  onChange,
  readOnly,
}: Props & { value: Extract<ButtonAction, { type: "ADD_TO_CART" | "BUY_NOW" }> }) {
  const inProductSection = usePuck((s) => {
    let parent = s.selectedItem && s.getParentById(s.selectedItem.props.id);
    while (parent && parent.type !== "ProductSection") parent = s.getParentById(parent.props.id);
    return Boolean(parent);
  });
  const { data: product } = useQuery(productQuery(value.productId ?? ""));
  const variants = product?.variants ?? [];

  return (
    <>
      <Hint warn={!inProductSection && !value.productId}>
        {inProductSection
          ? "Để trống để dùng sản phẩm, phiên bản và số lượng khách chọn trong khu vực này."
          : "Nút nằm ngoài Khu vực sản phẩm nên cần chọn một sản phẩm."}
      </Hint>
      <ProductField
        label="Sản phẩm của nút"
        value={value.productId}
        readOnly={readOnly}
        onChange={(productId, selected) =>
          onChange(
            productId
              ? { type: value.type, productId, variantId: selected?.variants[0].id }
              : { type: value.type },
          )
        }
      />
      {variants.length > 1 && (
        <select
          aria-label="Phiên bản"
          className={INPUT}
          disabled={readOnly}
          value={value.variantId ?? ""}
          onChange={(event) => onChange({ ...value, variantId: event.target.value })}
        >
          {variants.map((variant) => (
            <option key={variant.id} value={variant.id}>
              {Object.values(variant.attributes).join(", ")}
              {variant.stock === 0 ? " (hết hàng)" : ""}
            </option>
          ))}
        </select>
      )}
    </>
  );
}
