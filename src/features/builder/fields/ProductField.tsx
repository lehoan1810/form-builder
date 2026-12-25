"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Button } from "@/components/Button";
import { ImageWithFallback } from "@/components/ImageWithFallback";
import { formatVnd, isSoldOut, type Product } from "@/features/commerce/products/product";
import { productQuery, productSearchQuery } from "@/features/commerce/products/queries";

const SEARCH_DELAY_MS = 300;

/** Tài liệu chỉ lưu mã sản phẩm; tên, giá, tồn kho luôn đọc từ API. */
export function ProductField({
  label,
  value,
  onChange,
  readOnly,
}: {
  label: string;
  value: string | null | undefined;
  /** `product` có sẵn khi vừa chọn từ kết quả tìm kiếm. */
  onChange: (value: string, product?: Product) => void;
  readOnly?: boolean;
}) {
  const [changing, setChanging] = useState(false);
  const queryClient = useQueryClient();

  if (value && !changing)
    return (
      <div className="grid gap-2">
        <SelectedProduct id={value} />
        <div className="flex gap-2">
          <Button variant="outline" disabled={readOnly} onClick={() => setChanging(true)}>
            Đổi sản phẩm
          </Button>
          <Button variant="ghost" disabled={readOnly} onClick={() => onChange("")}>
            Bỏ liên kết
          </Button>
        </div>
      </div>
    );

  return (
    <div className="grid gap-2">
      <ProductSearch
        label={label}
        disabled={readOnly}
        onSelect={(product) => {
          // Đã có dữ liệu từ kết quả tìm kiếm, canvas không cần gọi API lần nữa.
          queryClient.setQueryData(productQuery(product.id).queryKey, product);
          setChanging(false);
          onChange(product.id, product);
        }}
      />
      {value && (
        <Button variant="ghost" onClick={() => setChanging(false)}>
          Hủy
        </Button>
      )}
    </div>
  );
}

function SelectedProduct({ id }: { id: string }) {
  const { data, isPending, isError, refetch } = useQuery(productQuery(id));
  if (isPending) return <p className="text-sm text-slate-500">Đang tải sản phẩm…</p>;
  if (isError) return <LoadError onRetry={() => void refetch()} />;
  if (!data) return <p className="text-sm text-red-700">Sản phẩm “{id}” không còn tồn tại.</p>;
  return (
    <div className="rounded-lg border border-slate-200 p-2" data-testid="selected-product">
      <ProductRow product={data} />
    </div>
  );
}

function ProductSearch({
  label,
  disabled,
  onSelect,
}: {
  label: string;
  disabled?: boolean;
  onSelect: (product: Product) => void;
}) {
  const [text, setText] = useState("");
  const [query, setQuery] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => setQuery(text.trim()), SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [text]);
  const { data, isPending, isError, refetch } = useQuery(productSearchQuery(query));

  return (
    <>
      <input
        type="search"
        aria-label={`Tìm ${label.toLowerCase()}`}
        placeholder="Tìm theo tên…"
        disabled={disabled}
        className="h-8 w-full rounded-lg border border-slate-200 px-2.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      {isPending && <p role="status" className="text-sm text-slate-500">Đang tải sản phẩm…</p>}
      {isError && <LoadError onRetry={() => void refetch()} />}
      {!isError && data?.length === 0 && (
        <p role="status" className="text-sm text-slate-500">Không tìm thấy sản phẩm.</p>
      )}
      {!isError && data && data.length > 0 && (
        <ul aria-label="Kết quả sản phẩm" className="max-h-80 list-none overflow-y-auto rounded-lg border border-slate-200 p-1">
          {data.map((product) => (
            <li key={product.id}>
              <button
                type="button"
                disabled={disabled}
                className="w-full rounded-md p-1.5 text-left outline-none hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-indigo-500"
                onClick={() => onSelect(product)}
              >
                <ProductRow product={product} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function ProductRow({ product }: { product: Product }) {
  const state =
    product.status === "inactive" ? "Ngừng bán" : isSoldOut(product) ? "Hết hàng" : null;
  return (
    <span className="flex items-center gap-2 text-sm">
      <span className="size-10 shrink-0 overflow-hidden rounded bg-slate-100">
        {product.images[0] && (
          <ImageWithFallback src={product.images[0]} alt="" className="block size-full object-cover" />
        )}
      </span>
      <span className="min-w-0">
        <span className="line-clamp-2 font-medium text-slate-900">{product.name}</span>
        <span className="text-slate-500">
          {formatVnd(product.price)}
          {state && <span className="text-red-700"> · {state}</span>}
        </span>
      </span>
    </span>
  );
}

function LoadError({ onRetry }: { onRetry: () => void }) {
  return (
    <div role="alert" className="flex items-center gap-2 text-sm text-red-700">
      Không tải được sản phẩm.
      <Button variant="outline" onClick={onRetry}>
        Thử lại
      </Button>
    </div>
  );
}
