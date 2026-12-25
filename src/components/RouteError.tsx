"use client";

import { useEffect } from "react";
import { Button } from "@/components/Button";

export function RouteError({
  title,
  error,
  retry,
}: {
  title: string;
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => console.error(error), [error]);
  return (
    <div role="alert" className="grid min-h-dvh place-content-center gap-4 p-6 text-center">
      <h1 className="text-lg font-semibold">{title}</h1>
      <p className="text-slate-500">
        Dữ liệu trang có thể bị hỏng hoặc máy chủ đang gặp sự cố.
      </p>
      <div>
        <Button onClick={retry}>
          Thử lại
        </Button>
      </div>
    </div>
  );
}
