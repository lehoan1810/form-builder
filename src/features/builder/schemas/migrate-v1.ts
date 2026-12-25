type Json = Record<string, unknown>;

const isObject = (value: unknown): value is Json =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/**
 * v1: Hero[HeroContent, Image]  ->  v2: Hero[Container[Row[Column, Column[Image]]]].
 * Hero v1 chỉ nằm ở cấp trang nên không cần duyệt sâu. ID mới suy ra từ ID cũ để đọc lại
 * nhiều lần vẫn cho cùng kết quả. Dữ liệu sai cấu trúc giữ nguyên cho parseDocument báo lỗi.
 */
export function migrateV1(data: unknown): unknown {
  if (!isObject(data) || !Array.isArray(data.content)) return data;
  return { ...data, content: data.content.map(migrateHero) };
}

function migrateHero(node: unknown): unknown {
  if (!isObject(node) || node.type !== "Hero" || !isObject(node.props)) return node;
  const { items, gap, maxWidth, ...props } = node.props;
  if (!Array.isArray(items)) return node;

  const row = {
    type: "Row",
    props: {
      id: `Row-${props.id}`,
      columns: { desktop: 2, tablet: 2, mobile: 1 },
      gap,
      items: items.map(toColumn),
    },
  };
  const container = {
    type: "Container",
    props: { id: `Container-${props.id}`, maxWidth, align: "center", padding: 0, items: [row] },
  };
  return { ...node, props: { ...props, items: [container] } };
}

function toColumn(child: unknown): unknown {
  if (!isObject(child) || !isObject(child.props)) return child;
  if (child.type === "HeroContent")
    return { type: "Column", props: { ...child.props, justifyContent: "center" } };
  return {
    type: "Column",
    props: {
      id: `Column-${child.props.id}`,
      gap: 24,
      alignItems: "start",
      justifyContent: "center",
      items: [child],
    },
  };
}
