import { z } from "zod";
import { pageRepository } from "@/features/builder/persistence/file-page-repository";
import {
  isValidPageId,
  RevisionConflictError,
} from "@/features/builder/persistence/page-repository";
import { DocumentError, parseDocument } from "@/features/builder/schemas/document";

const MAX_BYTES = 5 * 1024 * 1024;
const bodySchema = z.object({
  baseRevision: z.number().int().nonnegative(),
  data: z.unknown(),
});
const fail = (error: string, status: number) => Response.json({ error }, { status });

export async function PUT(
  request: Request,
  { params }: RouteContext<"/api/pages/[pageId]/draft">,
) {
  const { pageId } = await params;
  if (!isValidPageId(pageId)) return fail("Mã trang không hợp lệ.", 400);

  const text = await request.text();
  if (text.length > MAX_BYTES) return fail("Trang vượt quá 5 MB.", 413);

  try {
    const { baseRevision, data } = bodySchema.parse(JSON.parse(text));
    const revision = await pageRepository.saveDraft(pageId, parseDocument(data), baseRevision);
    return Response.json({ revision });
  } catch (error) {
    if (error instanceof RevisionConflictError)
      return fail("Trang đã được thay đổi ở cửa sổ khác. Hãy tải lại trang.", 409);
    if (error instanceof DocumentError) return fail(error.message, 422);
    if (error instanceof SyntaxError || error instanceof z.ZodError)
      return fail("Dữ liệu gửi lên không hợp lệ.", 400);
    console.error("Lưu bản nháp thất bại", error);
    return fail("Không thể lưu bản nháp.", 500);
  }
}
