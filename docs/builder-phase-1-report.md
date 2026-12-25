# Báo cáo khả thi kỹ thuật: Website Builder Phase 1

> Báo cáo của lần đánh giá Puck đầu tiên. Cấu trúc Hero (`HeroContent`) và kết luận về hoán đổi đã thay đổi, xem [poc-result.md](poc-result.md).

Ngày đo: 25/12/2026. Kết luận: **GO** cho Phase 2 với Puck Core, kèm các điều kiện ở mục 7.

## 1. Môi trường

| Thành phần | Phiên bản |
|---|---|
| Node.js | 22.18.0 |
| Next.js | 16.5.3 |
| React / React DOM | 19.3.1 |
| TypeScript | 5.9.3 (strict) |
| Puck Core | 0.24.3 |
| Tailwind CSS | 4.3.3 |
| pnpm | 12.30.1 |
| Máy đo | Intel i5-12400F, 32 GB RAM, Windows 11, Chromium headless 161 |

shadcn/ui có trong yêu cầu ban đầu nhưng đã được bỏ theo chỉ đạo trong quá trình thực hiện. Control của editor dùng HTML gốc và Tailwind.

## 2. Kiến trúc

```text
src/app/(builder)/editor/[pageId]   route editor, chỉ nhóm này nạp CSS của Puck
src/app/(public)/preview/[pageId]   render từ server, ?mode=draft|published
src/app/api/pages/[pageId]          lưu nháp, xuất bản
src/features/builder/
  schemas/       zod cho props, luật lồng nhau, kiểm tra tài liệu
  blocks/        component hiển thị (*.tsx) và cấu hình editor (*.puck.tsx)
  engine/puck/   render-config (server-safe), editor-config, từ điển tiếng Việt
  editor/        toolbar, tìm thành phần, phím tắt
  fields/        ColorField, AlignField
  persistence/   PageRepository và bản cài đặt bằng tệp
  renderer/      <Render> cho trang public
```

- **Tích hợp editor.** Dùng composition API (`<Puck>` + `<Puck.Layout>`). Header là của ứng dụng; canvas, sidebar, viewport, zoom là của Puck. Không fork, không dùng thư viện kéo thả thứ hai, không dùng class nội bộ của Puck trong mã ứng dụng.
- **Hai config.** `render-config` chỉ có hàm render và khai báo slot, chạy được trong Server Component. `editor-config` bổ sung field, nhãn, giá trị mặc định và error boundary cho từng block. Có kiểm thử xác nhận JS trang public không chứa mã editor.
- **`inline: true` cho mọi block.** Bỏ thẻ `<div>` bọc ngoài của Puck, nên DOM trong canvas trùng với DOM đã xuất bản.
- **Hero.** Một slot `items` dùng chung, `allow: [HeroContent, Image]`. `HeroContent` nhận Heading, Text, Button, Stack, Grid và không nhận Image trực tiếp, nên thả Image lên nhóm nội dung là đổi chỗ. Stack và Grid bên trong vẫn nhận Image như ở mọi nơi khác. Thứ tự hiển thị chính là thứ tự trong tài liệu, không dùng CSS `order` hay `row-reverse`. Node con được khai báo trong `defaultProps` không kèm ID; Puck tự sinh ID khi chèn và khi nhân bản.
- **Sở hữu trạng thái.** Puck giữ tài liệu, lựa chọn, lịch sử và viewport. Trạng thái lưu nằm trong một store nhỏ ngoài React, nên việc lưu không làm render lại editor.
- **Lưu trữ.** Tệp JSON, ghi tệp tạm rồi rename, khóa theo trang trong tiến trình. Mỗi lần lưu kèm revision; bản dựa trên revision cũ bị từ chối (409).
- **Render public.** `force-dynamic`, không có cache nên không cần làm mới sau khi xuất bản. `cacheComponents` (mặc định của create-next-app) được tắt để toàn bộ HTML nằm trong response đầu tiên. Khi có lưu lượng thật nên bật lại cache theo tag cho bản published.

## 3. Đánh giá năng lực Puck

| Năng lực | Phân loại | Ghi chú |
|---|---|---|
| Kéo thả lồng nhau | Hỗ trợ sẵn | Đã kiểm tra 5 và 10 cấp |
| Sắp xếp node con của Hero | Hỗ trợ qua cấu hình | Một slot + `allow` |
| Hoán đổi trực tiếp hai node | Không hỗ trợ | Puck **chèn**: kéo C lên trước A trong A,B,C cho C,A,B, không phải C,B,A. Với slot hai phần tử, kết quả giống hoán đổi |
| Chuyển giữa các container | Hỗ trợ sẵn | Giữ nguyên ID, hoàn tác đúng vị trí cũ |
| Nhân bản cây con, ID duy nhất | Hỗ trợ sẵn | |
| Hoàn tác, làm lại | Hỗ trợ một phần | Thao tác cách nhau dưới 250 ms bị gộp thành một bước |
| Xem trước responsive, zoom | Hỗ trợ qua cấu hình | Không zoom vượt mức tự động |
| Custom field | Hỗ trợ sẵn | |
| Tùy biến giao diện | Hỗ trợ qua cấu hình | Tài liệu Puck ghi rõ API `overrides` còn thử nghiệm |
| Render từ server | Hỗ trợ sẵn | `@puckeditor/core/rsc` |
| Bản địa hóa | Hỗ trợ sẵn | Prop `dictionary` |
| Hiệu năng tới 1.000 node | Hỗ trợ sẵn | Xem mục 4 |
| Hoàn tác văn bản trong ô nhập | Hỗ trợ bằng mã tự viết | Puck bắt Ctrl+Z ở cấp document |
| Thao tác cảm ứng, Firefox, Safari | Chưa kiểm chứng | |

