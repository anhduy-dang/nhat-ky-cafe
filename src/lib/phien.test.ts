import { describe, expect, it } from "vitest";
import { THOI_HAN_PHIEN_GIAY, dungMatKhau, phienHopLe, taoPhien } from "./phien";

describe("dungMatKhau", () => {
  it("đúng khi trùng khớp tuyệt đối", () => {
    expect(dungMatKhau("Ly cafe sáng 2026", "Ly cafe sáng 2026")).toBe(true);
  });
  it("phân biệt hoa thường và dấu", () => {
    expect(dungMatKhau("ly cafe sang 2026", "Ly cafe sáng 2026")).toBe(false);
  });
  it("sai khi để trống", () => {
    expect(dungMatKhau("", "abc")).toBe(false);
    expect(dungMatKhau("abc", "")).toBe(false);
  });
});

describe("phiên đăng nhập", () => {
  const mk = "mat-khau-thu-nghiem";
  const luc = Date.UTC(2026, 11, 17);

  it("phiên vừa tạo là hợp lệ", () => {
    expect(phienHopLe(taoPhien(mk, luc), mk, luc)).toBe(true);
  });

  it("hết hạn sau 30 ngày", () => {
    const p = taoPhien(mk, luc);
    expect(phienHopLe(p, mk, luc + (THOI_HAN_PHIEN_GIAY - 60) * 1000)).toBe(true);
    expect(phienHopLe(p, mk, luc + THOI_HAN_PHIEN_GIAY * 1000)).toBe(false);
  });

  it("đổi mật khẩu thì phiên cũ hết hiệu lực", () => {
    expect(phienHopLe(taoPhien(mk, luc), "mat-khau-moi", luc)).toBe(false);
  });

  it("từ chối phiên bị sửa hoặc giả", () => {
    const p = taoPhien(mk, luc);
    const [hetHan, ky] = p.split(".");
    expect(phienHopLe(`${Number(hetHan) + 999999}.${ky}`, mk, luc)).toBe(false);
    const doiMotKyTu = ky.slice(0, 5) + (ky[5] === "x" ? "y" : "x") + ky.slice(6);
    expect(phienHopLe(`${hetHan}.${doiMotKyTu}`, mk, luc)).toBe(false);
    expect(phienHopLe("", mk, luc)).toBe(false);
    expect(phienHopLe(undefined, mk, luc)).toBe(false);
    expect(phienHopLe("abc", mk, luc)).toBe(false);
    expect(phienHopLe(`${hetHan}.${"A".repeat(43)}`, mk, luc)).toBe(false);
  });
});
