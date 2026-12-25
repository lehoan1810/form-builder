// Bản không tải font từ CDN của Puck. Chỉ nạp cho nhóm route editor, trang public không có CSS này.
import "@puckeditor/core/no-external.css";
import "./builder.css";

export default function BuilderLayout({ children }: LayoutProps<"/">) {
  return children;
}
