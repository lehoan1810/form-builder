import { mockScenario } from "@/features/commerce/mock-scenario";
import { searchProducts } from "@/features/commerce/products/product-service";

export async function GET(request: Request) {
  const simulated = await mockScenario(request);
  if (simulated) return simulated;
  const query = new URL(request.url).searchParams.get("q") ?? "";
  return Response.json({ products: await searchProducts(query.slice(0, 200)) });
}
