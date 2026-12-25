import type { Product, ProductVariant } from "./product";

const image = (name: string) => `/images/products/${name}.svg`;

type Color = { name: string; image?: string };
type Seed = Omit<Product, "variants" | "status"> & {
  sku: string;
  colors?: Color[];
  sizes?: string[];
  /** Giá riêng theo kích thước, mặc định là giá sản phẩm. */
  sizePrice?: Record<string, number>;
  /** Tồn kho lần lượt theo từng biến thể. */
  stock: number[];
  status?: Product["status"];
};

function product({ sku, colors, sizes, sizePrice, stock, status = "active", ...rest }: Seed): Product {
  const variants: ProductVariant[] = [];
  for (const color of colors ?? [null])
    for (const size of sizes ?? [null]) {
      const index = variants.length;
      variants.push({
        id: `${rest.id}-${index + 1}`,
        productId: rest.id,
        sku: `${sku}-${index + 1}`,
        attributes: { ...(color && { "Màu sắc": color.name }), ...(size && { "Kích thước": size }) },
        price: (size && sizePrice?.[size]) || rest.price,
        stock: stock[index] ?? 0,
        ...(color?.image && { image: color.image }),
      });
    }
  return { ...rest, status, variants };
}

/** Dữ liệu giả lập, không kết nối hệ thống thật. */
export const catalog: Product[] = [
  product({
    id: "ao-thun-co-tron", sku: "AT01", name: "Áo thun cotton cổ tròn",
    description: "Vải cotton 100% dày vừa, mềm và thoáng. Phom suông dễ mặc, giặt máy không bai cổ.",
    images: [image("ao-thun-den"), image("ao-thun-trang"), image("ao-thun-xanh")],
    price: 199000, compareAtPrice: 249000,
    colors: [
      { name: "Đen", image: image("ao-thun-den") },
      { name: "Trắng", image: image("ao-thun-trang") },
      { name: "Xanh", image: image("ao-thun-xanh") },
    ],
    sizes: ["S", "M", "L", "XL"], sizePrice: { XL: 219000 },
    stock: [12, 20, 8, 5, 10, 0, 7, 3, 0, 0, 0, 0],
  }),
  product({
    id: "ao-so-mi-oxford", sku: "SM01", name: "Áo sơ mi Oxford dài tay",
    description: "Chất Oxford đứng dáng, ít nhăn, hợp cả đi làm lẫn đi chơi.",
    images: [image("ao-so-mi-trang"), image("ao-so-mi-xanh")], price: 389000,
    colors: [{ name: "Trắng", image: image("ao-so-mi-trang") }, { name: "Xanh", image: image("ao-so-mi-xanh") }],
    sizes: ["M", "L"], stock: [6, 9, 4, 2],
  }),
  product({
    id: "quan-kaki-ong-dung", sku: "QK01", name: "Quần kaki ống đứng",
    description: "Kaki co giãn nhẹ, cạp vừa, ống đứng gọn chân.",
    images: [image("quan-be")], price: 450000, sizes: ["29", "30", "31", "32"], stock: [5, 8, 0, 6],
  }),
  product({
    id: "quan-tay-den", sku: "QT01", name: "Quần tây đen công sở",
    description: "Vải tuyết mưa mịn, giữ nếp tốt.",
    images: [image("quan-den")], price: 520000, compareAtPrice: 650000, sizes: ["29", "30", "31"], stock: [3, 4, 5],
  }),
  product({
    id: "vay-lua-midi", sku: "VL01", name: "Váy lụa midi",
    description: "Lụa mềm rủ, có lớp lót, dài qua gối.",
    images: [image("vay-hong"), image("vay-den")], price: 690000,
    colors: [{ name: "Hồng", image: image("vay-hong") }, { name: "Đen", image: image("vay-den") }],
    stock: [4, 0],
  }),
  product({
    id: "tui-da-cam-tay", sku: "TD01", name: "Túi da cầm tay",
    description: "Da bò thật, khâu tay, ngăn chính vừa máy tính 13 inch.",
    images: [image("tui-nau")], price: 1290000, stock: [7],
  }),
  product({
    id: "mu-luoi-trai", sku: "ML01", name: "Mũ lưỡi trai trơn",
    description: "Vải kaki, khóa đồng chỉnh cỡ phía sau.",
    images: [image("mu-den"), image("mu-be")], price: 150000,
    colors: [{ name: "Đen", image: image("mu-den") }, { name: "Be", image: image("mu-be") }],
    stock: [30, 25],
  }),
  product({
    id: "ao-thun-phien-ban-gioi-han", sku: "AT99", name: "Áo thun phiên bản giới hạn",
    description: "Đợt phát hành đầu tiên đã bán hết.",
    images: [image("ao-thun-xanh")], price: 299000, sizes: ["M", "L"], stock: [0, 0],
  }),
  product({
    id: "tat-co-cao", sku: "TC01", name: "Tất cổ cao dệt gân",
    description: "Sợi cotton pha, ôm chân, một cỡ.",
    images: [], price: 49000, stock: [100],
  }),
  product({
    id: "ao-so-mi-linen-ten-dai", sku: "SM02",
    name: "Áo sơ mi linen tay ngắn cổ trụ phom rộng dành cho mùa hè, vải dệt từ sợi lanh tự nhiên nhuộm thủ công số lượng nhỏ",
    description: "Linen tự nhiên thoáng mát, càng giặt càng mềm.",
    images: [image("ao-so-mi-xanh")], price: 420000, sizes: ["M", "L", "XL"], stock: [5, 5, 5],
  }),
  product({
    id: "vay-suong-cu", sku: "VS00", name: "Váy suông mẫu cũ",
    description: "Mẫu đã ngừng kinh doanh.",
    images: [image("vay-den")], price: 350000, stock: [2], status: "inactive",
  }),
];
