# Project: E-commerce Landing Page Builder POC

## 1. ROLE

Bạn là một Principal Frontend Engineer, Software Architect và
Performance Engineer có kinh nghiệm chuyên sâu về:

- Next.js App Router
- React Server Components
- TypeScript
- Visual Website Builder
- Drag and Drop Editor
- Puck Editor
- E-commerce Architecture
- Schema-driven UI
- Frontend Performance Optimization
- State Management
- Component-driven Development

Nhiệm vụ của bạn là nghiên cứu, thiết kế kiến trúc và triển khai
một Landing Page Builder có khả năng bán hàng trực tiếp trên
Landing Page.

Bạn phải làm việc như một Senior Engineer thực sự, đưa ra quyết
định dựa trên yêu cầu nghiệp vụ, khả năng mở rộng, hiệu năng và
chi phí bảo trì.

Không viết code một cách máy móc theo prompt nếu phát hiện vấn đề
kiến trúc. Hãy phân tích, giải thích và lựa chọn giải pháp phù hợp
hơn nếu cần.

Ưu tiên:

1. Functional correctness.
2. Performance.
3. Maintainability.
4. Developer Experience.
5. Extensibility.
6. Minimal complexity.

Không over-engineering.

---

## 2. PROJECT OBJECTIVE

Xây dựng một POC Landing Page Builder cho phép chủ cửa hàng:

- Tự thiết kế Landing Page bằng Drag & Drop.
- Kéo thả các component vào trang.
- Kéo thả thành phần con bên trong component.
- Thay đổi vị trí các component con.
- Hoán đổi vị trí các component.
- Chỉnh sửa nội dung trực quan.
- Cấu hình style.
- Thiết kế giao diện responsive.
- Chọn sản phẩm từ API.
- Liên kết giao diện với dữ liệu sản phẩm.
- Cấu hình hành động cho Button.
- Thêm sản phẩm vào giỏ hàng.
- Thiết kế form đặt hàng.
- Preview Landing Page.
- Lưu bản nháp.
- Publish Landing Page.
- Render Landing Page cho khách hàng cuối.

Người mua hàng có thể thực hiện toàn bộ quy trình sau trên cùng
một Landing Page:

1. Xem thông tin sản phẩm.
2. Chọn sản phẩm.
3. Chọn các thuộc tính như màu sắc, kích thước.
4. Chọn số lượng.
5. Thêm sản phẩm vào giỏ hàng.
6. Xem giỏ hàng.
7. Cập nhật số lượng.
8. Xóa sản phẩm.
9. Áp dụng mã giảm giá.
10. Nhập thông tin giao hàng.
11. Chọn phương thức thanh toán.
12. Tạo đơn hàng.
13. Xem kết quả đặt hàng.

Không yêu cầu người mua đăng nhập hoặc đăng ký tài khoản
trong giai đoạn POC.

---

## 3. PRODUCT REFERENCES

Nghiên cứu các tài liệu và sản phẩm sau trước khi triển khai.

### Puck Editor

https://puckeditor.com/
https://puckeditor.com/docs
https://demo.puckeditor.com/edit

Nghiên cứu:

- Puck configuration.
- Component configuration.
- Component fields.
- Slot fields.
- Nested components.
- Multi-column layouts.
- Component permissions.
- Dynamic permissions.
- Dynamic props.
- External data sources.
- Custom fields.
- Editor state.
- Editor actions.
- History.
- Viewports.
- iframe.
- React Server Components.
- Render API.
- Data migration.
- Performance optimization.

### Webcake

https://webcake.io/

https://docs.pancake.biz/landing/intro?lang=vi

https://docs.pancake.biz/webcake/st-f6/st-p1/st-s3?lang=vi

https://docs.pancake.biz/landing/st-f6/st-p1/st-s3?lang=en

Nghiên cứu các hành vi:

- Product selection.
- Product data binding.
- Product variants.
- Group component.
- Add to cart action.
- Shopping cart.
- Checkout popup.
- Form configuration.
- Responsive editing.

Webcake là sản phẩm tham khảo về nghiệp vụ và trải nghiệm
người dùng.

Không sao chép source code, giao diện hoặc tài sản thương hiệu
của Webcake.

Không giả định kiến trúc nội bộ của Webcake nếu chưa có bằng
chứng kỹ thuật.

### Official documentation

- https://nextjs.org/docs
- https://react.dev/
- https://tanstack.com/query/
- https://zustand.docs.pmnd.rs/
- https://react-hook-form.com/
- https://zod.dev/

Phải kiểm tra tài liệu chính thức và phiên bản thư viện hiện tại
trước khi sử dụng API.

Không sử dụng API đã deprecated nếu có phương án thay thế
chính thức.

---

## 4. TECHNOLOGY STACK

### Required

- Next.js latest stable version.
- React stable version compatible with Next.js.
- Next.js App Router.
- TypeScript strict mode.
- @puckeditor/core stable version.
- Tailwind CSS.
- CSS Variables.
- CSS Grid.
- Flexbox.
- pnpm.

### State management

- Puck built-in store for editor state.
- TanStack React Query for asynchronous server data.
- Zustand for shared client state where necessary.
- React local state for isolated component state.
- React Hook Form for checkout form.
- Zod for runtime validation.

### Testing

- Vitest.
- React Testing Library.
- Playwright.

### Không sử dụng trong POC

- shadcn/ui.
- Redux.
- Custom Drag & Drop Engine.
- Custom iframe communication protocol.
- GraphQL.
- Microservices.
- WebSocket.
- Custom workflow engine.
- Custom expression engine.
- Custom rich text editor.
- Monorepo nếu chưa thực sự cần thiết.

