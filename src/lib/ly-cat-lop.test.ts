import { describe, expect, it } from "vitest";
import { tinhLop } from "./ly-cat-lop";

describe("ly cắt lớp", () => {
  it("ba lớp sữa, cafe, đá từ dưới lên, cao theo khối lượng", () => {
    const lop = tinhLop(
      [
        { ten: "Robusta", nhom: "hat_cafe", so_luong: 20, don_vi: "g" },
        { ten: "Sữa đặc", nhom: "sua", so_luong: 25, don_vi: "g" },
        { ten: "Đá viên", nhom: "khac", so_luong: 120, don_vi: "g" },
      ],
      80,
    );
    expect(lop.map((l) => [l.loai, l.nhan, l.luong])).toEqual([
      ["sua", "sữa đặc", "25 g"],
      ["cafe", "cafe", "80 g"],
      ["da", "đá", "120 g"],
    ]);
    expect(lop.reduce((s, l) => s + l.ty, 0)).toBeCloseTo(1);
    expect(lop[2].ty).toBeGreaterThan(lop[1].ty);
    // Lớp mỏng vẫn đủ cao để đọc chữ.
    expect(Math.min(...lop.map((l) => l.ty))).toBeGreaterThanOrEqual(0.22 - 1e-9);
  });
  it("không có số đo thì không vẽ lớp", () => {
    expect(tinhLop([{ ten: "Sữa", nhom: "sua", so_luong: null, don_vi: null }], null)).toEqual([]);
  });
});
