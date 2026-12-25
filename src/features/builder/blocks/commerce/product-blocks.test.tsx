// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { Profiler, type ReactNode } from "react";
import { afterEach, expect, it } from "vitest";
import { catalog } from "@/features/commerce/products/catalog";
import { formatVnd } from "@/features/commerce/products/product";
import { CartProvider } from "@/features/commerce/cart/CartProvider";
import { ProductScope } from "@/features/commerce/products/ProductScope";
import { CommerceButton } from "../primitives/Button/CommerceButton";
import { CartIcon } from "./CartIcon/CartIcon";
import { ProductDescription } from "./ProductDescription/ProductDescription";
import { ProductGallery } from "./ProductGallery/ProductGallery";
import { ProductPrice } from "./ProductPrice/ProductPrice";
import { ProductTitle } from "./ProductTitle/ProductTitle";
import { QuantitySelector } from "./QuantitySelector/QuantitySelector";
import { VariantSelector } from "./VariantSelector/VariantSelector";

// happy-dom không tải ảnh và báo complete với kích thước 0, tức là giống ảnh lỗi.
Object.defineProperty(HTMLImageElement.prototype, "complete", { get: () => false });
afterEach(cleanup);
const shirt = catalog.find((p) => p.id === "ao-thun-co-tron")!;
const fontSize = { desktop: 16 };

function Section({ name, onRender }: { name: string; onRender: (id: string) => void }) {
  const measure = (id: string, node: ReactNode) => (
    <Profiler id={`${name}.${id}`} onRender={onRender}>{node}</Profiler>
  );
  const base = { isEditing: false, color: "#000", align: "left" as const, fontSize };
  return (
    <section aria-label={name}>
      <ProductScope product={shirt}>
        {measure("title", <ProductTitle id="t" {...base} level="h2" fontWeight={700} />)}
        {measure("description", <ProductDescription id="d" {...base} lineHeight={1.5} />)}
        {measure("price", <ProductPrice id="p" {...base} />)}
        {measure("gallery", <ProductGallery id="g" width={100} isEditing={false} />)}
        {measure("variant", <VariantSelector id="v" isEditing={false} />)}
        {measure("add", <CommerceButton id="b" label="Thêm" type="ADD_TO_CART" hasOwnProduct={false} ownVariant={null} className="" style={{}} />)}
        {measure("quantity", <QuantitySelector id="q" isEditing={false} />)}
      </ProductScope>
    </section>
  );
}

it("hai khu vực cùng sản phẩm độc lập, và chỉ phần phụ thuộc mới render lại", () => {
  const renders: string[] = [];
  const onRender = (id: string) => renders.push(id);
  render(<><Section name="A" onRender={onRender} /><Section name="B" onRender={onRender} /></>);
  const a = within(screen.getByRole("region", { name: "A" }));
  const b = within(screen.getByRole("region", { name: "B" }));
  const act = (run: () => void) => {
    renders.length = 0;
    run();
    return [...renders].sort();
  };

  expect(act(() => fireEvent.click(a.getByRole("button", { name: "Tăng số lượng" })))).toEqual(["A.add", "A.quantity"]);
  expect(a.getByRole("group", { name: "Số lượng" }).textContent).toContain("2");
  expect(b.getByRole("group", { name: "Số lượng" }).textContent).toContain("1");

  // Đổi màu, giá giữ nguyên: Price không render lại.
  expect(act(() => fireEvent.click(a.getByRole("radio", { name: "Trắng" })))).toEqual(["A.add", "A.gallery", "A.quantity", "A.variant"]);
  expect(a.getByRole("img", { name: shirt.name }).getAttribute("src")).toContain("trang");
  expect(b.getByRole("img", { name: shirt.name }).getAttribute("src")).toContain("den");

  expect(act(() => fireEvent.click(a.getByRole("radio", { name: "XL" })))).toEqual(["A.add", "A.gallery", "A.price", "A.quantity", "A.variant"]);
  expect(a.getByText(formatVnd(219000).replaceAll("\u00a0", " "))).toBeTruthy();
  expect(b.queryByText(formatVnd(219000).replaceAll("\u00a0", " "))).toBeNull();
});

it("ngoài ProductScope: editor hiện chỗ giữ, trang public không hiện gì", () => {
  const { container, rerender } = render(<QuantitySelector id="q" isEditing />);
  expect(container.textContent).toContain("Số lượng");
  expect(container.querySelector('[data-block-id="q"]')).not.toBeNull();
  rerender(<QuantitySelector id="q" isEditing={false} />);
  expect(container.innerHTML).toBe("");
});

it("thêm vào giỏ: đúng biến thể và số lượng; chỉ biểu tượng giỏ render lại", () => {
  const renders: string[] = [];
  const onRender = (id: string) => renders.push(id);
  render(
    <CartProvider websiteId="t" mode="preview">
      <Profiler id="icon" onRender={onRender}><CartIcon id="c" color="#000" isEditing={false} /></Profiler>
      <Section name="A" onRender={onRender} />
      <Section name="B" onRender={onRender} />
    </CartProvider>,
  );
  const a = within(screen.getByRole("region", { name: "A" }));
  fireEvent.click(a.getByRole("radio", { name: "M" }));
  fireEvent.click(a.getByRole("button", { name: "Tăng số lượng" }));
  renders.length = 0;
  fireEvent.click(a.getByRole("button", { name: "Thêm" }));
  expect(renders).toEqual(["icon"]);
  expect(screen.getByRole("button", { name: "Giỏ hàng, 2 sản phẩm" })).toBeTruthy();
  expect(JSON.parse(localStorage.getItem("cart:t:preview")!).state).toEqual({
    items: [{ productId: shirt.id, variantId: shirt.variants[1].id, quantity: 2 }],
  });
  fireEvent.click(a.getByRole("radio", { name: "Xanh (hết hàng)" }));
  expect(a.getByRole("button", { name: "Hết hàng" }).hasAttribute("disabled")).toBe(true);
});
