# Kiến trúc

Trạng thái: Editor, Runtime, liên kết sản phẩm, hành động của nút và giỏ hàng đã chạy (Phase 1–3). Báo giá, đơn hàng là thiết kế, chưa có mã.

## Ba phần

| Phần | Trách nhiệm | Vị trí |
|---|---|---|
| Builder Editor | Kéo thả, thuộc tính, đổi chỗ, lịch sử, lưu, xuất bản | `src/features/builder/{editor,fields}`, `engine/puck/editor-config.tsx`, `blocks/**/*.puck.tsx` |
| Landing Page Runtime | Render tài liệu từ server | `src/features/builder/{renderer,blocks}`, `engine/puck/render-config.tsx` |
| Commerce | Sản phẩm, giỏ hàng (đã có); báo giá, đơn hàng (Phase 4) | `src/features/commerce`, không import Puck hay builder |

Repo giữ cấu trúc `features/builder` đã có thay vì chuyển sang cây thư mục tham khảo trong spec: ranh giới giống nhau, di chuyển tệp không thêm giá trị.

## Component

- `Tên.tsx`: component React thuần, không biết Puck ngoài kiểu slot. `Tên.puck.tsx`: field, nhãn, giá trị mặc định, chỉ editor nạp.
- `render-config` chạy được trong Server Component. `editor-config` thêm field và error boundary. E2E kiểm tra JS trang public không chứa mã dropzone của editor.
- Type props suy ra từ zod trong `schemas/blocks.ts`. Luật lồng nhau nằm một chỗ ở `schemas/nesting.ts`, dùng chung cho slot của Puck, bộ kiểm tra JSON và lệnh đổi chỗ.
- Hero mặc định là cây thật: `Hero > Container > Row > Column A [Heading, Text, Button], Column B [Image]`.
- `Row` chỉ nhận `Column`, `Column` không nhận trực tiếp `Column`. Nhờ vậy thả cột lên cột luôn là đổi thứ tự. `Grid` và `Stack` giữ lại cho bố cục tự do.

## Reorder, Move, Swap

| Thao tác | Cách làm | Cơ chế |
|---|---|---|
| Reorder, Move | Kéo thả | Puck, hành vi **chèn** |
| Swap | Chọn A, bấm "Đổi chỗ với…", chọn B | `utils/swap.ts` + `dispatch({ type: "setData", recordHistory: true })` |

`swapNodes` tráo đúng hai node, giữ ID, props, cây con; từ chối cha với con và vị trí trái luật lồng nhau. Một lần đổi chỗ là một bước hoàn tác.

## Sở hữu trạng thái

| Dữ liệu | Nơi giữ |
|---|---|
| Tài liệu, lựa chọn, lịch sử, viewport | Puck store |
| Trạng thái lưu, revision | `editor/session.ts`, ngoài React |
| Bản nháp, bản xuất bản | `PageRepository` (tệp JSON) |
| Sản phẩm | Trang public: server nạp theo lô. Editor: React Query |
| Biến thể, số lượng | Store Zustand riêng cho từng Khu vực sản phẩm (`ProductScope`) |
| Giỏ hàng | Zustand persist trong localStorage, khóa `cart:<website>:<preview hoặc published>` |

## Luồng dữ liệu

```text
Editor --onChange--> autosave (debounce, một request mỗi lúc) --PUT /draft--> parseDocument --> draft.json
Xuất bản: flush autosave --POST /publish--> sao chép draft.json -> published.json
Trang public: đọc published.json --> parseStoredPage (nâng cấp v1) --> <Render> trên server
```

`schemaVersion` hiện là 2. Tệp v1 (Hero dùng `HeroContent`) được nâng cấp khi đọc bởi `schemas/migrate-v1.ts`, và ghi thành v2 ở lần lưu kế tiếp.

## Liên kết sản phẩm

Tài liệu chỉ lưu `productId`. Hai đường nạp dữ liệu gặp nhau ở cùng một hàm render, qua `puck.metadata`:

```text
Trang public: collectProductIds(trang) -> getProducts(ids) một lần -> metadata.products -> render
Editor:       withProduct(block) -> useQuery(["product", id]) -> loadProduct gộp trong 10 ms
              -> một POST /api/products/batch -> metadata.lookup -> render
```

