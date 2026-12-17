import { describe, expect, it } from "vitest";
import { ketQuaDangNhap, laChuWebsite } from "./chu-website";

describe("laChuWebsite", () => {
  const chu = "chu.website@gmail.com";

  it("cho vào khi email trùng và đã xác minh", () => {
    expect(laChuWebsite("chu.website@gmail.com", true, chu)).toBe(true);
  });

  it("không phân biệt hoa thường và khoảng trắng hai đầu", () => {
    expect(laChuWebsite("  Chu.Website@Gmail.COM ", true, chu)).toBe(true);
    expect(laChuWebsite("chu.website@gmail.com", true, "  CHU.WEBSITE@gmail.com  ")).toBe(true);
  });

  it("chặn email khác", () => {
    expect(laChuWebsite("khach@example.com", true, chu)).toBe(false);
    expect(laChuWebsite("chu.website@gmail.com.vn", true, chu)).toBe(false);
  });

  it("chặn khi Google chưa xác minh email", () => {
    expect(laChuWebsite(chu, false, chu)).toBe(false);
    expect(laChuWebsite(chu, undefined, chu)).toBe(false);
    expect(laChuWebsite(chu, "true", chu)).toBe(false);
  });

  it("chặn khi thiếu email hoặc chưa cấu hình OWNER_EMAIL", () => {
    expect(laChuWebsite("", true, chu)).toBe(false);
    expect(laChuWebsite(null, true, chu)).toBe(false);
    expect(laChuWebsite(chu, true, "")).toBe(false);
    expect(laChuWebsite(chu, true, undefined)).toBe(false);
    expect(laChuWebsite("", true, "")).toBe(false);
  });
});

describe("ketQuaDangNhap", () => {
  const chu = "chu.website@gmail.com";

  it("tạo phiên cho chủ website", () => {
    expect(ketQuaDangNhap({ email: chu, email_verified: true }, chu)).toBe(true);
  });

  it("chuyển tài khoản khác sang màn hình từ chối, kèm email", () => {
    expect(ketQuaDangNhap({ email: "khach@example.com", email_verified: true }, chu)).toBe(
      "/tu-choi?email=khach%40example.com",
    );
  });

  it("từ chối email chưa xác minh dù trùng OWNER_EMAIL", () => {
    expect(ketQuaDangNhap({ email: chu, email_verified: false }, chu)).toBe(
      "/tu-choi?email=chu.website%40gmail.com",
    );
  });

  it("từ chối khi không có thông tin tài khoản", () => {
    expect(ketQuaDangNhap(undefined, chu)).toBe("/tu-choi?email=");
  });
});