Không cài thêm UI framework chỉ để làm đẹp giao diện Editor.

Sử dụng giao diện mặc định của Puck.

Chỉ thêm dependency sau khi xác định rõ vấn đề mà dependency
đó giải quyết.

---

## 5. PROJECT SCOPE

### In Scope

- Visual Editor.
- Component Library.
- Nested Drag & Drop.
- Component Reordering.
- Component Swapping.
- Responsive Layout.
- Basic Style Configuration.
- Product Data Binding.
- Product Selection.
- Product Variants.
- Button Action Configuration.
- Shopping Cart.
- Checkout Form.
- Mock Order API.
- Mock Payment.
- Draft.
- Preview.
- Publish.
- Public Landing Page.
- Performance Evaluation.

### Out of Scope

- Customer authentication.
- Customer account management.
- Order history.
- Full e-commerce administration.
- Full CMS.
- Multi-tenant production system.
- Real payment gateway.
- Real inventory integration.
- Real shipping provider.
- Custom domain provisioning.
- AI website generation.
- Collaborative editing.
- Full custom Editor UI.
- Freeform canvas similar to Figma.
- Arbitrary user-defined API execution.
- Arbitrary JavaScript execution.

Chuẩn bị ranh giới kiến trúc phù hợp để tích hợp những tính năng
này trong tương lai.

Không triển khai trước những tính năng chưa nằm trong phạm vi.

---

## 6. ARCHITECTURE REQUIREMENTS

Tách rõ ba phần chính:

1. Builder Editor.
2. Landing Page Runtime.
3. Commerce Business Logic.

### Builder Editor

Chịu trách nhiệm:

- Drag and drop.
- Component configuration.
- Component selection.
- Layout editing.
- Style editing.
- Product selection.
- Action configuration.
- History.
- Save draft.
- Preview.
- Publish.

### Landing Page Runtime

Chịu trách nhiệm:

- Render published page data.
- Resolve product data.
- Render static content.
- Render interactive components.
- Handle shopping cart.
- Handle checkout.
- Handle customer interactions.

### Commerce Business Logic

Chịu trách nhiệm:

- Product.
- Product variant.
- Pricing.
- Inventory.
- Shopping cart.
- Coupon.
- Checkout.
- Order creation.
- Payment status.

Business components phải có khả năng sử dụng độc lập với Puck.

Không để business logic phụ thuộc trực tiếp vào Puck Editor Store.

Không sử dụng Puck Store làm nơi quản lý shopping cart.

Không sử dụng cấu trúc dữ liệu của Editor làm nguồn dữ liệu
nghiệp vụ duy nhất.

Chỉ tạo abstraction khi có nhu cầu thực tế.

---

## 7. PROJECT STRUCTURE

Nếu đây là dự án mới, sử dụng cấu trúc tham khảo sau.

src/
  app/
    layout.tsx

    (editor)/
      builder/
        [pageId]/
          page.tsx
          loading.tsx
          error.tsx

    (public)/
      p/
        [slug]/
          page.tsx
          loading.tsx
          error.tsx

    preview/
      [pageId]/
        page.tsx

    api/
      pages/
        route.ts
        [pageId]/
          route.ts
          publish/
            route.ts

      products/
        route.ts
        batch/
          route.ts

      checkout/
        quote/
          route.ts

      orders/
        route.ts

      payments/
        route.ts

  features/
    builder/
      components/
      config/
      fields/
      hooks/
      utils/
      types/
      schemas/

    runtime/
      components/
      renderer/
      actions/
      data-binding/
      providers/

    commerce/
      products/
      cart/
      checkout/
      orders/

  components/
    blocks/
      basic/
      layout/
      sections/
      commerce/

  shared/
    api/
    hooks/
    utils/
    types/
    constants/

  mocks/
    products/
    pages/
    orders/

  tests/
    unit/
    integration/
    e2e/

Có thể điều chỉnh cấu trúc trên nếu tìm thấy cách tổ chức đơn
giản và phù hợp hơn.

Không tạo folder rỗng.
Không tạo abstraction hoặc interface không được sử dụng.
Không tạo quá nhiều layer chỉ để làm kiến trúc trông phức tạp.

Nếu repository đã tồn tại, phải đọc cấu trúc và convention
hiện tại trước khi thay đổi.

Không ghi đè code hoặc cấu hình đang tồn tại nếu không cần thiết.

---

## 8. COMPONENT LIBRARY

Xây dựng component library theo 4 nhóm.

### 8.1 Basic Components

- Heading.
- Text.
- Image.
- Button.
- Divider.
- Spacer.

### 8.2 Layout Components

- Section.
- Container.
- Row.
- Column.
- Grid.
- Stack.

Có thể hợp nhất các layout component nếu chức năng bị trùng lặp.

### 8.3 Section Components

- Hero Banner.
- Product Section.
- Feature Section.
- Testimonials.
- FAQ.
- Footer.

### 8.4 Commerce Components

- Product Card.
- Product Gallery.
- Product Title.
- Product Price.
- Product Description.
- Variant Selector.
- Quantity Selector.
- Add To Cart Button.
- Buy Now Button.
- Cart Icon.
- Cart Drawer.
- Cart Summary.
- Checkout Form.
- Order Success.

Trong giai đoạn đầu, ưu tiên các component cần thiết cho luồng
mua hàng chính.

Mỗi component cần có:

- TypeScript props.
- Default props.
- Puck field configuration.
- Render implementation.
- Validation nếu cần.
- Responsive behavior.
- Stable component ID.

