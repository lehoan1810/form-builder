import { afterEach, expect, it, vi } from "vitest";
import { catalog } from "./catalog";
import { loadProduct } from "./client";

afterEach(() => vi.unstubAllGlobals());

it("gộp các mã hỏi cùng lúc thành một request, bỏ trùng, mã lạ trả null", async () => {
  const fetchMock = vi.fn(async (_url: string, init: RequestInit) => {
    const { ids } = JSON.parse(String(init.body));
    return Response.json({ products: catalog.filter((p) => ids.includes(p.id)) });
  });
  vi.stubGlobal("fetch", fetchMock);
  const [a, b, again, missing] = await Promise.all(["mu-luoi-trai", "tat-co-cao", "mu-luoi-trai", "khong-co"].map(loadProduct));
  expect([a?.id, b?.id, again?.id, missing]).toEqual(["mu-luoi-trai", "tat-co-cao", "mu-luoi-trai", null]);
  expect(fetchMock).toHaveBeenCalledTimes(1);
  expect(JSON.parse(String(fetchMock.mock.calls[0][1].body)).ids).toEqual(["mu-luoi-trai", "tat-co-cao", "khong-co"]);
});

it("lỗi báo cho mọi nơi đang chờ và lần sau gọi lại được", async () => {
  vi.stubGlobal("fetch", async () => Response.json({ error: "Máy chủ gặp lỗi." }, { status: 500 }));
  const results = await Promise.allSettled([loadProduct("a"), loadProduct("b")]);
  expect(results.map((r) => r.status)).toEqual(["rejected", "rejected"]);
  vi.stubGlobal("fetch", async () => Response.json({ products: [] }));
  expect(await loadProduct("a")).toBeNull();
  vi.stubGlobal("fetch", async () => Response.json({ products: [{ id: "a" }] }));
  await expect(loadProduct("a")).rejects.toThrow();
});
