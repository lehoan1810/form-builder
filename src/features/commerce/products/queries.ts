import { keepPreviousData, queryOptions } from "@tanstack/react-query";
import { loadProduct, searchProducts } from "./client";

const common = { staleTime: 60_000, retry: 1 };

export const productQuery = (id: string) =>
  queryOptions({ ...common, queryKey: ["product", id], queryFn: () => loadProduct(id), enabled: id !== "" });

export const productSearchQuery = (query: string) =>
  queryOptions({
    ...common,
    queryKey: ["products", query],
    queryFn: ({ signal }) => searchProducts(query, signal),
    placeholderData: keepPreviousData,
  });
