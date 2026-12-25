"use client";

import { RouteError } from "@/components/RouteError";

export default function PreviewError(props: { error: unknown; retry: () => void }) {
  return <RouteError title="Không hiển thị được trang" {...props} />;
}
