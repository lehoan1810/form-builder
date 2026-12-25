import { Eye, PencilRuler } from "lucide-react";
import Link from "next/link";
import { buttonClass } from "@/components/Button";

export default function HomePage() {
  return (
    <main className="mx-auto grid min-h-dvh max-w-xl place-content-center gap-6 p-6">
      <h1 className="text-3xl font-bold tracking-tight">Trình tạo website</h1>
      <p className="text-slate-500">
        Kéo thả thành phần để dựng trang, sau đó xem trước bản nháp hoặc bản đã xuất bản.
      </p>
      <div className="flex flex-wrap gap-3">
        <Link href="/editor/demo" prefetch={false} className={buttonClass()}>
          <PencilRuler /> Mở trang demo
        </Link>
        <Link href="/preview/demo?mode=draft" prefetch={false} className={buttonClass("outline")}>
          <Eye /> Xem bản nháp
        </Link>
      </div>
    </main>
  );
}