- Editor không đưa cả danh sách sản phẩm vào `metadata` của `<Puck>`: giá trị đó đổi là mọi block render lại. Mỗi block tự theo dõi sản phẩm của nó.
- Chọn sản phẩm trong bảng thuộc tính ghi luôn kết quả tìm kiếm vào cache, canvas không gọi API lần nữa.
- `product-service.ts` là nơi duy nhất server đọc sản phẩm, `client.ts` là nơi duy nhất trình duyệt gọi API. Thay API thật tại hai tệp này.
- `product.ts` chỉ chứa logic và type; zod nằm ở `product-schema.ts`. Component cho khách không được import tệp schema, nếu không JS trang public tăng hơn 100 KB. E2E canh điều này.

### State theo từng khu vực

`ProductSection` là Server Component, bọc slot bằng `ProductScope` (Client). Mỗi `ProductScope` tạo một store riêng, nên hai khu vực cùng một sản phẩm vẫn độc lập.

| Phương án | Kết luận |
|---|---|
| Local state và props | Không dùng được: các phần tử con nằm trong slot, có thể lồng qua Row, Column, không truyền props được |
| React Context chứa state | Mọi phần tử con render lại khi một giá trị đổi, trừ khi chia thành nhiều context |
| **Store Zustand riêng, Context chỉ truyền store** | Đã chọn. Context không đổi giá trị; mỗi phần tử đăng ký đúng phần nó cần |

State chỉ gồm `variant` và `quantity`. Màu, cỡ, giá, ảnh, tồn kho suy ra từ `variant`, nên không thể lệch nhau. Luôn có một biến thể được chọn sẵn, ưu tiên còn hàng.

Các phần tử con (tên, giá, mô tả) phải là Client Component vì React Context không dùng được trong Server Component. HTML ban đầu vẫn có đủ tên và giá. `ProductCard` không cần state nên render hoàn toàn từ server.

Trong editor, nội dung tương tác được đặt `inert`: bấm vào là chọn block, không đổi biến thể.

## Hành động của nút

`ButtonAction` là discriminated union suy ra từ zod: `NONE`, `OPEN_URL`, `SCROLL_TO_SECTION`, `OPEN_CART`, `ADD_TO_CART`, `BUY_NOW`. Trang chỉ lưu dữ liệu mô tả hành động, loại lạ bị từ chối khi lưu.

- Liên kết và cuộn là thẻ `<a href>` render từ server, không cần JS. Đích cuộn là `id` của Hero, Khu vực, Khu vực sản phẩm.
- Ba hành động về giỏ nằm trong bảng `handlers` của `CommerceButton.tsx`. Thêm loại mới mà thiếu handler là lỗi biên dịch.
- Nút lấy sản phẩm theo thứ tự: sản phẩm gắn riêng cho nút, rồi tới biến thể và số lượng khách chọn trong Khu vực sản phẩm chứa nó. Không có cả hai thì nút bị khóa.
- Thêm vào giỏ chạy đồng bộ ở trình duyệt nên không có trạng thái đang tải. Hết hàng thì khóa nút, vượt tồn kho thì giảm về mức tối đa và báo cho khách.
- Trong editor mọi nút là thẻ tĩnh và không có `CartProvider`, nên không chạm được tới giỏ.

Button trước Phase 3 lưu `url`. `schemas/upgrade-buttons.ts` chuyển thành `action` khi đọc, nhận diện theo hình dạng nên `schemaVersion` vẫn là 2.

## Giỏ hàng

- Chỉ lưu `productId`, `variantId`, `quantity`. Giá, tên, ảnh, tồn kho đọc lại từ API khi mở giỏ. Tạm tính chỉ để hiển thị; server tính tổng chính thức ở Phase 4.
- Dữ liệu trong localStorage được lọc khi khôi phục. Khôi phục sau hydrate, nên HTML từ server luôn là giỏ trống và không lệch.
- Hai tab cùng giỏ đồng bộ qua sự kiện `storage`. Bản xem trước và bản xuất bản dùng hai khóa khác nhau.
- `CartDrawer` và React Query tải khi khách mở giỏ lần đầu. Ngăn giỏ là `<dialog>` gốc, trình duyệt lo focus và phím Esc.

## Render

Trang public là Server Component; phần client gồm ảnh (fallback khi lỗi) và các phần tử trong Khu vực sản phẩm. Route `force-dynamic`, chưa có cache; cache theo tag và làm mới sau khi xuất bản thuộc Phase 5.
