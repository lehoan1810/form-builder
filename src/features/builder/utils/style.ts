import type { CSSProperties } from "react";
import type { ResponsiveNumber } from "../types/blocks";

type Maybe<T> = T | null | undefined;

/** 0 là giá trị hợp lệ; chỉ null/undefined mới bị bỏ qua. */
export const px = (value: Maybe<number>) =>
  value == null ? undefined : `${value}px`;

/** Giá trị trống kế thừa từ breakpoint lớn hơn liền kề. */
export function resolveResponsive(value: ResponsiveNumber) {
  const tablet = value.tablet ?? value.desktop;
  return { desktop: value.desktop, tablet, mobile: value.mobile ?? tablet };
}

/** Sinh CSS variables; media query tương ứng nằm trong blocks.css. */
export function responsiveVars(
  name: string,
  value: Maybe<ResponsiveNumber>,
  unit = "",
): CSSProperties {
  if (value?.desktop == null) return {};
  const { desktop, tablet, mobile } = resolveResponsive(value);
  const vars: Record<`--${string}`, string> = {
    [`--${name}`]: `${desktop}${unit}`,
    [`--${name}-md`]: `${tablet}${unit}`,
    [`--${name}-sm`]: `${mobile}${unit}`,
  };
  return vars;
}

const FLEX = {
  start: "flex-start",
  center: "center",
  end: "flex-end",
  stretch: "stretch",
  between: "space-between",
} as const;

export const flexValue = (value: Maybe<keyof typeof FLEX>) =>
  value == null ? undefined : FLEX[value];