## 4. Hiệu năng

Bản production, chạy tuần tự một worker. Đơn vị ms, dạng P50 / P95.

| Node | Tải editor (3 lần) | Chọn block | Gõ chữ | Đổi màu | Undo/Redo | Kéo thả | Heap JS trước → sau |
|---|---|---|---|---|---|---|---|
| 100 | 704, 451, 455 | 10 / 15 | 11 / 17 | 10 / 12 | 11 / 14 | 60 FPS | 16 → 20 MB |
| 300 | 673, 599, 591 | 13 / 17 | 13 / 16 | 12 / 17 | 16 / 20 | 60 FPS | 30 → 32 MB |
| 500 | 914, 884, 851 | 20 / 29 | 19 / 28 | 17 / 23 | 26 / 31 | 60 FPS | 44 → 46 MB |
| 1.000 | 1759, 1847, 1806 | 42 / **58** | 37 / 46 | 35 / 39 | 48 / 52 | 60 FPS | 80 → 80 MB |

Mục tiêu P95: chọn và sửa dưới 50 ms, undo/redo dưới 100 ms, ổn định ở 300–500 node. Đạt toàn bộ tới 500 node. Ở 1.000 node, chọn block vượt nhẹ mục tiêu (58 ms; lần đo trước đó là 47 ms).

Cách đo và giới hạn:

- Độ trễ tính từ sự kiện nhập tới frame đầu tiên có kết quả trên DOM. Độ phân giải khoảng 16 ms và chưa gồm bước paint cuối.
- Cỡ mẫu: 24 lần chọn, 30 phím, 20 lần đổi màu, 20 lần undo/redo. Kéo thả đo 3 giây, P95 frame 17 ms, có kiểm tra đang ở trạng thái kéo.
- FPS bị giới hạn ở 60 bởi trình duyệt headless. Kéo thả chỉ đo trong phạm vi một khu vực, chưa đo khi cuộn trang dài.
- Bộ nhớ chỉ đo sau khoảng 100 thao tác. Lịch sử của Puck không giới hạn độ dài, phiên làm việc nhiều giờ chưa được đo.
- Trang mẫu dùng chung một ảnh SVG cục bộ. Trang thật nhiều ảnh lớn sẽ chậm hơn. Chưa đo trên máy cấu hình thấp.

## 5. Kết quả kiểm thử

44 unit test, 37 E2E và 4 bài đo đều đạt trên bản production. Kéo thả dùng sự kiện chuột thật của Playwright. Năm kịch bản chính cũng đạt trên dev server, không có lỗi console, hydration hay cảnh báo React key.

| ID | Kết quả | ID | Kết quả |
|---|---|---|---|
| POC-01 Mở editor | PASS | POC-15 Làm lại | PASS |
| POC-02 Kéo Heading vào canvas | PASS | POC-16 Lưu và tải lại | PASS |
| POC-03 Sửa nội dung | PASS | POC-17 Xem trên điện thoại | PASS |
| POC-04 Đổi màu | PASS | POC-18 Xem trên máy tính bảng | PASS |
| POC-05 Chèn Hero | PASS | POC-19 Kéo khi thu nhỏ | PASS |
| POC-06 Chọn Image trong Hero | PASS | POC-20 Trang đã xuất bản | PASS |
| **POC-07 Kéo Image sang trái** | **PASS** | POC-21 Sửa sau khi xuất bản | PASS |
| POC-08 Kéo Image về phải | PASS | POC-22 Xuất, nhập JSON | PASS |
| POC-09 Button lên trên Text | PASS | POC-23 JSON không hợp lệ | PASS |
| POC-10 Thêm Button | PASS | POC-24 Thả vào khung rỗng | PASS |
| POC-11 Chuyển container | PASS | POC-25 Lồng sâu | PASS |
| POC-12 Nhân bản Hero | PASS | POC-26 Thứ tự trong JSON | PASS |
| POC-13 Sửa bản sao | PASS | POC-27 500 node | PASS |
| POC-14 Hoàn tác | PASS | POC-28 Ba phần tử | PASS (chèn, không hoán đổi) |

