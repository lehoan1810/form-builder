"use client";

import { RouteError } from "@/components/RouteError";

export default function EditorError(props: { error: unknown; retry: () => void }) {
  return <RouteError title="Không mở được trình chỉnh sửa" {...props} />;
}
