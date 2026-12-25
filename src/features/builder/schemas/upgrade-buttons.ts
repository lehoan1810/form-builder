type Json = Record<string, unknown>;

const isObject = (value: unknown): value is Json =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/**
 * Button trước Phase 3 lưu `url`, nay là `action`. Nhận diện theo hình dạng thay vì schemaVersion, để
 * bản lưu từ một tab editor cũ còn mở cũng không mất liên kết.
 * Dữ liệu sai cấu trúc giữ nguyên cho parseDocument báo lỗi.
 */
export function upgradeButtons(data: unknown): unknown {
  if (!isObject(data) || !Array.isArray(data.content)) return data;
  return { ...data, content: data.content.map(upgradeNode) };
}

function upgradeNode(node: unknown): unknown {
  if (!isObject(node) || !isObject(node.props)) return node;
  const { props } = node;
  if (Array.isArray(props.items)) return { ...node, props: { ...props, items: props.items.map(upgradeNode) } };
  if (node.type !== "Button" || !("url" in props)) return node;
  const { url, ...rest } = props;
  return { ...node, props: { action: url ? { type: "OPEN_URL", url } : { type: "NONE" }, ...rest } };
}