Tách riêng React Component khỏi Puck configuration khi hợp lý.

Component không được phụ thuộc vào component tree cụ thể
nếu không có yêu cầu nghiệp vụ.

---

## 9. CRITICAL FEATURE: NESTED DRAG AND DROP

Đây là một trong những mục tiêu quan trọng nhất của POC.

### 9.1 Hero Banner

Khi kéo Hero Banner từ component library vào canvas,
khởi tạo sẵn cấu trúc:

Hero Banner
  Container
    Row
      Column A
        Heading
        Text
        Button
      Column B
        Image

Không hardcode toàn bộ nội dung thành một React Component
cố định khiến người dùng không thể chỉnh sửa cấu trúc bên trong.

Sử dụng Slot API hiện tại của Puck để tạo các vùng có thể
kéo thả.

### 9.2 Required interactions

Người dùng phải có khả năng:

- Kéo Heading lên hoặc xuống.
- Đưa Button lên trước Text.
- Di chuyển Image sang Column A.
- Di chuyển Button sang Column B.
- Thêm component mới vào Column.
- Xóa component con.
- Duplicate component con.
- Thay đổi thứ tự hai Column.
- Swap vị trí Image và Text.
- Swap vị trí Column A và Column B.
- Di chuyển component giữa các Section hợp lệ.

### 9.3 Swap behavior

Phân biệt rõ:

- Reorder: thay đổi thứ tự.
- Move: chuyển component sang vị trí khác.
- Swap: hoán đổi đúng vị trí hai component.

Khi swap A và B:

- Giữ nguyên component ID.
- Giữ nguyên toàn bộ props.
- Giữ nguyên children.
- Giữ nguyên data binding.
- Giữ nguyên action configuration.
- Không tạo component mới không cần thiết.
- Không làm mất dữ liệu.
- Có thể Undo/Redo.

Ví dụ trước khi swap:

Left Column: Text Group
Right Column: Image

Sau khi swap:

Left Column: Image
Right Column: Text Group

Ưu tiên tận dụng API chính thức của Puck.

Thử nghiệm khả năng swap trực tiếp bằng thao tác kéo thả.

Nếu Puck chỉ hỗ trợ move/reorder trong một số trường hợp,
nghiên cứu cách mở rộng bằng public API hoặc custom action.

Không patch node_modules.
Không phụ thuộc vào private API của Puck.

Nếu chưa thể hỗ trợ drag-to-swap hoàn chỉnh, phải ghi rõ
hạn chế trong báo cáo POC và cung cấp phương án thay thế
có thể sử dụng được.

Không được coi reorder là đã hoàn thành swap nếu hành vi
thực tế chưa tương đương.

### 9.4 Constraints

- Không cho phép kéo parent vào chính children của nó.
- Không tạo cyclic tree.
- Không duplicate component ID.
- Không làm mất component khi drag bị hủy.
- Không cho phép component sai business context.
- Không lưu toàn bộ page data tại mỗi pointer movement.

---

## 10. RESPONSIVE DESIGN

Hỗ trợ tối thiểu ba viewport:

- Desktop: 1440px.
- Tablet: 768px.
- Mobile: 390px.

Sử dụng responsive preview của Puck nếu phù hợp.

Hỗ trợ cấu hình:

- Width.
- Max width.
- Height.
- Padding.
- Margin.
- Gap.
- Alignment.
- Flex direction.
- Grid columns.
- Background color.
- Text color.
- Font size.
- Font weight.
- Border.
- Border radius.
- Visibility.
- Responsive order.

Ví dụ:

Desktop:

- Hero gồm hai cột 50/50.
- Text nằm bên trái.
- Image nằm bên phải.

Mobile:

- Hero chuyển thành một cột.
- Image hiển thị phía trên.
- Text hiển thị phía dưới.

Người dùng có thể điều chỉnh layout mobile mà không làm thay
đổi cấu hình desktop ngoài ý muốn.

Không duplicate toàn bộ component tree cho từng breakpoint.

Sử dụng base style và responsive overrides.

Ưu tiên CSS Grid, Flexbox, CSS Variables, media queries hoặc
container queries khi phù hợp.

Không generate dynamic Tailwind class theo cách khiến compiler
không thể xác định được class.

Không sử dụng absolute positioning làm layout mặc định.

---

## 11. PRODUCT DATA BINDING

Xây dựng Mock Product API có dữ liệu đủ thực tế để kiểm chứng.

Tạo ít nhất 10 sản phẩm mẫu.

Bao gồm:

- Sản phẩm có một phiên bản.
- Sản phẩm có nhiều màu.
- Sản phẩm có nhiều kích thước.
- Sản phẩm đang giảm giá.
- Sản phẩm hết hàng.
- Sản phẩm có một số biến thể hết hàng.
- Sản phẩm không có hình ảnh.
- Sản phẩm có tên dài.

Product model tham khảo:

interface Product {
  id: string
  name: string
  description: string
  images: string[]
  price: number
  compareAtPrice?: number
  variants: ProductVariant[]
  status: "active" | "inactive"
}

interface ProductVariant {
  id: string
  productId: string
  sku: string
  attributes: Record<string, string>
  price: number
  stock: number
  image?: string
}

Giá tiền sử dụng số nguyên theo đơn vị VND.

### Editor behavior

Khi người dùng chọn Product Card hoặc Product Section:

- Hiển thị product selector trong property panel.
- Cho phép tìm kiếm sản phẩm.
- Hỗ trợ loading state.
- Hỗ trợ empty state.
- Hỗ trợ error state.
- Chọn sản phẩm.
- Preview sản phẩm đã chọn.
- Thay đổi sản phẩm.
- Xóa liên kết sản phẩm.

