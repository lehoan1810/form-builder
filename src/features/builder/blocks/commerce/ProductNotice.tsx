import type { ProductLookup } from "../../utils/product-lookup";

const EDITOR_TEXT: Record<Exclude<ProductLookup["status"], "ready">, string> = {
  unset: "Chưa chọn sản phẩm. Hãy chọn trong bảng thuộc tính.",
  loading: "Đang tải sản phẩm…",
  error: "Không tải được sản phẩm.",
  missing: "Sản phẩm không còn tồn tại. Hãy chọn sản phẩm khác.",
  inactive: "Sản phẩm đã ngừng bán. Khách sẽ không thấy sản phẩm này.",
};

export function ProductNotice({ status, isEditing }: { status: ProductLookup["status"]; isEditing: boolean }) {
  if (status === "ready" || (!isEditing && status === "unset")) return null;
  return (
    <p role="status" className="rounded-lg bg-amber-50 p-3 text-center text-sm text-amber-900">
      {isEditing ? EDITOR_TEXT[status] : "Sản phẩm hiện không còn được bán."}
    </p>
  );
}
