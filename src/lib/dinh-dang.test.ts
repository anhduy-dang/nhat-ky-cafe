import { describe, expect, it } from "vitest";
import {
  boDau,
  chuanHoaTen,
  docGia,
  docSo,
  docThoiGian,
  hienTyLe,
  homNay,
  khopTuKhoa,
  ngayCoThu,
  sauHomNay,
  thoiGianDoc,
  thoiGianNhap,
  tyLePha,
} from "./dinh-dang";

describe("tỷ lệ pha (BR-03)", () => {
  it("pour over 240 ÷ 15 = 1:16", () => {
    expect(hienTyLe(tyLePha(240, 15))).toBe("1:16");
  });
  it("espresso 36 ÷ 18 = 1:2", () => {
    expect(hienTyLe(tyLePha(36, 18))).toBe("1:2");
  });
  it("làm tròn 1 chữ số thập phân, dấu phẩy kiểu Việt Nam", () => {
    expect(tyLePha(250, 15)).toBe(16.7);
    expect(hienTyLe(tyLePha(250, 15))).toBe("1:16,7");
  });
  it("thiếu một trong hai số thì không hiện tỷ lệ", () => {
    expect(tyLePha(null, 15)).toBeNull();
    expect(tyLePha(240, null)).toBeNull();
    expect(tyLePha(240, 0)).toBeNull();
    expect(hienTyLe(tyLePha(undefined, 18))).toBeNull();
  });
});

describe("tìm không dấu (FR-07 AC1)", () => {
  it("bỏ dấu, cả chữ đ", () => {
    expect(boDau("Cà phê sữa đá")).toBe("ca phe sua da");
    expect(boDau("  ĐẬM   ĐÀ ")).toBe("dam da");
  });
  it("“ca phe sua” khớp “Cà phê sữa đá”", () => {
    expect(khopTuKhoa("ca phe sua", "Cà phê sữa đá")).toBe(true);
    expect(khopTuKhoa("CÀ PHÊ", "Cà phê sữa đá")).toBe(true);
  });
  it("mọi từ phải có mặt, ở tên món, quán hoặc nguyên liệu", () => {
    expect(khopTuKhoa("latte yen mach", "Latte", "Quán đầu ngõ", "Sữa yến mạch")).toBe(true);
    expect(khopTuKhoa("matcha", "Latte", "Quán đầu ngõ")).toBe(false);
  });
  it("từ khoá trống khớp mọi món", () => {
    expect(khopTuKhoa("  ", "Latte")).toBe(true);
  });
});

describe("trùng tên nguyên liệu (BR-06)", () => {
  it("không phân biệt hoa thường và khoảng trắng thừa", () => {
    expect(chuanHoaTen("Sữa tươi")).toBe(chuanHoaTen("  sữa   tươi "));
    expect(chuanHoaTen("SỮA TƯƠI")).toBe(chuanHoaTen("sữa tươi"));
  });
  it("vẫn phân biệt dấu", () => {
    expect(chuanHoaTen("Sữa")).not.toBe(chuanHoaTen("Sua"));
  });
  it("chữ tổ hợp và chữ dựng sẵn được coi là một", () => {
    expect(chuanHoaTen("Sữa".normalize("NFD"))).toBe(chuanHoaTen("Sữa".normalize("NFC")));
  });
});

describe("ngày (BR-08)", () => {
  it("hôm nay theo giờ Việt Nam", () => {
    // 18:00 UTC ngày 17 là 01:00 sáng ngày 18 ở Việt Nam.
    expect(homNay(new Date("2026-12-17T18:00:00Z"))).toBe("2026-12-18");
    expect(homNay(new Date("2026-12-17T16:59:00Z"))).toBe("2026-12-17");
  });
  it("ngày sau hôm nay là ngày tương lai", () => {
    const luc = new Date("2026-12-17T05:00:00Z");
    expect(sauHomNay("2026-12-18", luc)).toBe(true);
    expect(sauHomNay("2026-12-17", luc)).toBe(false);
    expect(sauHomNay("2025-01-01", luc)).toBe(false);
  });
  it("ghi thứ trong tuần", () => {
    expect(ngayCoThu("2026-12-17")).toBe("thứ năm 17/12/2026");
    expect(ngayCoThu("2026-12-14")).toBe("thứ hai 14/12/2026");
  });
});

describe("đọc số người dùng gõ", () => {
  it("nhận dấu phẩy thập phân", () => {
    expect(docSo("4,5")).toBe(4.5);
    expect(docSo("20")).toBe(20);
    expect(docSo("")).toBeNull();
    expect(Number.isNaN(docSo("abc"))).toBe(true);
  });
  it("giá có dấu chấm ngăn nghìn", () => {
    expect(docGia("55.000")).toBe(55000);
    expect(docGia("55.000đ")).toBe(55000);
    expect(docGia("")).toBeNull();
  });
  it("thời gian pha", () => {
    expect(docThoiGian("5:00")).toBe(300);
    expect(docThoiGian("4:30")).toBe(270);
    expect(docThoiGian("18:00:00")).toBe(64800);
    expect(docThoiGian("5")).toBe(300);
    expect(Number.isNaN(docThoiGian("5:75"))).toBe(true);
    expect(thoiGianNhap(270)).toBe("4:30");
    expect(thoiGianNhap(3900)).toBe("1:05:00");
    expect(thoiGianDoc(300)).toBe("5 phút");
    expect(thoiGianDoc(270)).toBe("4 phút 30 giây");
    expect(thoiGianDoc(64800)).toBe("18 giờ");
  });
});
