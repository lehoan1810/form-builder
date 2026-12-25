import { ImageWithFallback } from "@/components/ImageWithFallback";
import { px } from "../../../utils/style";
import type { BlockViewProps } from "../../block.types";

export function Image({
  ref,
  id,
  src,
  alt,
  width,
  aspectRatio,
  objectFit,
  borderRadius,
}: BlockViewProps<"Image">) {
  const ratio = aspectRatio === "auto" ? undefined : aspectRatio;
  return (
    <div
      ref={ref}
      data-block-id={id}
      className="max-w-full min-w-0 overflow-hidden"
      style={{
        width: width == null ? undefined : `${width}%`,
        borderRadius: px(borderRadius),
        aspectRatio: ratio,
      }}
    >
      <ImageWithFallback
        src={src}
        alt={alt}
        className={ratio ? "block size-full" : "block h-auto w-full"}
        style={{ objectFit }}
      />
    </div>
  );
}
