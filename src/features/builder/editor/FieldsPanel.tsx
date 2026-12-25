import type { ReactNode } from "react";

/**
 * Puck bắt Ctrl/Cmd+Z ở cấp document kể cả khi đang gõ. Chặn sự kiện tại đây để
 * hoàn tác văn bản gốc của trình duyệt hoạt động trong ô nhập.
 */
function keepNativeUndo(element: HTMLDivElement | null) {
  if (!element) return;
  const onKeyDown = (event: KeyboardEvent) => {
    const isUndoKey =
      (event.ctrlKey || event.metaKey) && ["z", "y"].includes(event.key.toLowerCase());
    if (isUndoKey && event.target instanceof Element && event.target.matches("input, textarea"))
      event.stopPropagation();
  };
  element.addEventListener("keydown", onKeyDown);
  return () => element.removeEventListener("keydown", onKeyDown);
}

export function FieldsPanel({ children }: { children: ReactNode }) {
  return <div ref={keepNativeUndo}>{children}</div>;
}
