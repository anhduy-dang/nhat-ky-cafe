import { describe, expect, it } from "vitest";
import { BIEN_BAT_BUOC, bienConThieu } from "./env";

describe("bienConThieu", () => {
  it("liệt kê mọi biến khi chưa có gì", () => {
    expect(bienConThieu({})).toEqual([...BIEN_BAT_BUOC]);
  });

  it("coi biến để trống hoặc chỉ có khoảng trắng là thiếu", () => {
    const env = Object.fromEntries(BIEN_BAT_BUOC.map((k) => [k, "x"]));
    env.SHEET_ID = "   ";
    env.AUTH_SECRET = "";
    expect(bienConThieu(env)).toEqual(["AUTH_SECRET", "SHEET_ID"]);
  });

  it("không thiếu gì khi đủ biến", () => {
    expect(bienConThieu(Object.fromEntries(BIEN_BAT_BUOC.map((k) => [k, "x"])))).toEqual([]);
  });
});
