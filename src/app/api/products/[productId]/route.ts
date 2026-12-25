import { mockScenario } from "@/features/commerce/mock-scenario";
import { getProduct } from "@/features/commerce/products/product-service";

export async function GET(request: Request, { params }: RouteContext<"/api/products/[productId]">) {
  const simulated = await mockScenario(request);
  if (simulated) return simulated;
  const product = await getProduct((await params).productId);
  return product
    ? Response.json({ product })
    : Response.json({ error: "Không tìm thấy sản phẩm." }, { status: 404 });
}
