import { pageRepository } from "@/features/builder/persistence/file-page-repository";
import { isValidPageId } from "@/features/builder/persistence/page-repository";

export async function POST(
  _request: Request,
  { params }: RouteContext<"/api/pages/[pageId]/publish">,
) {
  const { pageId } = await params;
  if (!isValidPageId(pageId))
    return Response.json({ error: "Mã trang không hợp lệ." }, { status: 400 });
  try {
    await pageRepository.publish(pageId);
    return Response.json({ ok: true });
  } catch (error) {
    console.error("Xuất bản thất bại", error);
    return Response.json({ error: "Không thể xuất bản trang." }, { status: 500 });
  }
}
