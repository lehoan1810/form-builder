# Kế hoạch POC

Phạm vi từng phase theo mục 24 của [spec](landing-page-builder-spec.md). Bảng này chỉ ghi trạng thái và phần đã có sẵn.

| Phase | Trạng thái | Ghi chú |
|---|---|---|
| 0 Nghiên cứu, kiến trúc | Xong | [architecture](architecture.md), [technical-risks](technical-risks.md) |
| 1 Editor Foundation | Xong | [poc-result](poc-result.md) |
| 2 Product Data Binding | Xong | [architecture](architecture.md#liên-kết-sản-phẩm), [poc-result](poc-result.md) |
| 3 Commerce Actions | Xong | [architecture](architecture.md#hành-động-của-nút), [poc-result](poc-result.md) |
| 4 Checkout | Chưa làm | |
| 5 Responsive, Publishing | Có một phần | Đã có: autosave, nháp, xuất bản, xem trước, chống ghi đè, cỡ chữ/số cột theo breakpoint. Còn: tạo trang và slug, thứ tự và ẩn hiện theo breakpoint, đệm theo breakpoint, khôi phục phiên bản, Open Graph, cache, debounce 800–1200 ms (hiện 1500 ms) |
| 6 Testing, Optimization | Có một phần | Đã có unit, E2E, benchmark editor. Còn: Lighthouse, phân tích bundle, đếm render, so với trang Next.js viết tay |

## Thứ tự đề xuất cho Phase 4

1. Quote API: server nhận mã và số lượng, tự tính giá, tồn kho, mã giảm giá, phí giao hàng.
2. Form thanh toán (React Hook Form, Zod). Không lưu dữ liệu cá nhân vào localStorage.
3. Order API giả lập có khóa chống gửi trùng; báo rõ khi giá hoặc tồn kho đã đổi.
4. Thêm `OPEN_CHECKOUT`, `SUBMIT_CHECKOUT` vào `buttonAction` và nút thanh toán trong giỏ. Chuyển `BUY_NOW` từ mở giỏ sang mở thanh toán.
