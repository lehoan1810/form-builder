"use client";

import { useState } from "react";

const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;
const SWATCHES = ["#ffffff", "#f8fafc", "#0f172a", "#475569", "#4f46e5", "#2563eb", "#059669", "#dc2626"];
const FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-indigo-500";

/** input[type=color] chỉ nhận #rrggbb. */
const toLongHex = (hex: string) =>
  hex.length === 4 ? `#${[...hex.slice(1)].map((c) => c + c).join("")}` : hex;

export function ColorField({
  id,
  label,
  value,
  onChange,
  readOnly,
}: {
  id: string;
  label: string;
  value: string | undefined;
  onChange: (value: string) => void;
  readOnly?: boolean;
}) {
  // Bản nháp chỉ tồn tại khi đang gõ; giá trị thật luôn thuộc về Puck.
  const [draft, setDraft] = useState<string | null>(null);
  const invalid = draft !== null && !HEX.test(draft);

  return (
    <div className="grid gap-2">
      <div className="flex gap-2">
        <input
          type="color"
          aria-label={`Bảng màu: ${label}`}
          disabled={readOnly}
          className={`size-8 shrink-0 cursor-pointer rounded border border-slate-200 bg-white p-1 ${FOCUS}`}
          value={value && HEX.test(value) ? toLongHex(value) : "#000000"}
          onChange={(event) => onChange(event.target.value)}
        />
        <input
          id={id}
          aria-label={`${label} (HEX)`}
          aria-invalid={invalid}
          title={invalid ? "Nhập mã HEX, ví dụ #4f46e5" : undefined}
          readOnly={readOnly}
          spellCheck={false}
          className={`h-8 w-full min-w-0 rounded border border-slate-200 px-2 text-sm aria-invalid:border-red-500 ${FOCUS}`}
          value={draft ?? value ?? ""}
          onChange={(event) => {
            setDraft(event.target.value);
            if (HEX.test(event.target.value)) onChange(event.target.value);
          }}
          onBlur={() => setDraft(null)}
        />
      </div>
      <div className="flex gap-1.5">
        {SWATCHES.map((color) => (
          <button
            key={color}
            type="button"
            aria-label={`${label}: ${color}`}
            aria-pressed={color === value}
            disabled={readOnly}
            className={`size-6 rounded border border-slate-300 aria-pressed:ring-2 aria-pressed:ring-indigo-500 ${FOCUS}`}
            style={{ backgroundColor: color }}
            onClick={() => onChange(color)}
          />
        ))}
      </div>
    </div>
  );
}
