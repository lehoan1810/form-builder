import { useEffect, type ReactNode } from "react";
import { useEditorSession } from "../session";

/** Ctrl/Cmd+S; trả về hàm gỡ listener. */
export function bindSaveShortcut(target: Document, save: () => void) {
  const onKeyDown = (event: KeyboardEvent) => {
    if ((event.ctrlKey || event.metaKey) && !event.altKey && event.key.toLowerCase() === "s") {
      event.preventDefault();
      save();
    }
  };
  target.addEventListener("keydown", onKeyDown);
  return () => target.removeEventListener("keydown", onKeyDown);
}

/** Phím nhấn trong iframe không nổi lên trang cha nên phải đăng ký riêng. */
export function CanvasShortcuts({
  children,
  document: frame,
}: {
  children: ReactNode;
  document?: Document;
}) {
  const { autosave } = useEditorSession();
  useEffect(() => {
    if (frame) return bindSaveShortcut(frame, () => void autosave.flush().catch(() => {}));
  }, [frame, autosave]);
  return <>{children}</>;
}
