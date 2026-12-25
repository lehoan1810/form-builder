import { z } from "zod";
import { requestJson } from "@/lib/request";
import { productSchema, type Product } from "./product-schema";

const responseSchema = z.object({ products: z.array(productSchema) });
const TIMEOUT_MS = 10_000;
const BATCH_WINDOW_MS = 10;

export async function searchProducts(query: string, signal: AbortSignal): Promise<Product[]> {
  const body = await requestJson(`/api/products?q=${encodeURIComponent(query)}`, {
    signal: AbortSignal.any([signal, AbortSignal.timeout(TIMEOUT_MS)]),
  });
  return responseSchema.parse(body).products;
}

async function fetchBatch(ids: string[]): Promise<Map<string, Product>> {
  const body = await requestJson("/api/products/batch", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ids }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  return new Map(responseSchema.parse(body).products.map((product) => [product.id, product]));
}

let pending: { ids: Set<string>; result: Promise<Map<string, Product>> } | null = null;

/** Gom mọi ID được hỏi gần như cùng lúc vào một request. Trả về null nếu sản phẩm không tồn tại. */
export async function loadProduct(id: string): Promise<Product | null> {
  if (!pending) {
    const ids = new Set<string>();
    const result = new Promise((resolve) => setTimeout(resolve, BATCH_WINDOW_MS)).then(() => {
      pending = null;
      return fetchBatch([...ids]);
    });
    pending = { ids, result };
  }
  pending.ids.add(id);
  return (await pending.result).get(id) ?? null;
}
