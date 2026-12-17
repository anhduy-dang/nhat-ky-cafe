import { beforeEach, describe, expect, it } from "vitest";
import { damBaoBang, type Csdl } from "./csdl";
import {
  dsMonDungNguyenLieu,
  dsMonTomTat,
  dsNguyenLieu,
  khoiPhucMon,
  layMon,
  suaMon,
  taoMon,
  taoNguyenLieu,
  datAnNguyenLieu,
  suaNguyenLieu,
  xoaMon,
  xoaNguyenLieu,
  type NguyenLieuNhap,
} from "./kho";
import type { MonSach } from "./mon";
import { taoCsdlThu } from "./thu-csdl";

const uuid = () => crypto.randomUUID();

function nl(ten: string, nhom = "sua"): NguyenLieuNhap {
  return { id: uuid(), ten, nhom, thuong_hieu: null, vung_trong: null, giong_hat: null, muc_rang: null, ngay_rang: null };
}

function mon(nlIds: string[], them: Partial<MonSach> = {}): MonSach {
  const id = uuid();
  return {
    id,
    loai: "tu_pha",
    ten: "Cà phê sữa đá",
    ngay: "2026-12-17",
    nong_lanh: "lanh",
    diem: 4.5,
    huong_vi: ["chocolate"],
    cam_nhan: null,
    anh_ids: ["anh/00000001-0000-4000-8000-000000000000.jpg", "anh/00000002-0000-4000-8000-000000000000.jpg"],
    cach_pha: "phin",
    nuoc_g: 80,
    nhiet_do_c: 95,
    thoi_gian_giay: 300,
    co_xay: "vua",
    cac_buoc: null,
    ten_quan: null,
    gia: null,
    thanh_phan: nlIds.map((n, i) => ({ id: uuid(), nguyen_lieu_id: n, so_luong: 20 + i, don_vi: "g", thu_tu: i })),
    ...them,
  };
}

