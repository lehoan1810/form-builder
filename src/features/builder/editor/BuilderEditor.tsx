"use client";

import { blocksPlugin, outlinePlugin, Puck, type Overrides, type Viewports } from "@puckeditor/core";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { dictionary } from "../engine/puck/dictionary";
import { editorConfig } from "../engine/puck/editor-config";
import type { BuilderConfig, StoredPage } from "../types/blocks";
import { FieldsPanel } from "./FieldsPanel";
import { createEditorSession, EditorSessionContext } from "./session";
import { ComponentDrawer } from "./sidebar/ComponentDrawer";
import { CanvasShortcuts } from "./toolbar/CanvasShortcuts";
import { EditorToolbar } from "./toolbar/EditorToolbar";

// Khai báo ở cấp module để reference ổn định: Puck không phải dựng lại store khi render.
const viewports: Viewports = [
  { width: 1440, label: "Máy tính", icon: "Monitor" },
  { width: 768, label: "Máy tính bảng", icon: "Tablet" },
  { width: 390, label: "Điện thoại", icon: "Smartphone" },
];
const plugins = [blocksPlugin({ label: "Thành phần" }), outlinePlugin({ label: "Lớp" })];
const overrides: Partial<Overrides<BuilderConfig>> = {
  header: () => <></>,
  drawer: ComponentDrawer,
  fields: FieldsPanel,
  iframe: CanvasShortcuts,
};
const dnd = { enableDragHandle: true };
const initialUi = {
  viewports: {
    current: { width: 1440, height: "auto" as const },
    controlsVisible: true,
    options: viewports,
  },
};

export function BuilderEditor({
  pageId,
  initialPage,
}: {
  pageId: string;
  initialPage: StoredPage;
}) {
  const [session] = useState(() => createEditorSession(pageId, initialPage));
  const [queryClient] = useState(() => new QueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      <EditorSessionContext value={session}>
        <div className="builder-shell h-dvh overflow-hidden">
          <Puck
            config={editorConfig}
            data={initialPage.data}
            ui={initialUi}
            viewports={viewports}
            plugins={plugins}
            overrides={overrides}
            dictionary={dictionary}
            dnd={dnd}
            onChange={session.autosave.schedule}
            // Puck áp height cho cả khung ngoài lẫn Layout; flex chia phần còn lại dưới toolbar.
            // Nếu tràn, autoscroll lúc kéo sẽ cuộn cả trang và làm hỏng thao tác thả.
            height="100%"
          >
            <div className="flex h-full flex-col">
              <EditorToolbar />
              <div className="min-h-0 flex-1">
                <Puck.Layout />
              </div>
            </div>
          </Puck>
        </div>
      </EditorSessionContext>
    </QueryClientProvider>
  );
}
