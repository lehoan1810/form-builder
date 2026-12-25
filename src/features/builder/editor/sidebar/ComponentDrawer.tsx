import { Drawer } from "@puckeditor/core";
import { Search } from "lucide-react";
import { useState, type ReactNode } from "react";
import { normalizeText } from "@/lib/text";
import { editorConfig } from "../../engine/puck/editor-config";

const items = Object.entries(editorConfig.components).map(([name, { label = name }]) => ({
  name,
  label,
  haystack: normalizeText(`${label} ${name}`),
}));

export function ComponentDrawer({ children }: { children: ReactNode }) {
  const [query, setQuery] = useState("");
  const needle = normalizeText(query.trim());
  const matches = items.filter((item) => item.haystack.includes(needle));

  return (
    <div className="flex flex-col gap-3">
      <div className="relative">
        <Search
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-slate-500"
        />
        <input
          type="search"
          aria-label="Tìm thành phần"
          placeholder="Tìm thành phần…"
          className="h-8 w-full rounded-lg border border-slate-200 pl-8 text-sm outline-none focus-visible:border-indigo-500 focus-visible:ring-2 focus-visible:ring-indigo-200"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>
      {!needle && children}
      {needle && matches.length > 0 && (
        <Drawer>
          {matches.map(({ name, label }) => (
            <Drawer.Item key={name} name={name} label={label} />
          ))}
        </Drawer>
      )}
      {needle && matches.length === 0 && (
        <p className="text-sm text-slate-500">Không tìm thấy thành phần.</p>
      )}
    </div>
  );
}
