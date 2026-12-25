import "server-only";
import { normalizeText } from "@/lib/text";
import { catalog } from "./catalog";
import type { Product } from "./product";

// Điểm thay thế khi có API thật: ba hàm này là nơi duy nhất server đọc sản phẩm.
const byId = new Map(catalog.map((product) => [product.id, product]));

export async function searchProducts(query: string): Promise<Product[]> {
  const needle = normalizeText(query.trim());
  return catalog.filter(({ name, id }) => normalizeText(`${name} ${id}`).includes(needle));
}

export async function getProduct(id: string): Promise<Product | null> {
  return byId.get(id) ?? null;
}

/** ID trùng chỉ trả về một lần; ID không tồn tại bị bỏ qua. */
export async function getProducts(ids: string[]): Promise<Product[]> {
  return [...new Set(ids)].flatMap((id) => byId.get(id) ?? []);
}
