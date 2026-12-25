import { useSyncExternalStore } from "react";
import type { SaveStatus as Status } from "../../utils/autosave";
import { useEditorSession } from "../session";

const LABELS: Record<Status, string> = {
  saved: "Đã lưu",
  dirty: "Chưa lưu",
  saving: "Đang lưu",
  error: "Lưu thất bại",
};
const DOTS: Record<Status, string> = {
  saved: "bg-emerald-500",
  dirty: "bg-amber-500",
  saving: "bg-indigo-500 animate-pulse",
  error: "bg-red-500",
};

export function SaveStatus() {
  const { autosave, getLastError } = useEditorSession();
  const status = useSyncExternalStore(autosave.subscribe, autosave.getStatus);
  return (
    <span
      role="status"
      data-testid="save-status"
      title={status === "error" ? (getLastError() ?? undefined) : undefined}
      className="flex items-center gap-1.5 px-2 text-xs whitespace-nowrap text-slate-500"
    >
      <span aria-hidden className={`size-2 rounded-full ${DOTS[status]}`} />
      {LABELS[status]}
    </span>
  );
}
