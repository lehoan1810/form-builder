import { requestJson } from "@/lib/request";
import type { BuilderData } from "../types/blocks";

export async function saveDraft(pageId: string, data: BuilderData, baseRevision: number) {
  const body = await requestJson(`/api/pages/${pageId}/draft`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ baseRevision, data }),
  });
  if (body && typeof body === "object" && "revision" in body && typeof body.revision === "number")
    return body.revision;
  throw new Error("Phản hồi lưu không hợp lệ.");
}

export async function publishPage(pageId: string) {
  await requestJson(`/api/pages/${pageId}/publish`, { method: "POST" });
}