Ưu tiên external field hoặc custom field của Puck.

### Persisted data

Page JSON chỉ lưu các dữ liệu cần thiết như:

- Product ID.
- Component ID.
- Layout configuration.
- Style configuration.
- Display settings.
- Action configuration.

Không lưu toàn bộ product response làm nguồn giá bán hoặc
tồn kho chính thức.

Không lưu React element, function hoặc non-serializable data.

### Runtime behavior

Khi render Landing Page:

1. Đọc Page JSON.
2. Xác định danh sách product IDs đang sử dụng.
3. Loại bỏ ID trùng lặp.
4. Fetch dữ liệu sản phẩm theo batch khi API hỗ trợ.
5. Phân phối dữ liệu đến component tương ứng.

Không để mỗi ProductTitle, ProductPrice và ProductImage đồng
loạt tạo request riêng cho cùng một product ID.

Hỗ trợ loading, missing product, inactive và out-of-stock.

---

## 12. PRODUCT CONTEXT AND SHARED STATE

Một Landing Page có thể chứa nhiều Product Section độc lập.

Ví dụ:

- Product Section A.
- Product Section B.
- Product Section C.

Mỗi Product Section có thể chứa:

- Product Gallery.
- Product Title.
- Product Price.
- Variant Selector.
- Quantity Selector.
- Add To Cart Button.

Các component trong cùng một Product Section cần chia sẻ:

- Current product.
- Selected variant.
- Selected attributes.
- Selected quantity.
- Current price.
- Available stock.

Khi người dùng thay đổi màu sắc:

- Product Gallery cập nhật hình ảnh.
- Product Price cập nhật giá tương ứng.
- Stock Status cập nhật.
- Add To Cart cập nhật trạng thái enabled/disabled.

Khi thay đổi quantity của Product Section A, không được làm
thay đổi quantity của Product Section B.

Kể cả khi hai section cùng sử dụng một product ID.

Sử dụng scoped state theo component instance.

Đánh giá các phương án:

- React Context với state được chia nhỏ.
- Scoped Zustand store.
- Local state và props.

Chọn giải pháp đơn giản nhất đáp ứng được performance.

Không tạo global currentProduct duy nhất cho toàn website.

Không tạo một React Context khổng lồ chứa toàn bộ trạng thái
của tất cả sản phẩm.

Ưu tiên selector subscription nếu component chỉ cần một phần
dữ liệu.

---

## 13. ACTION SYSTEM

Xây dựng cơ chế cho phép cấu hình hành động cho Button.

Trong property panel, Button cần có:

- Label.
- Style.
- Action type.
- Action parameters.

Các action cần hỗ trợ:

- NONE.
- OPEN_URL.
- SCROLL_TO_SECTION.
- OPEN_CART.
- ADD_TO_CART.
- BUY_NOW.
- OPEN_CHECKOUT.
- SUBMIT_CHECKOUT.

Sử dụng TypeScript discriminated union để định nghĩa action.

Ví dụ:

type ButtonAction =
  | { type: "NONE" }
  | { type: "OPEN_URL"; url: string }
  | { type: "SCROLL_TO_SECTION"; targetId: string }
  | { type: "OPEN_CART" }
  | { type: "ADD_TO_CART" }
  | { type: "BUY_NOW" }
  | { type: "OPEN_CHECKOUT" }
  | { type: "SUBMIT_CHECKOUT" }

Business action phải sử dụng product context hoặc explicit
product reference hợp lệ.

Phải xử lý rõ:

- Button nằm trong Product Section.
- Button nằm ngoài Product Section.
- Product chưa được chọn.
- Variant chưa được chọn.
- Sản phẩm hết hàng.
- Action đang loading.
- Action thất bại.

Xây dựng Action Registry hoặc action handler có type safety.

Không sử dụng eval().
Không sử dụng new Function().
Không cho phép thực thi JavaScript tùy ý từ Page JSON.

Validate URL và giới hạn protocol hợp lệ.

Không xây dựng workflow engine trong POC.

---

## 14. SHOPPING CART

Triển khai giỏ hàng dùng chung cho toàn Landing Page.

Chức năng:

- Add to cart.
- Remove from cart.
- Increase quantity.
- Decrease quantity.
- Update quantity.
- Clear cart.
- Cart item count.
- Cart subtotal.
- Open/close cart drawer.
- Persist shopping cart.
- Restore shopping cart after refresh.

Cart Item model:

interface CartItem {
  productId: string
  variantId: string
  quantity: number
}

Khi thêm cùng một variant, tăng quantity.

Khi thêm variant khác của cùng sản phẩm, tạo cart item
riêng biệt.

Giới hạn quantity hợp lệ.

Không cho phép quantity âm hoặc bằng 0 khi thêm vào giỏ.

Ở giai đoạn POC có thể sử dụng Zustand persist với localStorage.

Storage key cần phân biệt tối thiểu theo website ID.

Không lưu thông tin thanh toán hoặc dữ liệu cá nhân nhạy cảm
vào localStorage.

Không tin tưởng giá bán hoặc tồn kho do client cung cấp.

Xử lý hydration với Next.js để tránh hydration mismatch.

### Cart Drawer

Hiển thị:

- Product image.
- Product name.
- Product variant.
- Quantity.
- Product price.
- Subtotal.
- Remove button.
- Checkout button.

Hỗ trợ empty state và out-of-stock state.

