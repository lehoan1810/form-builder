# Trình tạo website (POC)

Next.js App Router + Puck Core + Tailwind CSS v4. Tài liệu: [spec](docs/landing-page-builder-spec.md), [kiến trúc](docs/architecture.md), [kế hoạch](docs/poc-plan.md), [rủi ro](docs/technical-risks.md), [kết quả](docs/poc-result.md).

## Chạy

Cần Node.js >= 22.12 và pnpm 12 (`npx pnpm@12.30.1 <lệnh>` nếu máy chưa có pnpm).

```bash
pnpm install
pnpm dev
```

- Editor: http://localhost:3000/editor/demo
- Bản nháp: http://localhost:3000/preview/demo?mode=draft
- Bản xuất bản: http://localhost:3000/preview/demo?mode=published

`demo` có thể thay bằng mã trang bất kỳ gồm chữ thường, số và dấu gạch ngang.

## Kiểm tra

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm build
pnpm exec playwright install chromium   # lần đầu
pnpm test:e2e                           # chạy trên bản build, gồm cả đo hiệu năng
pnpm seed:bench                         # nạp trang 100/300/500/1000 node vào server đang chạy
```

## Liên kết sản phẩm

1. Kéo "Khu vực sản phẩm" vào trang. Khu vực có sẵn ảnh, tên, giá, mô tả, chọn phiên bản, số lượng, nút Thêm vào giỏ hàng và Mua ngay; các phần này kéo thả, xóa, thêm được như mọi thành phần.
2. Chọn khu vực, mở tab Nội dung, tìm và chọn sản phẩm.
3. "Thẻ sản phẩm" dùng cho danh sách: đặt nhiều thẻ trong một Lưới, mỗi thẻ chọn một sản phẩm.

Trong editor, bấm vào nút màu hay số lượng là chọn thành phần. Muốn thử tương tác, dùng "Xem trước".

Sản phẩm mẫu nằm ở `src/features/commerce/products/catalog.ts`. Mock API: `GET /api/products?q=`, `GET /api/products/:id`, `POST /api/products/batch`; thêm `?mock=slow|timeout|400|404|409|500` để giả lập tình huống.

## Hành động của nút và giỏ hàng

Chọn nút, mở tab Nội dung, mục "Khi bấm": mở liên kết, cuộn tới khu vực, mở giỏ hàng, thêm vào giỏ hàng, mua ngay. Nút nằm ngoài Khu vực sản phẩm cần chọn sản phẩm riêng.

Kéo "Biểu tượng giỏ hàng" vào trang để có số lượng và lối mở giỏ. Giỏ của bản xem trước tách khỏi giỏ của bản đã xuất bản. Chưa có thanh toán nên "Mua ngay" mở giỏ hàng.

## Đổi chỗ hai thành phần

Kéo thả là chèn: thành phần được thả vào vị trí mới, các thành phần khác dồn lại. Để hoán đổi đúng hai vị trí: chọn thành phần thứ nhất, bấm "Đổi chỗ với…" trên thanh công cụ, chọn thành phần thứ hai.

Để kéo cả một cột: chọn thành phần bên trong, bấm "Chọn thành phần cha", rồi kéo bằng biểu tượng sáu chấm.

## Thêm một block

1. Khai báo props trong `schemas/blocks.ts`, luật lồng nhau trong `schemas/nesting.ts` (nếu có slot) và thêm vào `BlockProps` trong `types/blocks.ts`.
2. Tạo `blocks/<nhóm>/<Tên>/<Tên>.tsx` (hiển thị) và `<Tên>.puck.tsx` (field, giá trị mặc định).
3. Đăng ký trong `engine/puck/render-config.tsx` và `engine/puck/editor-config.tsx`.

Dữ liệu trang nằm ở `.data/pages` (đổi bằng `BUILDER_DATA_DIR`), chỉ dành cho phát triển cục bộ. API lưu trang chưa có xác thực, không đưa lên môi trường công khai.
