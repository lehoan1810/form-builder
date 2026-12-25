"use client";

import { ImageOff } from "lucide-react";
import { useCallback, useState, type CSSProperties } from "react";

/** Ảnh lấp đầy khung cha; hiện ô thay thế khi thiếu đường dẫn hoặc tải lỗi. */
export function ImageWithFallback({
  src,
  alt,
  className,
  style,
  lazy,
  emptyLabel = "Không tải được ảnh",
}: {
  src: string | null | undefined;
  alt: string | null | undefined;
  className?: string;
  style?: CSSProperties;
  lazy?: boolean;
  emptyLabel?: string;
}) {
  // Lưu src bị lỗi thay vì boolean: đổi src thì tự thử tải lại.
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  // Ảnh render từ server có thể lỗi trước khi hydrate, lúc đó onError không chạy.
  const checkLoaded = useCallback((img: HTMLImageElement | null) => {
    if (img?.complete && img.naturalWidth === 0) setFailedSrc(img.getAttribute("src"));
  }, []);

  if (!src || failedSrc === src) {
    const label = src ? "Không tải được ảnh" : emptyLabel;
    return (
      <div
        role="img"
        aria-label={alt || label}
        className="flex size-full min-h-40 flex-col items-center justify-center gap-2 bg-slate-100 text-sm text-slate-500"
      >
        <ImageOff aria-hidden className="size-6" />
        {label}
      </div>
    );
  }
  return (
    // URL ảnh do người dùng nhập nên không thể khai báo trước host cho next/image.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={checkLoaded}
      src={src}
      alt={alt ?? ""}
      draggable={false}
      loading={lazy ? "lazy" : undefined}
      onError={() => setFailedSrc(src)}
      className={className}
      style={style}
    />
  );
}
