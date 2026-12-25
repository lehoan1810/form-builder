import type { ComponentProps } from "react";

const BASE =
  "inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-lg border px-2.5 text-sm font-medium whitespace-nowrap no-underline transition-colors outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-1 disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-4 [&_svg]:shrink-0";
const VARIANTS = {
  primary: "border-transparent bg-indigo-600 text-white hover:bg-indigo-700",
  outline: "border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
  ghost: "border-transparent text-slate-600 hover:bg-slate-100 aria-pressed:text-indigo-600",
};
type Variant = keyof typeof VARIANTS;

/** Dùng cho cả <Link> cần trông như nút. */
export const buttonClass = (variant: Variant = "primary") => `${BASE} ${VARIANTS[variant]}`;

export function Button({ variant, ...props }: { variant?: Variant } & Omit<ComponentProps<"button">, "className">) {
  return <button type="button" className={buttonClass(variant)} {...props} />;
}