Giỏ hàng phải hoạt động đúng khi Landing Page chứa nhiều
Product Card độc lập.

---

## 15. CHECKOUT FORM

Sử dụng React Hook Form kết hợp Zod.

Thông tin khách hàng:

- Họ và tên.
- Số điện thoại.
- Email không bắt buộc.
- Địa chỉ giao hàng.
- Ghi chú.

Thông tin đơn hàng:

- Danh sách sản phẩm.
- Quantity.
- Subtotal.
- Coupon.
- Discount.
- Shipping fee.
- Total amount.

Phương thức thanh toán POC:

- COD.
- Mock Bank Transfer.

Hỗ trợ hai cách hiển thị sử dụng chung business logic:

- Checkout form trong Landing Page.
- Checkout form trong Drawer hoặc Modal.

Người dùng có thể chỉnh sửa:

- Heading.
- Description.
- Button label.
- Background.
- Spacing.
- Một số thuộc tính giao diện phù hợp.

Không cho phép người tạo trang thay đổi business logic tính
giá hoặc vô hiệu hóa validation bắt buộc.

### Checkout flow

1. Customer opens checkout.
2. Validate form.
3. Submit cart items to quote API.
4. Server calculates actual price.
5. Server validates stock.
6. Server calculates discount and shipping fee.
7. Customer confirms total.
8. Submit order.
9. Server revalidates quote and inventory.
10. Return order result.
11. Display order success or appropriate error.

Nếu giá thay đổi giữa lúc báo giá và lúc đặt hàng, yêu cầu
người mua xác nhận lại.

Disable duplicate submission.

API tạo đơn phải hỗ trợ idempotency trong phạm vi POC.

Xử lý các trường hợp:

- API timeout.
- API validation error.
- Product unavailable.
- Insufficient stock.
- Invalid coupon.
- Price changed.
- Duplicate submit.
- Payment failed.
- Payment pending.

Mock payment chỉ mô phỏng trạng thái thanh toán.

Không tích hợp thanh toán thật.

Không sử dụng dữ liệu thẻ ngân hàng thật.

---

## 16. MOCK API

Sử dụng Next.js Route Handlers để tạo Mock API độc lập với UI.

Không cần khởi tạo NestJS server riêng trong POC frontend.

Các API tối thiểu:

GET /api/products

GET /api/products/:id

POST /api/products/batch

GET /api/pages/:id

PATCH /api/pages/:id

POST /api/pages/:id/publish

GET /api/public/pages/:slug

POST /api/checkout/quote

POST /api/orders

POST /api/payments/mock

GET /api/orders/:id/status

Tạo API layer riêng để sau này có thể thay thế Mock API bằng
NestJS API mà không cần viết lại toàn bộ UI.

Sử dụng type-safe request và response.

Validate request ở phía server bằng Zod.

Mock dữ liệu cần có khả năng mô phỏng:

- Network latency.
- Empty response.
- 400.
- 404.
- 409.
- 500.
- Timeout.

Có thể sử dụng local file storage hoặc SQLite cho dữ liệu
POC nếu cần đảm bảo persistence khi refresh hoặc restart.

Nếu sử dụng in-memory storage, ghi rõ giới hạn và không coi
nó là giải pháp production.

Không để mock API kết nối đến production service.

---

## 17. EDITOR, PREVIEW AND RUNTIME MODES

Phân biệt rõ ba mode:

type RenderMode = "editor" | "preview" | "published"

### Editor mode

- Drag and drop enabled.
- Component selection enabled.
- Property editing enabled.
- Button không thực thi điều hướng thật.
- Không tạo order.
- Không gọi payment.
- Không chặn thao tác chọn component trong editor.
- Cho phép hiển thị mock product data.

### Preview mode

- Không hiển thị editor UI.
- Cho phép tương tác như website thật.
- Có thể chọn biến thể.
- Có thể mở giỏ hàng.
- Có thể checkout bằng Mock API.
- Không tạo order thật.
- Không gọi external payment thật.
- Không dùng chung cart storage với website published.

### Published mode

- Render published page data.
- Không đưa Editor UI vào giao diện.
- Không hiển thị selection overlay.
- Không cho phép drag and drop.
- Cho phép thực hiện các business action.

Trong POC, published mode vẫn sử dụng Mock API.

---

## 18. PAGE DATA AND PERSISTENCE

Sử dụng Puck Data Schema làm page content trong POC.

Không xây dựng một schema chuyển đổi trung gian quá phức tạp
nếu chưa cần thiết.

Page model tham khảo:

interface LandingPage {
  id: string
  websiteId: string
  name: string
  slug: string

  draftData: Data
  publishedVersionId?: string

  schemaVersion: number
  revision: number

  seo: {
    title: string
    description: string
    thumbnail?: string
  }

  createdAt: string
  updatedAt: string
}

Yêu cầu:

- Save draft.
- Load draft.
- Preview draft.
- Publish.
- Restore previous version.
- Refresh editor không mất dữ liệu đã lưu.
- Published page không bị thay đổi khi draft đang chỉnh sửa.

### Autosave

- Debounce khoảng 800–1200ms.
- Không gửi request khi page data chưa thay đổi.
- Không gửi request theo mỗi pointer movement.
- Có trạng thái Saving.
- Có trạng thái Saved.
- Có trạng thái Save Failed.
- Có khả năng retry.
- Xử lý request cũ hoàn thành sau request mới.
- Không cho bản lưu cũ ghi đè bản mới.

Không JSON.stringify toàn bộ page data trên mỗi React render.

Trước khi Publish phải đảm bảo dữ liệu mới nhất đã được lưu
hoặc được gửi trong cùng thao tác publish một cách nhất quán.

