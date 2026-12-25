import { createContext, useContext } from "react";
import { saveDraft } from "../persistence/client";
import type { BuilderData, StoredPage } from "../types/blocks";
import { createAutosave } from "../utils/autosave";

/** Trạng thái lưu nằm ngoài React để việc lưu không làm render lại cây <Puck>. */
export function createEditorSession(pageId: string, initialPage: StoredPage) {
  let revision = initialPage.revision;
  let lastError: string | null = null;

  const autosave = createAutosave<BuilderData>({
    save: async (data) => {
      try {
        revision = await saveDraft(pageId, data, revision);
        lastError = null;
      } catch (error) {
        lastError = error instanceof Error ? error.message : "Không rõ nguyên nhân.";
        throw error;
      }
    },
  });

  return {
    pageId,
    autosave,
    getRevision: () => revision,
    getLastError: () => lastError,
  };
}

export type EditorSession = ReturnType<typeof createEditorSession>;

export const EditorSessionContext = createContext<EditorSession | null>(null);

export function useEditorSession(): EditorSession {
  const session = useContext(EditorSessionContext);
  if (!session) throw new Error("useEditorSession phải nằm trong BuilderEditor");
  return session;
}
