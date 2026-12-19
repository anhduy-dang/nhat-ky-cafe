import { describe, expect, it } from "vitest";
import {
  cacThang,
  cauTomTat,
  chuoiKhoang,
  docKhoang,
  soLyVe,
  tinhThongKe,
  type DungNguyenLieu,
  type MonThongKe,
} from "./thong-ke";

const NAY = "2026-12-19";

function mon(id: string, ngay: string, loai: MonThongKe["loai"] = "tu_pha", diem: number | null = null): MonThongKe {
  return { id, ten: `Món ${id}`, loai, ngay, diem, cach_pha: null };
}

describe("docKhoang", () => {
  it("mặc định là tháng hiện tại", () => {
    expect(docKhoang(undefined, NAY)).toEqual({ kieu: "thang", nam: 2026, thang: 12 });
    expect(docKhoang("linh tinh", NAY)).toEqual({ kieu: "thang", nam: 2026, thang: 12 });
  });
  it("đọc tháng, năm và tất cả", () => {
    expect(docKhoang("2026-11", NAY)).toEqual({ kieu: "thang", nam: 2026, thang: 11 });
    expect(docKhoang("2025", NAY)).toEqual({ kieu: "nam", nam: 2025 });
    expect(docKhoang("tat-ca", NAY)).toEqual({ kieu: "tat_ca" });
  });
  it("không nhận tháng hoặc năm trong tương lai", () => {
    expect(docKhoang("2027-01", NAY)).toEqual({ kieu: "thang", nam: 2026, thang: 12 });
    expect(docKhoang("2027", NAY)).toEqual({ kieu: "thang", nam: 2026, thang: 12 });
    expect(docKhoang("2026-13", NAY)).toEqual({ kieu: "thang", nam: 2026, thang: 12 });
  });
  it("chuoiKhoang đọc lại được", () => {
    for (const x of ["2026-03", "2025", "tat-ca"]) expect(chuoiKhoang(docKhoang(x, NAY))).toBe(x);
  });
});