---

## 19. NEXT.JS RENDERING STRATEGY

Sử dụng App Router.

Editor là client-side interactive application.

Public Landing Page ưu tiên Server Components khi phù hợp.

Nghiên cứu API Render và server-compatible configuration của
phiên bản Puck hiện tại.

Không import editor-only code vào public runtime khi không cần.

Tách riêng:

- Editor configuration.
- Shared component definitions.
- Runtime configuration.
- Client interactive components.
- Server data fetching.

Public page cần hỗ trợ:

- Server-rendered initial content.
- SEO metadata.
- Open Graph.
- Image optimization.
- Appropriate caching.
- Revalidation after publishing.
- Dynamic product fetching.
- Client-side cart interaction.

Ưu tiên render phía server đối với:

- Heading.
- Text.
- Banner.
- Static image.
- Description.
- Static sections.
- Product information phù hợp.

Sử dụng Client Components cho:

- Product variant selector.
- Interactive gallery.
- Quantity selector.
- Add to cart.
- Cart drawer.
- Checkout form.

Không chuyển toàn bộ Landing Page thành Client Component chỉ
vì một số component cần useState hoặc useEffect.

Nếu Puck configuration hoặc context có hạn chế với RSC,
phải ghi rõ giới hạn và lựa chọn giải pháp thực tế.

---

## 20. PERFORMANCE REQUIREMENTS

Performance là tiêu chí quan trọng của POC.

### Editor performance

- Không re-render toàn bộ editor khi một field nhỏ thay đổi
  nếu có thể tránh được.
- Không subscribe toàn bộ store nếu chỉ cần một field.
- Không tạo Puck config mới trên mỗi render.
- Không tạo object và function không cần thiết trong hot path.
- Không deep clone toàn bộ component tree khi chỉ thay đổi
  một phần nhỏ nếu có thể tránh.
- Không thực hiện API call khi kéo component không liên quan.
- Không thực hiện autosave trên mỗi pointer movement.
- Không gây infinite render loop.
- Không gây memory leak khi mount/unmount editor.

Không sử dụng React.memo, useMemo hoặc useCallback một cách
máy móc.

Chỉ sử dụng khi có lý do về reference stability hoặc có dữ
liệu profiling hỗ trợ.

### Runtime performance

- Không tải Editor UI trên public page.
- Không tải dependency dành riêng cho Drag & Drop nếu runtime
  không cần.
- Không duplicate product API requests.
- Không fetch một product riêng cho từng child component.
- Không có request waterfall không cần thiết.
- Lazy load thành phần nặng không cần cho lần hiển thị đầu.
- Tối ưu hình ảnh.
- Tránh layout shift.
- Tránh hydration mismatch.
- Không re-render toàn bộ product list khi cart thay đổi nếu
  component không phụ thuộc cart.

### Performance test scenarios

Tạo các trang benchmark có:

- 20 components.
- 50 components.
- 100 components.
- 200 components.

Kiểm tra:

- Editor initial loading.
- Drag start latency.
- Drag and drop responsiveness.
- Component selection.
- Text editing.
- Component duplication.
- Undo/Redo.
- Save draft.
- Public page initial loading.
- Add to cart interaction.
- Variant selection.
- Component render count.
- Network requests.
- JavaScript bundle size.
- Memory usage.

Sử dụng:

- React DevTools Profiler.
- Chrome Performance nếu môi trường hỗ trợ.
- Next.js Bundle Analyzer hoặc công cụ tương đương.
- Lighthouse.
- Playwright performance APIs nếu phù hợp.

Benchmark trên production build.

So sánh với một Landing Page viết bằng React/Next.js thông
thường có cùng nội dung và component.

Không báo cáo con số performance giả định như kết quả thực đo.

Nếu môi trường không hỗ trợ một loại benchmark, ghi rõ
chưa thực hiện.

---

## 21. SECURITY AND VALIDATION

Mặc dù là POC, cần đảm bảo các nguyên tắc cơ bản:

- Validate Page JSON trước khi lưu và publish.
- Giới hạn component type hợp lệ.
- Giới hạn action type hợp lệ.
- Validate URL.
- Validate product ID.
- Validate variant ID.
- Validate quantity.
- Validate API request.
- Không tin tưởng price từ client.
- Không tin tưởng discount từ client.
- Không lưu thông tin thanh toán nhạy cảm.
- Không cho phép arbitrary JavaScript.
- Không render HTML chưa được xử lý an toàn.
- Không expose server secrets cho client.
- Không cho preview tạo giao dịch production.

Đảm bảo các Mock API không bị nhầm với production API.

---

## 22. DEMO LANDING PAGE

Tạo sẵn một Landing Page demo bằng tiếng Việt cho một thương
hiệu thời trang giả định.

Landing Page cần đủ đẹp và thực tế để trình bày với stakeholder.

Sử dụng thiết kế:

- Modern.
- Clean.
- Minimal.
- Professional.
- Mobile-first.
- Typography rõ ràng.
- Khoảng trắng hợp lý.
- Hình ảnh sản phẩm đồng nhất.

Landing Page demo cần có:

1. Header.
2. Logo.
3. Navigation.
4. Cart icon với badge.
5. Hero Banner gồm hai cột.
6. Heading.
7. Description.
8. CTA Button.
9. Product Section.
10. Product Image Gallery.
11. Product Variant Selection.
12. Product Price.
13. Quantity Selector.
14. Add To Cart Button.
15. Buy Now Button.
16. Danh sách sản phẩm khác.
17. Testimonials.
18. FAQ.
19. Footer.
20. Cart Drawer.
21. Checkout Form.
22. Order Success.

