# Rủi ro kỹ thuật

| # | Rủi ro | Mức | Bằng chứng | Xử lý |
|---|---|---|---|---|
| 1 | Kéo thả của Puck là chèn, không hoán đổi | Trung bình | E2E POC-28: kéo C lên A trong A,B,C cho C,A,B | Lệnh "Đổi chỗ với…". Kéo để hoán đổi chưa có |
| 2 | Muốn kéo cả cột phải chọn cột rồi dùng drag handle, vì nội dung che gần hết bề mặt cột | Trung bình | E2E POC-07 | Drag handle, lệnh Đổi chỗ, hoặc Outline (kéo trong Outline chưa kiểm thử) |
| 3 | Không chặn được loại block ở cấp trang | Thấp | Puck không có `allow` cho vùng gốc | `Column` thả ngoài `Row` vẫn hiển thị như cột dọc |
| 4 | Hoàn tác trong vòng 250 ms sau một thao tác sẽ lùi nhầm bước trước | Thấp | E2E gặp khi bấm Hoàn tác ngay sau Đổi chỗ | Giới hạn của Puck, ghi nhận |
| 5 | Vùng đệm 6px ở mép slot, slot thấp khó thả | Trung bình | E2E POC-25; thả Button vào Ngăn xếp rỗng ngay bên dưới trượt khoảng 1/24 lượt nếu thả mà không chờ bản xem trước, bản trước cũng vậy | Column giãn hết chiều cao hàng; chờ bản xem trước nằm đúng chỗ rồi mới thả |
| 6 | Puck 0.x đổi API giữa bản minor, `overrides` còn thử nghiệm | Trung bình | Changelog 0.24.x | Ghim phiên bản, chạy E2E trước khi nâng |
| 7 | Store theo từng Product Section phải đi qua ranh giới Server/Client Component | Đã xử lý | E2E AC09/10: HTML đầu có tên và giá, hai khu vực độc lập, không lỗi hydration | `ProductScope` bọc slot render từ server |
| 8 | Dữ liệu sản phẩm trong canvas editor và trên trang public đi hai đường khác nhau | Đã xử lý | E2E sản phẩm chạy cả hai | Cùng hàm render, cùng `ProductLookup` |
| 9 | Lưu tệp, một tiến trình, API không xác thực | Cao nếu đưa lên mạng | Thiết kế POC | Chỉ dùng cục bộ, thay `PageRepository` khi có backend |
| 10 | Firefox, Safari, cảm ứng chưa kiểm thử | Trung bình | Chưa chạy | Phase 6 |
| 11 | Phần tử sản phẩm thả ngoài Khu vực sản phẩm | Thấp | Slot của Puck chỉ xét cha trực tiếp, không xét tổ tiên | Editor hiện ô nhắc, trang public không hiện gì |
| 12 | API sản phẩm lỗi khi render trang public làm cả trang lỗi | Trung bình khi dùng API thật | Mock chạy trong tiến trình nên chưa xảy ra | Khi nối API thật: thêm timeout và cho phần tĩnh vẫn hiển thị |
| 13 | Giá trên trang đang mở có thể cũ | Trung bình | Trang public chỉ nạp sản phẩm lúc render | Server tính lại giá khi báo giá (Phase 4) |
| 14 | Mã website của giỏ hàng đang cố định là `demo` | Trung bình khi có nhiều website | `PageRenderer.tsx` | Lấy từ dữ liệu trang khi có nhiều website, nếu không các website cùng tên miền dùng chung giỏ |
| 15 | Bản mã trước Phase 3 không đọc được `action` của nút | Thấp | Thiết kế | Khi lùi phiên bản mã, nút hiển thị nhưng mất liên kết; giữ bản sao `.data` trước khi nâng cấp |
