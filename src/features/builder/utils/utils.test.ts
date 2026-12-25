import { describe, expect, it } from "vitest";
import { px, resolveResponsive, responsiveVars } from "./style";
import { safeHref } from "./url";

describe("style", () => {
  it("giữ số 0, bỏ qua null và undefined", () => {
    expect([px(0), px(8), px(undefined), px(null)]).toEqual(["0px", "8px", undefined, undefined]);
  });
  it("breakpoint trống kế thừa từ breakpoint lớn hơn", () => {
    expect(resolveResponsive({ desktop: 40 })).toEqual({ desktop: 40, tablet: 40, mobile: 40 });
    expect(resolveResponsive({ desktop: 40, tablet: 30 }).mobile).toBe(30);
    expect(resolveResponsive({ desktop: 40, mobile: 0 }).mobile).toBe(0);
  });
  it("sinh CSS variables", () => {
    expect(responsiveVars("fs", { desktop: 40, mobile: 20 }, "px")).toEqual({
      "--fs": "40px", "--fs-md": "40px", "--fs-sm": "20px",
    });
    expect(responsiveVars("fs", undefined)).toEqual({});
  });
});

describe("safeHref", () => {
  it.each(["https://a.vn", "mailto:a@b.vn", "tel:123", "/gia", "#lien-he", "?a=1"])("cho phép %s", (url) =>
    expect(safeHref(url)).toBe(url));
  it.each(["javascript:alert(1)", " JaVaScript:alert(1)", "java\nscript:alert(1)", "data:text/html,x", "vbscript:x", "", undefined])(
    "chặn %j", (url) => expect(safeHref(url)).toBeUndefined());
});
