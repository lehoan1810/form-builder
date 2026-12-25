# Kết quả POC

Cập nhật 25/12/2026, sau Phase 3. Kiểm thử trên bản production, Chromium, chuột thật của Playwright.

Trạng thái: PASS, PARTIAL, FAIL, NOT TESTED. "Chưa triển khai" nghĩa là chưa có mã, không phải đã thử và lỗi.

| ID | Feature | Status | Evidence | Limitation |
|----|---------|--------|----------|------------|
| AC01 | Tạo Landing Page | PARTIAL | Mở `/editor/<mã trang>` tạo trang mới ở lần lưu đầu | Chưa có nút tạo trang và danh sách trang |
| AC02 | Kéo Heading, Text, Image, Button | PASS | `editor.spec.ts`, `hero.spec.ts` | |
| AC03 | Component lồng nhau | PASS | Kéo vào Container, Row, Column, Section; lồng 5 và 10 cấp | Slot thấp hơn khoảng 20px khó thả |
| AC04 | Đổi vị trí Text và Image trong Hero | PASS | Kéo cột (9 tổ hợp khung nhìn × zoom) và lệnh "Đổi chỗ với…"; so sánh ID, props trước và sau | Kéo thả chỉ là chèn. Hoán đổi thật dùng lệnh, chưa kéo để hoán đổi được |
| AC05 | Di chuyển giữa hai Column | PASS | Image sang Column A, Button sang Column B | |
| AC06 | Undo/Redo | PASS | Kéo thả, đổi chỗ, chuyển container, nhập JSON | Thao tác cách nhau dưới 250 ms bị gộp; hoàn tác trong khoảng đó lùi nhầm bước trước |
| AC07 | Desktop, Tablet, Mobile | PASS | 1440, 768, 390px trong editor; trang public ở 390px không cuộn ngang | Chưa đổi được thứ tự riêng cho mobile (Phase 5) |
| AC08 | Product Binding | PASS | `product.spec.ts`: tìm, chọn, đổi, bỏ liên kết, hoàn tác; tài liệu lưu xuống chỉ có mã sản phẩm | Dữ liệu từ Mock API |
| AC09 | Variant Selection | PASS | Đổi màu, cỡ: giá, ảnh, tồn kho đổi theo trên trang public | Trong editor không đổi được biến thể, dùng Xem trước |
| AC10 | Scoped Product State | PASS | Hai khu vực cùng một sản phẩm: đổi biến thể, số lượng ở A, B giữ nguyên (unit và E2E) | |
| AC11 | Action Binding | PASS | `cart.spec.ts`: cấu hình trong editor, hoàn tác, chạy trên trang public cho 5 loại (trừ `NONE`); nút cũ dùng `url` giữ nguyên liên kết | `OPEN_CHECKOUT`, `SUBMIT_CHECKOUT` thuộc Phase 4 |
| AC12 | Add To Cart | PASS | Đúng sản phẩm, biến thể, số lượng; badge cập nhật; cộng dồn cùng biến thể, không vượt tồn kho | Tồn kho theo lúc tải trang |
| AC13 | Cart Persistence | PASS | Tải lại trang giữ giỏ; dữ liệu localStorage hỏng bị bỏ; hai tab đồng bộ; xem trước tách khỏi bản xuất bản | Mã website cố định là `demo` |
| AC14 | Checkout | NOT TESTED | Chưa triển khai, Phase 4 | |
| AC15 | Error Handling | PARTIAL | Hết hàng, ngừng bán, không tồn tại, vượt tồn kho, lỗi API kèm thử lại, trong editor và trong giỏ | Lỗi biểu mẫu và thay đổi giá thuộc Phase 4 |
| AC16 | Draft | PASS | Lưu, tải lại, khớp nội dung; từ chối bản lưu cũ | Lưu bằng tệp cục bộ |
| AC17 | Publish | PASS | Sửa nháp không đổi bản đã xuất bản | Chưa khôi phục được phiên bản cũ |
| AC18 | Editor Isolation | PARTIAL | Bấm nút trong canvas không tạo giỏ, không mở giỏ, không gửi request | Đơn hàng, thanh toán chưa có (Phase 4) |
| AC19 | Performance | PARTIAL | Các bảng dưới | Chưa có Lighthouse, so với trang viết tay (Phase 6) |
| AC20 | Production Build | PASS | Build, typecheck, lint sạch; 72 unit test, 50 E2E, 8 bài đo đạt; E2E bắt lỗi console và hydration | |

## Phase 3: hành động và giỏ hàng

Đã triển khai: cấu hình hành động cho nút, giỏ hàng, biểu tượng giỏ có số lượng, ngăn giỏ hàng, Thêm vào giỏ hàng, Mua ngay. Ảnh chụp: [giỏ hàng](screenshots/cart-drawer.png).

- "Mua ngay" thêm sản phẩm rồi mở giỏ, vì chưa có trang thanh toán.
- Khi thêm vào giỏ, chỉ biểu tượng giỏ render lại; không phần nào trong hai khu vực sản phẩm render lại (React Profiler).
- Đổi biến thể hoặc số lượng: thêm nút Thêm vào giỏ hàng render lại, ngoài các phần ở bảng Phase 2.
- JS trang public lúc tải: 470 KB chưa nén (Phase 2: 463 KB). Mã ngăn giỏ hàng tải khi mở giỏ lần đầu.