- **Kịch bản J:** đổi chỗ Hero đạt ở cả 9 tổ hợp Máy tính, Máy tính bảng, Điện thoại × zoom 100%, 75%, 50%. Zoom 100% ở khung 1440px được đo với cửa sổ rộng 2200px.
- **Điểm thả:** thả Image vào mép trái, giữa, mép trên hoặc mép dưới của nhóm nội dung đều đổi chỗ, không lần nào lồng Image vào trong.
- **Hai nút trên một hàng:** thêm Ngăn xếp hướng Ngang vào nhóm nội dung Hero, kéo nút có sẵn và nút mới vào. Đổi chỗ Hero sau đó vẫn đạt.
- **POC-25:** từng chập chờn vì bản xem trước khi kéo đẩy mục tiêu đi 43px còn test thả ở tọa độ cũ. Test giờ rê theo mục tiêu và chỉ thả khi bản xem trước đã nằm đúng slot: đạt 16/16 lần lặp riêng và 3/3 lần chạy cả bộ. Người dùng cũng nên chờ bản xem trước trước khi thả vào cây lồng sâu không có đệm.
- **Ảnh chụp:** [trước](screenshots/hero-truoc.png), [đang kéo](screenshots/hero-dang-keo.png), [sau](screenshots/hero-sau.png), [điện thoại](screenshots/public-mobile.png).

NOT RUN: Firefox, Safari, cảm ứng, trình đọc màn hình, error boundary của từng block (đã cài đặt, chưa có test gây lỗi thật), hộp thoại cảnh báo khi đóng tab còn thay đổi chưa lưu.

## 6. Giới hạn

**Của Puck**

- **Vùng đệm 6px ở mép slot.** Thả sát mép sẽ rơi vào slot cha. Slot ôm sát nội dung và thấp hơn khoảng 20px gần như không nhận thả. `HeroContent` đã được giãn hết chiều cao hàng để giảm lỗi này. Các container lồng nhau không có padding vẫn khó thả chính xác; kéo trong Outline là lựa chọn khác nhưng chưa được kiểm thử tự động.
- **Không chặn được loại block ở cấp trang.** Slot có `allow`/`disallow`, còn vùng gốc thì không có tùy chọn tương đương được tài liệu hóa. Vì vậy `HeroContent` vẫn thả được ra ngoài Hero và hiển thị như một ngăn xếp dọc.
- **Lịch sử** gộp thao tác dưới 250 ms và không giới hạn độ dài.
- **Action bar** được phóng ngược theo zoom, có thể tạo thanh cuộn ngang trong canvas ở zoom thấp. Trang thật không bị ảnh hưởng.
- **Font.** Mặc định Puck tải font Inter từ CDN của họ. Dự án dùng `no-external.css` để không gửi request ra ngoài; đổi lại CSS của editor cũng được sao chép vào iframe.
- Puck còn ở phiên bản 0.x, có thể thay đổi API giữa các bản minor. Phiên bản đang được ghim cứng.

**Của POC**

- Lưu bằng tệp, một tiến trình, API không xác thực. Chỉ dùng cục bộ.
- Khi hai cửa sổ cùng sửa một trang, bản đến sau bị từ chối và người dùng phải tải lại; chưa có hợp nhất.
- Hoàn tác bằng phím trong ô nhập lùi từng ký tự.

**Dependency**

- create-next-app cài ESLint 10, nhưng ba plugin trong `eslint-config-next` mới khai báo hỗ trợ tới ESLint 9. Dự án dùng ESLint 9.39.5 để không có xung đột peer dependency; npm đánh dấu bản này là deprecated.
- Dùng TypeScript 5.9 theo create-next-app, chưa thử TypeScript 7.

## 7. Khuyến nghị: GO

Yêu cầu rủi ro nhất, kéo Image đổi chỗ với nhóm nội dung, hoạt động bằng API có tài liệu mà không cần fork, không cần engine thứ hai. ID, nội dung và lịch sử được giữ nguyên. Hiệu năng còn dư ở 500 node.

Nên làm trước hoặc trong đầu Phase 2:

1. **Kiểm tra Firefox, Safari và cảm ứng.** Đây là khoảng trống lớn nhất của bằng chứng hiện có.
2. **Thay kho lưu trữ tệp** bằng backend thật có xác thực và phân quyền. `PageRepository` là điểm thay thế.
3. **Giữ quy trình nâng cấp Puck có kiểm soát:** ghim phiên bản, chạy bộ E2E kéo thả trước khi nâng.
4. **Quy ước cho template mới:** slot phải có chiều cao hoặc padding đủ lớn để thả, và khai báo `allow` cho các slot có cấu trúc cố định.

Nếu sản phẩm bắt buộc phải hoán đổi hai node bất kỳ bằng một lần thả trong slot từ ba phần tử trở lên, Puck không có sẵn hành vi này. Cách giảm thiểu nhỏ nhất là thêm lệnh "Đổi chỗ với…" trên action bar, cập nhật tài liệu qua `dispatch`.
