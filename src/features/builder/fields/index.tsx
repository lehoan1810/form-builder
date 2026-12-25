import {
  FieldLabel,
  FieldTab,
  type CustomField,
  type ObjectField,
} from "@puckeditor/core";
import { Fragment, type ReactNode } from "react";
import type { ButtonAction, ResponsiveNumber } from "../types/blocks";
import { ActionField } from "./ActionField";
import { AlignField, type Align } from "./AlignField";
import { ColorField } from "./ColorField";
import { ProductField } from "./ProductField";

export const colorField = (label: string): CustomField<string> => ({
  type: "custom",
  label,
  render: ({ id, value, onChange, readOnly }) => (
    <FieldLabel label={label} el="div" readOnly={readOnly}>
      <ColorField {...{ id, label, value, onChange, readOnly }} />
    </FieldLabel>
  ),
});

export const alignField = (label: string): CustomField<Align> => ({
  type: "custom",
  label,
  render: ({ value, onChange, readOnly }) => (
    <FieldLabel label={label} el="div" readOnly={readOnly}>
      <AlignField {...{ label, value, onChange, readOnly }} />
    </FieldLabel>
  ),
});

export const productField = (label: string): CustomField<string> => ({
  type: "custom",
  label,
  render: ({ value, onChange, readOnly }) => (
    <FieldLabel label={label} el="div" readOnly={readOnly}>
      <ProductField {...{ label, value, readOnly }} onChange={(id) => onChange(id)} />
    </FieldLabel>
  ),
});

export const actionField = (label: string): CustomField<ButtonAction> => ({
  type: "custom",
  label,
  render: ({ value, onChange, readOnly }) => (
    <FieldLabel label={label} el="div" readOnly={readOnly}>
      <ActionField {...{ value, onChange, readOnly }} />
    </FieldLabel>
  ),
});

export const numberField = (label: string, min = 0, max?: number, step = 1) => ({
  type: "number" as const,
  label,
  min,
  max,
  step,
});

export const responsiveField = (
  label: string,
  min: number,
  max: number,
): ObjectField<ResponsiveNumber> => ({
  type: "object",
  label,
  objectFields: {
    desktop: numberField("Máy tính", min, max),
    tablet: numberField("Máy tính bảng", min, max),
    mobile: numberField("Điện thoại", min, max),
  },
});

export const itemsAlignField = (label: string) => ({
  type: "select" as const,
  label,
  options: [
    { label: "Đầu", value: "start" },
    { label: "Giữa", value: "center" },
    { label: "Cuối", value: "end" },
    { label: "Kéo giãn", value: "stretch" },
  ],
});

export const justifyField = (label: string) => ({
  type: "select" as const,
  label,
  options: [
    { label: "Đầu", value: "start" },
    { label: "Giữa", value: "center" },
    { label: "Cuối", value: "end" },
    { label: "Dàn đều", value: "between" },
  ],
});

type TabName = "Nội dung" | "Giao diện" | "Bố cục";

/** renderFields chia các field thành tab. */
export const fieldTabs = <K extends string>(tabs: Partial<Record<TabName, K[]>>) =>
  function FieldTabs({ fields }: { fields: Partial<Record<K, ReactNode>> }) {
    return (
      <>
        {Object.entries(tabs).map(([label, names]) => (
          <FieldTab key={label} label={label}>
            {names.map((name) => (
              <Fragment key={name}>{fields[name]}</Fragment>
            ))}
          </FieldTab>
        ))}
      </>
    );
  };
