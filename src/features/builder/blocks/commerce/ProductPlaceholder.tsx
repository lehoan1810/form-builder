import type { BlockViewProps } from "../block.types";

/** Phần tử sản phẩm chưa có dữ liệu: editor vẫn cần chỗ để chọn và kéo, trang public không hiện gì. */
export function ProductPlaceholder({
  ref,
  id,
  label,
  isEditing,
}: Pick<BlockViewProps<"ProductTitle">, "ref" | "id"> & { label: string; isEditing: boolean }) {
  if (!isEditing) return null;
  return (
    <div
      ref={ref}
      data-block-id={id}
      className="w-full rounded-lg border border-dashed border-slate-300 p-3 text-sm text-slate-500"
    >
      {label}: cần nằm trong Khu vực sản phẩm đã chọn sản phẩm
    </div>
  );
}
