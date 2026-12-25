import type { Config } from "@puckeditor/core";
import { Render } from "@puckeditor/core/rsc";
import type { CartMode } from "@/features/commerce/cart/cart-store";
import { CartProvider } from "@/features/commerce/cart/CartProvider";
import { getProducts } from "@/features/commerce/products/product-service";
import { renderConfig } from "../engine/puck/render-config";
import type { BuilderData } from "../types/blocks";
import { collectProductIds, type ProductMetadata } from "../utils/product-lookup";

// shortcut: POC chỉ có một website; lấy từ dữ liệu trang khi có nhiều website.
const WEBSITE_ID = "demo";

export async function PageRenderer({ data, mode }: { data: BuilderData; mode: CartMode }) {
  const ids = collectProductIds(data);
  const products = ids.length ? await getProducts(ids) : [];
  const metadata: ProductMetadata = { products: Object.fromEntries(products.map((p) => [p.id, p])) };
  return (
    <CartProvider websiteId={WEBSITE_ID} mode={mode}>
      <Render<Config> config={renderConfig} data={data} metadata={metadata} />
    </CartProvider>
  );
}
