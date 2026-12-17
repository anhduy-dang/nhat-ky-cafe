import { describe, expect, it } from "vitest";
import { THONG_BAO, kiemTraMon, type MonNhap } from "./mon";

const LUC = new Date("2026-12-17T05:00:00Z"); // 12:00 trưa 17/12 giờ Việt Nam
const NL = "11111111-1111-4111-8111-111111111111";

function mon(them: Partial<MonNhap> = {}): MonNhap {
  return {
    id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    loai: "tu_pha",
    ten: "Cà phê sữa đá",
    ngay: "2026-12-17",
    nongLanh: "lanh",
    diem: 4.5,
    huongVi: ["chocolate"],
    camNhan: "",
    anhIds: [],
    thanhPhan: [{ id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb", nguyenLieuId: NL, soLuong: "20", donVi: "g" }],
    cachPha: "phin",
    nuocG: "80",
    nhietDoC: "95",
    thoiGian: "5:00",
    coXay: "vua",
    cacBuoc: "",
    tenQuan: "",
    gia: "",
    ...them,
  };
}

describe("kiểm tra món", () => {
  it("món tự pha đủ thông tin thì hợp lệ", () => {
    const { loi, duLieu } = kiemTraMon(mon(), LUC);
    expect(loi).toEqual({});
    expect(duLieu?.thanh_phan[0]).toMatchObject({ so_luong: 20, don_vi: "g", thu_tu: 0 });
    expect(duLieu?.thoi_gian_giay).toBe(300);
  });

  it("FR-01 AC2: món tự pha chưa có thành phần thì báo lỗi", () => {
    const { loi, duLieu } = kiemTraMon(mon({ thanhPhan: [] }), LUC);
    expect(duLieu).toBeNull();
    expect(loi.thanhPhan).toBe("Thêm ít nhất 1 nguyên liệu");
  });

  it("FR-03 AC3: số lượng 0 hoặc âm thì báo lỗi", () => {
    for (const soLuong of ["0", "-5", ""]) {
      const tp = [{ id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb", nguyenLieuId: NL, soLuong, donVi: "g" }];
      const { loi } = kiemTraMon(mon({ thanhPhan: tp }), LUC);
      expect(loi["tp:bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb"]).toBe("Số lượng phải lớn hơn 0");
    }
  });

  it("BR-08: ngày sau hôm nay thì không cho lưu", () => {
    expect(kiemTraMon(mon({ ngay: "2026-12-18" }), LUC).loi.ngay).toBe(THONG_BAO.ngayTuongLai);
    expect(kiemTraMon(mon({ ngay: "2026-12-17" }), LUC).loi.ngay).toBeUndefined();
  });

  it("ngày tương lai tính theo giờ Việt Nam, không theo giờ máy chủ", () => {
    // 23:30 ngày 17 giờ UTC đã là 06:30 sáng ngày 18 ở Việt Nam.
    const luc = new Date("2026-12-17T23:30:00Z");
    expect(kiemTraMon(mon({ ngay: "2026-12-18" }), luc).loi.ngay).toBeUndefined();
  });

  it("thiếu tên món, thiếu cách pha", () => {
    const { loi } = kiemTraMon(mon({ ten: "   ", cachPha: "" }), LUC);
    expect(loi.ten).toBe("Nhập tên món");
    expect(loi.cachPha).toBe("Chọn cách pha");
  });

  it("FR-02: món uống ngoài cần tên quán, không cần thành phần", () => {
    const ngoai = mon({ loai: "uong_ngoai", thanhPhan: [], tenQuan: "", cachPha: "" });
    expect(kiemTraMon(ngoai, LUC).loi.tenQuan).toBe("Nhập tên quán");
    const { loi, duLieu } = kiemTraMon({ ...ngoai, tenQuan: "Quán đầu ngõ", gia: "55.000" }, LUC);
    expect(loi).toEqual({});
    expect(duLieu).toMatchObject({ ten_quan: "Quán đầu ngõ", gia: 55000, cach_pha: null, nuoc_g: null });
  });

  it("BR-02: thành phần của món uống ngoài được để trống định lượng", () => {
    const tp = [{ id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb", nguyenLieuId: NL, soLuong: "", donVi: "g" }];
    const { loi, duLieu } = kiemTraMon(mon({ loai: "uong_ngoai", tenQuan: "Quán A", thanhPhan: tp }), LUC);
    expect(loi).toEqual({});
    expect(duLieu?.thanh_phan[0]).toMatchObject({ so_luong: null, don_vi: null });
  });

  it("BR-04: điểm từ 1 đến 5, bước 0,5", () => {
    expect(kiemTraMon(mon({ diem: 4.5 }), LUC).loi.diem).toBeUndefined();
    expect(kiemTraMon(mon({ diem: null }), LUC).loi.diem).toBeUndefined();
    expect(kiemTraMon(mon({ diem: 4.3 }), LUC).loi.diem).toBeDefined();
    expect(kiemTraMon(mon({ diem: 0.5 }), LUC).loi.diem).toBeDefined();
  });

  it("ảnh chỉ nhận đường dẫn do website tạo, tối đa 5", () => {
    const anh = (i: number) => `anh/0000000${i}-0000-4000-8000-000000000000.jpg`;
    expect(kiemTraMon(mon({ anhIds: [anh(1), anh(2)] }), LUC).loi.anh).toBeUndefined();
    expect(kiemTraMon(mon({ anhIds: ["../bi-mat.txt"] }), LUC).loi.anh).toBeDefined();
    expect(kiemTraMon(mon({ anhIds: [1, 2, 3, 4, 5, 6].map(anh) }), LUC).loi.anh).toBeDefined();
  });

  it("món tự pha bỏ trường của món uống ngoài", () => {
    const { duLieu } = kiemTraMon(mon({ tenQuan: "Quán A", gia: "30000" }), LUC);
    expect(duLieu).toMatchObject({ ten_quan: null, gia: null });
  });
});
