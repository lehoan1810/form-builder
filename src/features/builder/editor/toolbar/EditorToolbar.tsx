import { createUsePuck, useGetPuck } from "@puckeditor/core";
import {
  ArrowLeft, Download, Eye, Globe, PanelLeft, PanelRight, Redo2, Save, Undo2, Upload, X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/Button";
import { publishPage } from "../../persistence/client";
import { parseDocument, parseStoredPage } from "../../schemas/document";
import { SCHEMA_VERSION, type BuilderConfig, type StoredPage } from "../../types/blocks";
import { useEditorSession } from "../session";
import { bindSaveShortcut } from "./CanvasShortcuts";
import { IconAction } from "./IconAction";
import { SaveStatus } from "./SaveStatus";
import { SwapAction } from "./SwapAction";

const usePuck = createUsePuck<BuilderConfig>();
type Notice = { kind: "success" | "error"; text: string };

const messageOf = (error: unknown) =>
  error instanceof Error ? error.message : "Đã xảy ra lỗi không xác định.";

export function EditorToolbar() {
  const router = useRouter();
  const getPuck = useGetPuck();
  const { pageId, autosave, getRevision } = useEditorSession();
  const fileInput = useRef<HTMLInputElement>(null);
  const [notice, setNotice] = useState<Notice | null>(null);

  // Mỗi selector chỉ render lại toolbar khi đúng giá trị đó đổi.
  const title = usePuck((s) => s.appState.data.root.props?.title);
  const leftOpen = usePuck((s) => s.appState.ui.leftSideBarVisible);
  const rightOpen = usePuck((s) => s.appState.ui.rightSideBarVisible);
  const canUndo = usePuck((s) => s.history.hasPast);
  const canRedo = usePuck((s) => s.history.hasFuture);
  const undo = usePuck((s) => s.history.back);
  const redo = usePuck((s) => s.history.forward);
  const dispatch = usePuck((s) => s.dispatch);

  const run = useCallback(async (action: () => Promise<string | void>) => {
    try {
      const text = await action();
      setNotice(text ? { kind: "success", text } : null);
    } catch (error) {
      setNotice({ kind: "error", text: messageOf(error) });
    }
  }, []);

  const save = useCallback(() => void run(() => autosave.flush()), [run, autosave]);

  useEffect(() => bindSaveShortcut(document, save), [save]);

  useEffect(() => {
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      if (autosave.getStatus() !== "saved") event.preventDefault();
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [autosave]);

  const goHome = () =>
    run(async () => {
      await autosave.flush();
      router.push("/");
    });

  const publish = () =>
    run(async () => {
      await autosave.flush();
      await publishPage(pageId);
      return "Đã xuất bản. Trang công khai dùng đúng nội dung hiện tại.";
    });

  const preview = () => {
    // Mở tab ngay trong sự kiện click, nếu chờ lưu xong mới mở sẽ bị chặn popup.
    const tab = window.open("about:blank", "_blank");
    void run(async () => {
      try {
        await autosave.flush();
      } catch (error) {
        tab?.close();
        throw error;
      }
      const url = `/preview/${pageId}?mode=draft`;
      if (tab) tab.location.href = url;
      else throw new Error(`Trình duyệt đã chặn cửa sổ mới. Hãy mở ${url}.`);
    });
  };

  const exportJson = () => {
    const page: StoredPage = {
      schemaVersion: SCHEMA_VERSION,
      revision: getRevision(),
      data: parseDocument(getPuck().appState.data),
    };
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(page, null, 2)], { type: "application/json" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = `${pageId}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const importJson = (file: File) =>
    run(async () => {
      let json: unknown;
      try {
        json = JSON.parse(await file.text());
      } catch {
        throw new Error("Không nhập được: tệp không phải JSON hợp lệ.");
      }
      const { data } = parseStoredPage(json);
      // setData mặc định không ghi lịch sử; bật lên để có thể hoàn tác việc nhập.
      dispatch({ type: "setData", data, recordHistory: true });
      return "Đã nhập trang. Có thể hoàn tác nếu cần.";
    });

  const toggleSidebar = (key: "leftSideBarVisible" | "rightSideBarVisible", open: boolean) =>
    dispatch({ type: "setUi", ui: { [key]: !open } });

  return (
      <header className="relative flex h-14 items-center gap-1 border-b border-slate-200 bg-white px-3">
        <IconAction label="Về trang chủ" onClick={goHome}>
          <ArrowLeft />
        </IconAction>
        <IconAction
          label="Thanh thành phần"
          aria-pressed={leftOpen}
          onClick={() => toggleSidebar("leftSideBarVisible", leftOpen)}
        >
          <PanelLeft />
        </IconAction>
        <IconAction
          label="Thanh thuộc tính"
          aria-pressed={rightOpen}
          onClick={() => toggleSidebar("rightSideBarVisible", rightOpen)}
        >
          <PanelRight />
        </IconAction>
        <h1 className="min-w-0 flex-1 truncate px-2 text-sm font-semibold">
          {title || "Trang chưa đặt tên"}
        </h1>
        <SaveStatus />
        <SwapAction run={run} />
        <IconAction label="Hoàn tác" disabled={!canUndo} onClick={undo}>
          <Undo2 />
        </IconAction>
        <IconAction label="Làm lại" disabled={!canRedo} onClick={redo}>
          <Redo2 />
        </IconAction>
        <IconAction label="Nhập JSON" onClick={() => fileInput.current?.click()}>
          <Upload />
        </IconAction>
        <input
          ref={fileInput}
          type="file"
          accept="application/json,.json"
          hidden
          data-testid="import-input"
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) void importJson(file);
          }}
        />
        <IconAction label="Xuất JSON" onClick={exportJson}>
          <Download />
        </IconAction>
        <Button variant="outline" onClick={save}>
          <Save /> Lưu nháp
        </Button>
        <Button variant="outline" onClick={preview}>
          <Eye /> Xem trước
        </Button>
        <Button onClick={publish}>
          <Globe /> Xuất bản
        </Button>
        {notice && (
          <div
            role={notice.kind === "error" ? "alert" : "status"}
            data-testid="notice"
            className={`absolute top-full right-3 z-50 mt-2 flex max-w-md items-start gap-2 rounded-lg border bg-white p-3 text-sm shadow-sm ${
              notice.kind === "error" ? "border-red-300 text-red-700" : "text-slate-700"
            }`}
          >
            {notice.text}
            <button
              type="button"
              aria-label="Đóng thông báo"
              className="rounded outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              onClick={() => setNotice(null)}
            >
              <X className="size-4" />
            </button>
          </div>
        )}
      </header>
  );
}
