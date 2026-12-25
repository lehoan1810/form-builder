"use client";

import dynamic from "next/dynamic";
import { BuilderSkeleton } from "./BuilderSkeleton";

/** Puck chỉ chạy trên trình duyệt; tắt SSR riêng cho editor và tách nó thành chunk riêng. */
export const BuilderLoader = dynamic(
  () => import("./BuilderEditor").then((module) => module.BuilderEditor),
  { ssr: false, loading: BuilderSkeleton },
);