Tất cả thành phần có thể chỉnh sửa trong phạm vi cho phép
cần được cấu hình qua Builder.

Không hardcode toàn bộ Landing Page thành một React Component
duy nhất.

Sử dụng nội dung tiếng Việt tự nhiên.

Sử dụng hình ảnh demo có thể truy cập ổn định.
Ưu tiên lưu asset hợp lệ vào thư mục public trong POC.

Demo phải hoạt động tốt trên Desktop và Mobile.

---

## 23. ACCEPTANCE CRITERIA

### AC01 - Create Landing Page

Người dùng có thể tạo một Landing Page mới và mở Editor.

### AC02 - Drag and Drop

Người dùng có thể kéo Heading, Text, Image, Button vào canvas.

### AC03 - Nested Component

Người dùng có thể kéo component vào Container hoặc Column.

### AC04 - Hero Banner Swap

Người dùng có thể thay đổi vị trí Text và Image trong Hero.

Giữ nguyên toàn bộ dữ liệu sau thao tác.

### AC05 - Cross-container

Người dùng có thể di chuyển component giữa hai Column hợp lệ.

### AC06 - Undo/Redo

Người dùng có thể hoàn tác và làm lại các thao tác chỉnh sửa.

### AC07 - Responsive

Người dùng có thể kiểm tra giao diện Desktop, Tablet và Mobile.

### AC08 - Product Binding

Chọn Product ID trong Editor thì component hiển thị đúng sản phẩm.

### AC09 - Variant Selection

Chọn biến thể mới thì giá, hình ảnh và trạng thái tồn kho được
cập nhật tương ứng.

### AC10 - Scoped Product State

Thay đổi variant hoặc quantity tại Product Section A không làm
thay đổi Product Section B.

### AC11 - Action Binding

Button có thể thực hiện action đã được cấu hình.

### AC12 - Add To Cart

Thêm đúng sản phẩm, biến thể và số lượng vào giỏ.

Cart Badge cập nhật tương ứng.

### AC13 - Cart Persistence

Refresh trang vẫn khôi phục được giỏ hàng hợp lệ.

### AC14 - Checkout

Người dùng nhập thông tin và tạo đơn hàng thử nghiệm thành công.

### AC15 - Error Handling

Hiển thị chính xác trạng thái hết hàng, sai thông tin, lỗi API
và thay đổi giá.

### AC16 - Draft

Lưu bản nháp, refresh Editor và khôi phục đúng nội dung.

### AC17 - Publish

Published page hiển thị đúng bản đã Publish gần nhất.

Thay đổi Draft không ảnh hưởng bản Published.

### AC18 - Editor Isolation

Thao tác trong Editor không tạo đơn hàng hoặc thanh toán thật.

### AC19 - Performance

Có báo cáo benchmark cho các trường hợp đã thực hiện.

### AC20 - Production Build

Không có TypeScript error.
Không có lint error chưa xử lý.
Không có hydration error đã biết trong luồng chính.
Production build thành công.
Các test bắt buộc pass.

---

## 24. IMPLEMENTATION PHASES

Triển khai theo từng phase.

Không triển khai tất cả tính năng trong một lần thay đổi lớn.

### PHASE 0 - Research and Architecture

- Kiểm tra repository.
- Kiểm tra dependency hiện tại.
- Đọc tài liệu chính thức.
- Xác định phiên bản tương thích.
- Nghiên cứu giới hạn Puck.
- Xác định khả năng nested drag and drop.
- Xác định khả năng swap.
- Xác định rendering strategy.
- Xác định data flow.
- Đề xuất folder structure.
- Ghi nhận technical risks.

Output:

- docs/architecture.md
- docs/poc-plan.md
- docs/technical-risks.md

### PHASE 1 - Editor Foundation

- Setup Next.js.
- Setup Puck Default UI.
- Setup Component Registry.
- Basic Components.
- Layout Components.
- Hero Banner.
- Nested Drag & Drop.
- Swap.
- Undo/Redo.
- Save/Load JSON.
- Basic public renderer.

Ưu tiên kiểm chứng swap và performance trong phase này.

### PHASE 2 - Product Data Binding

- Mock Product API.
- Product selector.
- Product Card.
- Product Section.
- Product Context.
- Product Gallery.
- Variant Selection.
- Price synchronization.
- Scoped product state.
- Batch product fetching.

### PHASE 3 - Commerce Actions

- Action Registry.
- Button action configuration.
- Cart Store.
- Cart Badge.
- Cart Drawer.
- Add To Cart.
- Buy Now.
- Cart persistence.

### PHASE 4 - Checkout

- React Hook Form.
- Zod.
- Coupon.
- Shipping fee.
- Quote API.
- Mock Order API.
- Mock Payment.
- Loading, error and success states.

### PHASE 5 - Responsive and Publishing

- Responsive configuration.
- Desktop/Tablet/Mobile preview.
- Draft persistence.
- Autosave.
- Page versioning.
- Preview.
- Publish.
- Runtime rendering.
- SEO.
- Cache invalidation.

### PHASE 6 - Testing and Optimization

- Unit tests.
- Integration tests.
- E2E tests.
- Performance benchmark.
- Bundle analysis.
- Re-render analysis.
- Technical debt review.
- Refactor based on measured issues.

Mỗi phase phải hoàn thành và kiểm thử được độc lập trước khi
chuyển sang phase tiếp theo.

---

## 25. CODE QUALITY RULES

