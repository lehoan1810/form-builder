import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pageRepository } from "@/features/builder/persistence/file-page-repository";
import { isValidPageId } from "@/features/builder/persistence/page-repository";
import { PageRenderer } from "@/features/builder/renderer/PageRenderer";

// Luôn đọc snapshot mới nhất tại thời điểm request, nên không có cache nào cần làm mới sau khi xuất bản.
export const dynamic = "force-dynamic";

type Props = PageProps<"/preview/[pageId]">;

async function loadPage({ params, searchParams }: Props) {
  const [{ pageId }, { mode }] = await Promise.all([params, searchParams]);
  if (!isValidPageId(pageId)) return null;
  return mode === "published"
    ? pageRepository.getPublished(pageId)
    : pageRepository.getDraft(pageId);
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const root = (await loadPage(props))?.data.root.props;
  return {
    title: root?.title || "Trang",
    description: root?.description || undefined,
    robots: { index: false },
  };
}

export default async function PreviewPage(props: Props) {
  const page = await loadPage(props);
  if (!page) notFound();
  const { mode } = await props.searchParams;
  return <PageRenderer data={page.data} mode={mode === "published" ? "published" : "preview"} />;
}
