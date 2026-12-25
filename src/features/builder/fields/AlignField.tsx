"use client";

import { AlignCenter, AlignLeft, AlignRight } from "lucide-react";

export type Align = "left" | "center" | "right";

const OPTIONS = [
  { option: "left", name: "Căn trái", Icon: AlignLeft },
  { option: "center", name: "Căn giữa", Icon: AlignCenter },
  { option: "right", name: "Căn phải", Icon: AlignRight },
] as const;

export function AlignField({
  label,
  value,
  onChange,
  readOnly,
}: {
  label: string;
  value: Align | undefined;
  onChange: (value: Align) => void;
  readOnly?: boolean;
}) {
  return (
    <div role="group" aria-label={label} className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1">
      {OPTIONS.map(({ option, name, Icon }) => (
        <button
          key={option}
          type="button"
          aria-label={name}
          title={name}
          aria-pressed={option === value}
          disabled={readOnly}
          className="grid h-7 place-items-center rounded text-slate-500 outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 aria-pressed:bg-white aria-pressed:text-indigo-600 aria-pressed:shadow-sm"
          onClick={() => onChange(option)}
        >
          <Icon className="size-4" />
        </button>
      ))}
    </div>
  );
}