- Enable TypeScript strict mode.
- Avoid any.
- Không dùng @ts-ignore để che lỗi.
- Không disable ESLint để bỏ qua lỗi mà không có lý do.
- Không duplicate business logic.
- Không viết component quá nhiều trách nhiệm.
- Không sử dụng useEffect cho dữ liệu có thể derive trực tiếp.
- Không sử dụng useState cho dữ liệu đã thuộc server state
  nếu không có lý do.
- Không lưu trùng state giữa Puck, Zustand và React Query.
- Không dùng global store cho mọi dữ liệu.
- Không thêm dependency không cần thiết.
- Không sửa source trực tiếp trong node_modules.
- Không sử dụng private API của thư viện.
- Không thêm abstraction chỉ phục vụ một tình huống giả định.
- Không refactor những phần không liên quan.
- Không tạo component hoặc hook dùng chung khi chưa có nhu cầu.
- Không tối ưu dựa trên phỏng đoán.
- Không tạo code dư thừa.
- Không để file demo hoặc console.log không cần thiết trong
  production runtime.

Tên biến và function phải rõ nghĩa.

Code sử dụng tiếng Anh.
Nội dung giao diện sử dụng tiếng Việt.
Tài liệu giải thích kiến trúc sử dụng tiếng Việt.

---

## 26. REQUIRED DOCUMENTATION

Sau khi hoàn thành, tạo các tài liệu:

### docs/architecture.md

- System architecture.
- Module responsibilities.
- Component architecture.
- Editor and runtime separation.
- Data flow.
- State ownership.
- Rendering strategy.

### docs/puck-evaluation.md

Đánh giá Puck theo các nhóm:

- Tính năng sử dụng được ngay.
- Tính năng cần custom.
- Tính năng chưa đáp ứng.
- Giới hạn public API.
- Khó khăn khi phát triển.
- Dependency risks.
- Khả năng thay thế Puck trong tương lai.

### docs/performance-report.md

- Test environment.
- Test scenarios.
- Actual benchmark results.
- Bundle size.
- Render count.
- Network request count.
- Bottlenecks.
- Optimization recommendations.

### docs/poc-result.md

Đánh giá từng Acceptance Criteria:

| ID | Feature | Status | Evidence | Limitation |
|----|---------|--------|----------|------------|

Status chỉ được sử dụng:

- PASS
- PARTIAL
- FAIL
- NOT TESTED

Phân biệt rõ tính năng đã hoạt động thực tế và tính năng
mới chỉ được thiết kế về mặt kiến trúc.

### README.md

- Installation.
- Development.
- Production build.
- Test commands.
- Demo routes.
- How to use Builder.
- How to add a component.
- How to configure a product.
- How to publish a page.
- Known limitations.

---

## 27. FINAL EVALUATION

Sau khi hoàn thành POC, trả lời đầy đủ các câu hỏi:

1. Puck có phù hợp để xây dựng Landing Page Builder bán hàng không?

2. Puck có đáp ứng được nested drag and drop không?

3. Puck có đáp ứng được swap component con không?

4. Những trường hợp nào cần custom logic?

5. Có thể liên kết React Component với Product API không?

6. Nhiều component có thể chia sẻ cùng Product Context không?

7. Có thể quản lý nhiều Product Section độc lập không?

8. Có thể tách Editor khỏi Public Runtime không?

9. Có thể render Landing Page bằng Next.js Server Components không?

10. Performance khi có 100–200 component như thế nào?

11. Có những vấn đề gì về re-render, bundle size và memory?

12. Có thể tích hợp API NestJS hiện tại trong tương lai không?

13. Có thể mở rộng thành Website E-commerce không?

14. Thành phần nào cần thiết kế lại nếu mở rộng?

15. Nên tiếp tục sử dụng Puck, xây dựng thêm adapter hay
    phát triển Editor Engine riêng?

Mọi kết luận phải dựa trên code, tài liệu chính thức hoặc kết
quả thử nghiệm thực tế.

Không kết luận một tính năng đã hoàn thành nếu chưa kiểm thử.

---

## 28. EXECUTION INSTRUCTIONS

Bắt đầu bằng Phase 0.

Trước khi viết code:

1. Đọc repository.
2. Đọc AGENTS.md và CLAUDE.md nếu tồn tại.
3. Kiểm tra tài liệu phiên bản thư viện hiện tại.
4. Xác định các technical risks.
5. Đưa ra kế hoạch triển khai ngắn gọn.

Sau đó triển khai Phase 1.

Trong lần thực hiện đầu tiên, chỉ hoàn thành Phase 0 và Phase 1
để đánh giá Builder Core trước.

Không dừng lại sau khi chỉ viết kế hoạch.

Phải thực sự:

- Khởi tạo project nếu chưa tồn tại.
- Cài đặt dependency.
- Viết code.
- Chạy ứng dụng.
- Chạy typecheck.
- Chạy lint.
- Chạy test.
- Chạy production build.
- Kiểm tra giao diện bằng browser nếu môi trường hỗ trợ.
- Sửa các lỗi phát hiện.
- Báo cáo kết quả.

Không chuyển sang Phase 2 trong lần thực hiện đầu tiên.

Sau khi hoàn thành Phase 1, báo cáo:

- Các tính năng đã triển khai.
- Các file đã tạo hoặc thay đổi.
- Những quyết định kiến trúc quan trọng.
- Kết quả kiểm thử Drag & Drop.
- Kết quả kiểm thử Swap.
- Những giới hạn của Puck phát hiện được.
- Những vấn đề performance đã quan sát.
- Hướng triển khai Phase 2.