describe("kho món và nguyên liệu", () => {
  let csdl: Csdl;
  let hat: string;
  let sua: string;
  let da: string;

  beforeEach(async () => {
    csdl = await taoCsdlThu();
    await damBaoBang(csdl);
    const a = await taoNguyenLieu(csdl, nl("Robusta Buôn Ma Thuột", "hat_cafe"));
    const b = await taoNguyenLieu(csdl, nl("Sữa đặc"));
    const c = await taoNguyenLieu(csdl, nl("Đá viên", "khac"));
    [hat, sua, da] = [a.nl.id, b.nl.id, c.nl.id];
  });

  it("bấm Lưu hai lần chỉ tạo 1 món và không nhân đôi thành phần", async () => {
    const m = mon([hat, sua, da]);
    await Promise.all([taoMon(csdl, m), taoMon(csdl, m)]);
    await taoMon(csdl, m);
    expect(await dsMonTomTat(csdl)).toHaveLength(1);
    const daLuu = await layMon(csdl, m.id);
    expect(daLuu?.thanh_phan.map((t) => t.ten)).toEqual(["Robusta Buôn Ma Thuột", "Sữa đặc", "Đá viên"]);
  });

  it("FR-13 AC2: lưu món có 2 ảnh thì bảng mon có 1 dòng giữ mã 2 ảnh", async () => {
    const m = mon([hat]);
    await taoMon(csdl, m);
    const rows = await csdl.query<{ anh_ids: string[] }>("SELECT anh_ids FROM mon");
    expect(rows).toHaveLength(1);
    expect(rows[0].anh_ids).toEqual(m.anh_ids);
  });

  it("lỗi giữa chừng thì không ghi gì (giao dịch)", async () => {
    const m = mon([hat, uuid()]); // nguyên liệu thứ hai không tồn tại
    await expect(taoMon(csdl, m)).rejects.toThrow();
    expect(await dsMonTomTat(csdl)).toHaveLength(0);
  });

  it("đọc lại đúng kiểu: số là số, ngày là YYYY-MM-DD", async () => {
    const m = mon([hat]);
    await taoMon(csdl, m);
    const d = await layMon(csdl, m.id);
    expect(d).toMatchObject({ diem: 4.5, nuoc_g: 80, ngay: "2026-12-17", trang_thai: "dang_luu" });
    expect(d?.thanh_phan[0].so_luong).toBe(20);
  });

  it("FR-06 AC1: thư viện xếp món có ngày gần nhất lên đầu", async () => {
    await taoMon(csdl, mon([hat], { ten: "A", ngay: "2026-12-10" }));
    await taoMon(csdl, mon([hat], { ten: "B", ngay: "2026-12-17" }));
    await taoMon(csdl, mon([hat], { ten: "C", ngay: "2026-12-14" }));
    expect((await dsMonTomTat(csdl)).map((x) => x.ten)).toEqual(["B", "C", "A"]);
  });

  it("FR-10: pha lại rồi đổi định lượng, món cũ giữ nguyên", async () => {
    const cu = mon([hat, sua]);
    await taoMon(csdl, cu);
    const moi = mon([hat, sua]);
    moi.thanh_phan[0].so_luong = 25;
    await taoMon(csdl, moi);
    expect((await layMon(csdl, cu.id))?.thanh_phan[0].so_luong).toBe(20);
    expect((await layMon(csdl, moi.id))?.thanh_phan[0].so_luong).toBe(25);
  });

  it("sửa món thay thành phần và báo ảnh bị bỏ", async () => {
    const m = mon([hat, sua]);
    await taoMon(csdl, m);
    const kq = await suaMon(csdl, {
      ...m,
      ten: "Bạc xỉu",
      anh_ids: [m.anh_ids[1]],
      thanh_phan: [{ id: uuid(), nguyen_lieu_id: da, so_luong: 100, don_vi: "g", thu_tu: 0 }],
    });
    expect(kq?.anhBo).toEqual([m.anh_ids[0]]);
    const d = await layMon(csdl, m.id);
    expect(d?.ten).toBe("Bạc xỉu");
    expect(d?.thanh_phan.map((t) => t.ten)).toEqual(["Đá viên"]);
  });

  it("FR-08 AC1: xoá rồi khôi phục, món trở lại đủ ảnh và thành phần", async () => {
    const m = mon([hat, sua, da]);
    await taoMon(csdl, m);
    expect(await xoaMon(csdl, m.id)).toBe(true);
    expect(await dsMonTomTat(csdl)).toHaveLength(0);
    expect((await layMon(csdl, m.id))?.trang_thai).toBe("thung_rac");
    expect(await khoiPhucMon(csdl, m.id)).toBe(true);
    const d = await layMon(csdl, m.id);
    expect(d).toMatchObject({ trang_thai: "dang_luu", xoa_luc: null, anh_ids: m.anh_ids });
    expect(d?.thanh_phan).toHaveLength(3);
  });

  it("món trong thùng rác không sửa được", async () => {
    const m = mon([hat]);
    await taoMon(csdl, m);
    await xoaMon(csdl, m.id);
    expect(await suaMon(csdl, { ...m, ten: "Khác" })).toBeNull();
  });

  it("BR-06: không tạo nguyên liệu trùng tên trong cùng nhóm", async () => {
    const a = await taoNguyenLieu(csdl, nl("Sữa tươi"));
    expect(a.kq).toBe("da_tao");
    const b = await taoNguyenLieu(csdl, nl("  sữa   TƯƠI "));
    expect(b.kq).toBe("trung");
    expect(b.nl.id).toBe(a.nl.id);
    // Khác nhóm thì được.
    expect((await taoNguyenLieu(csdl, nl("Sữa tươi", "topping"))).kq).toBe("da_tao");
  });

  it("BR-06: cơ sở dữ liệu cũng chặn trùng khi ghi thẳng", async () => {
    await csdl.query("INSERT INTO nguyen_lieu (id, ten, nhom) VALUES ($1, 'Siro caramel', 'siro_duong')", [uuid()]);
    await expect(
      csdl.query("INSERT INTO nguyen_lieu (id, ten, nhom) VALUES ($1, '  siro   caramel', 'siro_duong')", [uuid()]),
    ).rejects.toThrow();
  });

  it("đổi tên nguyên liệu: áp dụng cho mọi món, không trùng tên khác", async () => {
    await taoMon(csdl, mon([sua]));
    await taoMon(csdl, mon([sua]));
    const kq = await suaNguyenLieu(csdl, { ...nl("Sữa đặc Ông Thọ"), id: sua });
    expect(kq).toEqual({ kq: "da_sua", doiTen: true, soMon: 2 });
    const tat = await dsMonTomTat(csdl);
    expect(tat[0].ten_nguyen_lieu).toEqual(["Sữa đặc Ông Thọ"]);
    await taoNguyenLieu(csdl, nl("Sữa tươi"));
    expect((await suaNguyenLieu(csdl, { ...nl("sữa tươi"), id: sua }))?.kq).toBe("trung");
  });

  it("FR-04 AC1: trang nguyên liệu liệt kê đúng các món đã dùng", async () => {
    for (let i = 0; i < 3; i++) await taoMon(csdl, mon([hat]));
    await taoMon(csdl, mon([sua]));
    expect(await dsMonDungNguyenLieu(csdl, hat)).toHaveLength(3);
    const ds = await dsNguyenLieu(csdl);
    expect(ds.find((x) => x.id === hat)?.so_mon).toBe(3);
  });

  it("BR-05: nguyên liệu đang dùng không xoá được; ẩn rồi món cũ vẫn hiện", async () => {
    const m = mon([hat, sua]);
    await taoMon(csdl, m);
    expect(await xoaNguyenLieu(csdl, sua)).toBe("dang_dung");
    await datAnNguyenLieu(csdl, sua, true);
    const d = await layMon(csdl, m.id);
    expect(d?.thanh_phan.find((t) => t.nguyen_lieu_id === sua)).toMatchObject({ ten: "Sữa đặc", trang_thai_nl: "da_an" });
    // Món trong thùng rác vẫn tính là đang dùng.
    await xoaMon(csdl, m.id);
    expect(await xoaNguyenLieu(csdl, sua)).toBe("dang_dung");
    // Nguyên liệu chưa dùng thì xoá được.
    expect(await xoaNguyenLieu(csdl, da)).toBe("da_xoa");
  });
});