describe("tinhThongKe", () => {
  it("FR-11 AC1: tháng 12 có 6 tự pha và 4 uống ngoài thì tổng 10, tự pha 60%", () => {
    const ds = [
      ...Array.from({ length: 6 }, (_, i) => mon(`t${i}`, "2026-12-0" + (i + 1))),
      ...Array.from({ length: 4 }, (_, i) => mon(`u${i}`, "2026-12-1" + i, "uong_ngoai")),
      mon("cu", "2026-11-30"),
    ];
    const kq = tinhThongKe(ds, [], docKhoang("2026-12", NAY), NAY);
    expect(kq.tong).toBe(10);
    expect(kq.tuPha).toBe(6);
    expect(kq.uongNgoai).toBe(4);
    expect(kq.tyLeTuPha).toBe(60);
    expect(cauTomTat(kq, docKhoang("2026-12", NAY), NAY)).toBe("10 ly trong tháng, 60% là tự pha");
  });

  it("FR-11 AC2: khoảng không có món thì tổng 0", () => {
    const kq = tinhThongKe([mon("a", "2026-11-02")], [], docKhoang("2026-12", NAY), NAY);
    expect(kq.tong).toBe(0);
    expect(kq.tyLeTuPha).toBe(0);
    expect(kq.diemCao).toEqual([]);
    expect(kq.nguyenLieu).toEqual([]);
  });

  it("làm tròn phần trăm: 5 trên 8 là 63%", () => {
    const ds = [...Array.from({ length: 5 }, (_, i) => mon(`t${i}`, "2026-12-01")), ...Array.from({ length: 3 }, (_, i) => mon(`u${i}`, "2026-12-01", "uong_ngoai"))];
    expect(tinhThongKe(ds, [], docKhoang(undefined, NAY), NAY).tyLeTuPha).toBe(63);
  });

  it("theo năm và tất cả", () => {
    const ds = [mon("a", "2026-12-01"), mon("b", "2026-01-05"), mon("c", "2025-06-01")];
    expect(tinhThongKe(ds, [], docKhoang("2026", NAY), NAY).tong).toBe(2);
    expect(tinhThongKe(ds, [], docKhoang("tat-ca", NAY), NAY).tong).toBe(3);
  });

  it("5 món điểm cao nhất, bằng điểm thì món mới hơn đứng trước, bỏ món chưa chấm", () => {
    // Danh sách vào đã xếp mới nhất trước.
    const ds = [
      mon("moi", "2026-12-18", "tu_pha", 4),
      mon("chua-cham", "2026-12-17"),
      mon("nam", "2026-12-16", "tu_pha", 5),
      mon("cu", "2026-12-10", "tu_pha", 4),
      mon("a", "2026-12-09", "tu_pha", 3),
      mon("b", "2026-12-08", "tu_pha", 4.5),
      mon("c", "2026-12-07", "tu_pha", 1),
    ];
    const kq = tinhThongKe(ds, [], docKhoang(undefined, NAY), NAY);
    expect(kq.diemCao.map((m) => m.id)).toEqual(["nam", "b", "moi", "cu", "a"]);
  });

  it("nguyên liệu dùng nhiều nhất đếm theo số món trong khoảng", () => {
    const ds = [mon("a", "2026-12-01"), mon("b", "2026-12-02"), mon("c", "2026-11-02")];
    const dung: DungNguyenLieu[] = [
      { mon_id: "a", nguyen_lieu_id: "da", ten: "Đá viên", nhom: "khac" },
      { mon_id: "b", nguyen_lieu_id: "da", ten: "Đá viên", nhom: "khac" },
      { mon_id: "b", nguyen_lieu_id: "da", ten: "Đá viên", nhom: "khac" },
      { mon_id: "a", nguyen_lieu_id: "hat", ten: "Arabica", nhom: "hat_cafe" },
      { mon_id: "c", nguyen_lieu_id: "hat", ten: "Arabica", nhom: "hat_cafe" },
      { mon_id: "c", nguyen_lieu_id: "sua", ten: "Sữa", nhom: "sua" },
    ];
    const kq = tinhThongKe(ds, dung, docKhoang(undefined, NAY), NAY);
    expect(kq.nguyenLieu).toEqual([
      { id: "da", ten: "Đá viên", nhom: "khac", so: 2 },
      { id: "hat", ten: "Arabica", nhom: "hat_cafe", so: 1 },
    ]);
    // Bằng số món thì xếp theo tên.
    expect(tinhThongKe(ds, dung, docKhoang("tat-ca", NAY), NAY).nguyenLieu.map((n) => `${n.ten}:${n.so}`)).toEqual([
      "Arabica:2", "Đá viên:2", "Sữa:1",
    ]);
  });

  it("biểu đồ: 6 tháng tới tháng đang xem, cột tháng đó tô đậm", () => {
    const ds = [mon("a", "2026-12-01"), mon("b", "2026-12-02"), mon("c", "2026-07-02"), mon("d", "2026-06-30")];
    const kq = tinhThongKe(ds, [], docKhoang(undefined, NAY), NAY);
    expect(kq.theoThang.map((c) => `${c.nhan}:${c.so}${c.dam ? "*" : ""}`)).toEqual([
      "T7:1", "T8:0", "T9:0", "T10:0", "T11:0", "T12:2*",
    ]);
  });
});

describe("cacThang", () => {
  it("qua năm cũ khi xem tháng đầu năm", () => {
    expect(cacThang({ kieu: "thang", nam: 2026, thang: 2 }, NAY, null)).toEqual([
      "2025-09", "2025-10", "2025-11", "2025-12", "2026-01", "2026-02",
    ]);
  });
  it("năm nay chỉ tới tháng hiện tại, năm cũ đủ 12 tháng", () => {
    expect(cacThang({ kieu: "nam", nam: 2026 }, "2026-03-01", null)).toEqual(["2026-01", "2026-02", "2026-03"]);
    expect(cacThang({ kieu: "nam", nam: 2025 }, NAY, null)).toHaveLength(12);
  });
  it("tất cả: ít nhất 6, nhiều nhất 12 tháng", () => {
    expect(cacThang({ kieu: "tat_ca" }, NAY, "2026-11-01")).toHaveLength(6);
    expect(cacThang({ kieu: "tat_ca" }, NAY, "2026-03-01")).toHaveLength(10);
    expect(cacThang({ kieu: "tat_ca" }, NAY, "2020-01-01")).toHaveLength(12);
  });
});

describe("soLyVe", () => {
  it("giữ nguyên khi ít món, chia tỷ lệ khi nhiều", () => {
    expect(soLyVe(5, 3)).toEqual({ tuPha: 5, uongNgoai: 3 });
    expect(soLyVe(30, 10)).toEqual({ tuPha: 6, uongNgoai: 2 });
    expect(soLyVe(99, 1)).toEqual({ tuPha: 7, uongNgoai: 1 });
    expect(soLyVe(1, 99)).toEqual({ tuPha: 1, uongNgoai: 7 });
  });
});
