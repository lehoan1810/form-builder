import type { BuilderData, StoredPage } from "../types/blocks";

export class RevisionConflictError extends Error {
  name = "RevisionConflictError";
}

export interface PageRepository {
  /** Trang chưa tồn tại trả về tài liệu trống với revision 0. */
  getDraft(pageId: string): Promise<StoredPage>;
  /** Trả về revision mới. Ném RevisionConflictError nếu bản nháp đã bị thay đổi ở nơi khác. */
  saveDraft(pageId: string, data: BuilderData, baseRevision: number): Promise<number>;
  /** Sao chép bản nháp hiện tại thành bản xuất bản. */
  publish(pageId: string): Promise<void>;
  getPublished(pageId: string): Promise<StoredPage | null>;
}

// Chữ thường vì hệ thống tệp Windows/macOS không phân biệt hoa thường.
const PAGE_ID = /^[a-z0-9][a-z0-9-]{0,63}$/;

export const isValidPageId = (pageId: string) => PAGE_ID.test(pageId);
