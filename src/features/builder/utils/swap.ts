import type { ComponentData, Slot } from "@puckeditor/core";
import { canNest } from "../schemas/nesting";
import type { BlockType, BuilderData } from "../types/blocks";

type Node = ComponentData & { props: { items?: Slot } };
type Found = { node: Node; path: Node[] };

const childrenOf = (node: Node) => (node.props.items ?? []) as Node[];

function find(nodes: Node[], id: string, path: Node[] = []): Found | null {
  for (const node of nodes) {
    if (node.props.id === id) return { node, path };
    const found = find(childrenOf(node), id, [...path, node]);
    if (found) return found;
  }
  return null;
}

/** Hoán đổi đúng vị trí hai node. Node, ID và nhánh không liên quan giữ nguyên reference. */
export function swapNodes(data: BuilderData, idA: string, idB: string): BuilderData {
  const content = data.content as Node[];
  const a = find(content, idA);
  const b = find(content, idB);
  if (!a || !b) throw new Error("Không tìm thấy thành phần cần đổi chỗ.");
  if (a.node === b.node) return data;
  if (a.path.includes(b.node) || b.path.includes(a.node))
    throw new Error("Không thể đổi chỗ một thành phần với thành phần nằm trong nó.");

  const fits = (node: Node, parent: Node | undefined) =>
    !parent || canNest(parent.type as BlockType, node.type as BlockType);
  if (!fits(a.node, b.path.at(-1)) || !fits(b.node, a.path.at(-1)))
    throw new Error("Hai thành phần này không thể đặt vào vị trí của nhau.");

  const ancestors = new Set([...a.path, ...b.path]);
  const replace = (nodes: Node[]): Node[] =>
    nodes.map((node) => {
      if (node === a.node) return b.node;
      if (node === b.node) return a.node;
      if (!ancestors.has(node)) return node;
      return { ...node, props: { ...node.props, items: replace(childrenOf(node)) } };
    });
  return { ...data, content: replace(content) as BuilderData["content"] };
}
