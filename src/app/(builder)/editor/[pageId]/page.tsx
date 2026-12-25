import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BuilderLoader } from "@/features/builder/editor/BuilderLoader";
import { pageRepository } from "@/features/builder/persistence/file-page-repository";
import { isValidPageId } from "@/features/builder/persistence/page-repository";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Trình tạo website" };

export default async function EditorPage({ params }: PageProps<"/editor/[pageId]">) {
  const { pageId } = await params;
  if (!isValidPageId(pageId)) notFound();
  return <BuilderLoader pageId={pageId} initialPage={await pageRepository.getDraft(pageId)} />;
}
