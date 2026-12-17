import { describe, expect, it } from "vitest";
import type { MonTomTat } from "./kho";
import { BO_LOC_TRONG, chuoiBoLoc, docBoLoc, locMon } from "./loc-mon";

const m = (them: Partial<MonTomTat>): MonTomTat => ({
  id: them.ten ?? "x",
  ten: "",
  loai: "tu_pha",
  ngay: "2026-12-10",
  diem: null,
  cach_pha: "phin",
  ten_quan: null,
  anh_bia: null,
  ten_nguyen_lieu: [],
  ...them,
});

const DS = [
  m({ ten: "Cà phê sữa đá", diem: 4.5, ngay: "2026-12-17", ten_nguyen_lieu: ["Robusta Buôn Ma Thuột", "Sữa đặc"] }),
  m({ ten: "Pour over Cầu Đất", diem: 4, cach_pha: "pour_over", ngay: "2026-12-16", ten_nguyen_lieu: ["Arabica Cầu Đất"] }),
  m({ ten: "Latte yến mạch", loai: "uong_ngoai", cach_pha: null, ten_quan: "Quán đầu ngõ", diem: 3.5, ngay: "2026-12-14" }),
  m({ ten: "Espresso", diem: 3, cach_pha: "espresso", ngay: "2026-11-30" }),
];

const ten = (ds: MonTomTat[]) => ds.map((x) => x.ten);

describe("tìm và lọc món", () => {
  it("AC1: tìm không dấu theo tên món", () => {
    expect(ten(locMon(DS, { ...BO_LOC_TRONG, q: "ca phe sua" }))).toEqual(["Cà phê sữa đá"]);
  });
  it("tìm theo tên quán và tên nguyên liệu", () => {
    expect(ten(locMon(DS, { ...BO_LOC_TRONG, q: "dau ngo" }))).toEqual(["Latte yến mạch"]);
    expect(ten(locMon(DS, { ...BO_LOC_TRONG, q: "cau dat" }))).toEqual(["Pour over Cầu Đất"]);
    expect(ten(locMon(DS, { ...BO_LOC_TRONG, q: "sua dac" }))).toEqual(["Cà phê sữa đá"]);
  });
  it("AC2: lọc Tự pha và điểm từ 4 chỉ còn món thoả cả hai", () => {
    expect(ten(locMon(DS, { ...BO_LOC_TRONG, loai: "tu_pha", diem: 4 }))).toEqual(["Cà phê sữa đá", "Pour over Cầu Đất"]);
  });
  it("lọc theo cách pha và khoảng ngày", () => {
    expect(ten(locMon(DS, { ...BO_LOC_TRONG, cach: "espresso" }))).toEqual(["Espresso"]);
    expect(ten(locMon(DS, { ...BO_LOC_TRONG, tu: "2026-12-01", den: "2026-12-16" }))).toEqual([
      "Pour over Cầu Đất",
      "Latte yến mạch",
    ]);
  });
  it("AC3: không có món khớp thì trả về danh sách rỗng", () => {
    expect(locMon(DS, { ...BO_LOC_TRONG, q: "matcha" })).toEqual([]);
  });
  it("đọc bộ lọc từ địa chỉ trang, bỏ giá trị lạ", () => {
    const b = docBoLoc(new URLSearchParams("q=latte&loai=uong_ngoai&diem=4&cach=xyz&tu=2026-13-01"));
    expect(b).toEqual({ ...BO_LOC_TRONG, q: "latte", loai: "uong_ngoai", diem: 4 });
    expect(chuoiBoLoc(b)).toBe("?q=latte&loai=uong_ngoai&diem=4");
    expect(chuoiBoLoc(BO_LOC_TRONG)).toBe("");
  });
});