## Phase 2: liên kết dữ liệu sản phẩm

Đã triển khai: Mock Product API (11 sản phẩm), ô chọn sản phẩm, Khu vực sản phẩm, Thẻ sản phẩm, thư viện ảnh, tên, giá, mô tả, chọn phiên bản, số lượng. Ảnh chụp: [editor](screenshots/product-editor.png), [trang public](screenshots/product-public.png).

### Render lại

Đo bằng React Profiler trong `product-blocks.test.tsx`, hai khu vực cùng một sản phẩm, thao tác ở khu vực A:

| Thao tác ở A | Phần render lại | Không render lại |
|---|---|---|
| Tăng số lượng | Số lượng | Tên, mô tả, giá, ảnh, chọn phiên bản; toàn bộ B |
| Đổi màu, giá không đổi | Ảnh, chọn phiên bản, số lượng | Tên, mô tả, giá; toàn bộ B |
| Đổi cỡ, giá đổi | Ảnh, chọn phiên bản, số lượng, giá | Tên, mô tả; toàn bộ B |

### Request và bundle

| Chỉ số | Kết quả |
|---|---|
| Mở editor có 20 khu vực và 80 thẻ sản phẩm | 1 request `POST /api/products/batch` |
| Chọn sản phẩm từ ô tìm kiếm | 0 request thêm cho canvas |
| Trang public | 0 request sản phẩm từ trình duyệt, server nạp một lượt |
| JS trang public, chưa nén | 463 KB (Phase 1: 455 KB) |

Trong lúc làm, zod từng lọt vào JS trang public và đẩy lên 571 KB. Đã tách schema, thêm kiểm tra trong E2E.

### Trang 200 node: 20 khu vực, 80 thẻ sản phẩm

Đo lại sau Phase 3: tải editor 746, 645, 630 ms. Đổi biến thể và số lượng trên trang public có kết quả trên DOM trong 1–2 ms (P95), tính tới frame kế tiếp, chưa gồm thời gian vẽ.

## Phase 1: Editor Foundation

- Hero là cây thật `Container > Row > Column A/B`, thay cho slot riêng `HeroContent`. Trang cũ (schema v1) tự nâng cấp khi đọc, giữ ID và nội dung.
- Thêm Row, Column, Divider, Spacer và lệnh "Đổi chỗ với…".
- Sửa lỗi có sẵn: editor cao hơn cửa sổ 56px, nên kéo block nằm sát đáy thư viện làm cả trang cuộn và thả trượt.
- Khác với trước: kéo riêng Image lên cột nội dung giờ đưa Image **vào** cột đó, theo mục 9.2 của spec. Muốn đổi hai cột thì kéo cột bằng drag handle hoặc dùng "Đổi chỗ với…".

## Hiệu năng editor

Đo lại sau Phase 3, tương đương Phase 1 và 2. Đơn vị ms, P50 / P95. Cách đo và máy đo như [báo cáo Phase 1](builder-phase-1-report.md).

| Node | Tải editor (3 lần) | Chọn block | Gõ chữ | Đổi màu | Undo/Redo | Kéo thả | Heap JS |
|---|---|---|---|---|---|---|---|
| 20 | 657, 422, 401 | 10 / 13 | 9 / 16 | 10 / 12 | 10 / 12 | 60 FPS | 10 → 14 MB |
| 50 | 484, 443, 479 | 10 / 16 | 10 / 18 | 10 / 12 | 10 / 13 | 60 FPS | 12 → 17 MB |
| 100 | 661, 481, 452 | 11 / 14 | 12 / 17 | 10 / 13 | 11 / 14 | 60 FPS | 16 → 21 MB |
| 200 | 658, 566, 545 | 14 / 16 | 15 / 18 | 14 / 17 | 16 / 21 | 60 FPS | 24 → 28 MB |
| 300 | 871, 616, 599 | 12 / 16 | 13 / 16 | 12 / 14 | 17 / 18 | 60 FPS | 30 → 33 MB |
| 500 | 1143, 897, 891 | 19 / 31 | 19 / 26 | 18 / 24 | 24 / 28 | 60 FPS | 45 → 46 MB |
| 1.000 | 1790, 1897, 1708 | 42 / 64 | 40 / 47 | 37 / 46 | 47 / 59 | 60 FPS | 81 → 80 MB |

Đối chứng của Phase 1: ở 1.000 node số đo dao động theo tải của máy (có người dùng máy lúc đo), nên bản cũ và bản mới được đo lại gần nhau, tuần tự:

| Bản | Số lượt | Tải editor | Chọn, P95 | Gõ chữ, P95 | Đổi màu, P95 | Undo/Redo, P95 |
|---|---|---|---|---|---|---|
| Trước thay đổi | 2 | 1934–2364 | 51–74 | 45–47 | 45–47 | 55 |
| Sau thay đổi | 4 | 1946–2279 | 55–65 | 49–62 | 48–57 | 56–75 |

Thời gian tải ngang nhau. Gõ chữ, đổi màu và undo có thể chậm hơn vài ms, cỡ mẫu chưa đủ để kết luận. Hai lượt trước đó của bản mới, lúc máy bận, cho 2735–3600 ms khi tải và P95 chọn block 83–109 ms.

JS trang public gồm cả React và Next.js; chưa so với trang viết tay.
