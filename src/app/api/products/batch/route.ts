import { z } from "zod";
import { mockScenario } from "@/features/commerce/mock-scenario";
import { PRODUCT_ID } from "@/features/commerce/products/product-schema";
import { getProducts } from "@/features/commerce/products/product-service";

const bodySchema = z.object({ ids: z.array(z.string().regex(PRODUCT_ID)).max(200) });

export async function POST(request: Request) {
  const simulated = await mockScenario(request);
  if (simulated) return simulated;
  const body = bodySchema.safeParse(await request.json().catch(() => null));
  if (!body.success)
    return Response.json({ error: "Danh sách mã sản phẩm không hợp lệ." }, { status: 400 });
  return Response.json({ products: await getProducts(body.data.ids) });
}
