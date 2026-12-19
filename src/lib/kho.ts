// Đọc và ghi món, nguyên liệu trong cơ sở dữ liệu. Luôn dùng câu lệnh có tham số ($1, $2).
import type { Csdl, LenhSql } from "./csdl";
import { chuanHoaTen, so } from "./dinh-dang";
import type { MonSach } from "./mon";
import type { DungNguyenLieu, MonThongKe } from "./thong-ke";

// Postgres trả kiểu numeric dạng chữ: đổi về số.
const soHoacNull = (v: unknown): number | null => (v == null ? null : Number(v));

// ---------- Món ----------

export type ThanhPhanDayDu = {
  id: string;
  nguyen_lieu_id: string;
  ten: string;
  nhom: string;
  trang_thai_nl: string;
  so_luong: number | null;
  don_vi: string | null;
};

export type MonDayDu = Omit<MonSach, "thanh_phan"> & {
  trang_thai: "dang_luu" | "thung_rac";
  xoa_luc: string | null;
  thanh_phan: ThanhPhanDayDu[];
};

/** Thông tin gọn của một món cho thư viện, tìm kiếm và lọc. */
export type MonTomTat = {
  id: string;
  ten: string;
  loai: "tu_pha" | "uong_ngoai";
  ngay: string;
  diem: number | null;
  cach_pha: string | null;
  ten_quan: string | null;
  anh_bia: string | null;
  ten_nguyen_lieu: string[];
};

const COT_MON = `id::text AS id, ten, loai, ngay::text AS ngay, nong_lanh, diem, huong_vi, cam_nhan, anh_ids,
  cach_pha, nuoc_g, nhiet_do_c, thoi_gian_giay, co_xay, cac_buoc, ten_quan, gia, trang_thai, xoa_luc::text AS xoa_luc`;

function docMon(r: Record<string, unknown>): Omit<MonDayDu, "thanh_phan"> {
  return {
    id: String(r.id),
    ten: String(r.ten),
    loai: r.loai as MonDayDu["loai"],
    ngay: String(r.ngay),
    nong_lanh: (r.nong_lanh as string) ?? null,
    diem: soHoacNull(r.diem),
    huong_vi: (r.huong_vi as string[]) ?? [],
    cam_nhan: (r.cam_nhan as string) ?? null,
    anh_ids: (r.anh_ids as string[]) ?? [],
    cach_pha: (r.cach_pha as string) ?? null,
    nuoc_g: soHoacNull(r.nuoc_g),
    nhiet_do_c: soHoacNull(r.nhiet_do_c),
    thoi_gian_giay: soHoacNull(r.thoi_gian_giay),
    co_xay: (r.co_xay as string) ?? null,
    cac_buoc: (r.cac_buoc as string) ?? null,
    ten_quan: (r.ten_quan as string) ?? null,
    gia: soHoacNull(r.gia),
    trang_thai: r.trang_thai as MonDayDu["trang_thai"],
    xoa_luc: (r.xoa_luc as string) ?? null,
  };
}

function thamSoMon(m: MonSach): unknown[] {
  return [
    m.id, m.ten, m.loai, m.ngay, m.nong_lanh, m.diem, m.huong_vi, m.cam_nhan, m.anh_ids,
    m.cach_pha, m.nuoc_g, m.nhiet_do_c, m.thoi_gian_giay, m.co_xay, m.cac_buoc, m.ten_quan, m.gia,
  ];
}

function lenhThemThanhPhan(m: MonSach): LenhSql[] {
  return m.thanh_phan.map((t) => ({
    sql: `INSERT INTO thanh_phan (id, mon_id, nguyen_lieu_id, so_luong, don_vi, thu_tu)
          VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT (id) DO NOTHING`,
    thamSo: [t.id, m.id, t.nguyen_lieu_id, t.so_luong, t.don_vi, t.thu_tu],
  }));
}

/**
 * Tạo món và thành phần trong một giao dịch. Mã món do trình duyệt tạo sẵn, nên bấm Lưu hai lần
 * (hoặc gửi lại khi mạng chập chờn) chỉ tạo 1 món.
 */
export async function taoMon(csdl: Csdl, m: MonSach): Promise<void> {
  await csdl.giaoDich([
    {
      sql: `INSERT INTO mon (id, ten, loai, ngay, nong_lanh, diem, huong_vi, cam_nhan, anh_ids,
              cach_pha, nuoc_g, nhiet_do_c, thoi_gian_giay, co_xay, cac_buoc, ten_quan, gia)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)
            ON CONFLICT (id) DO NOTHING`,
      thamSo: thamSoMon(m),
    },
    ...lenhThemThanhPhan(m),
  ]);
}

/** Sửa món đang lưu: ghi đè mọi trường và thay toàn bộ thành phần. Trả về ảnh đã bị bỏ. */
export async function suaMon(csdl: Csdl, m: MonSach): Promise<{ anhBo: string[] } | null> {
  const cu = await csdl.query<{ anh_ids: string[] }>(
    "SELECT anh_ids FROM mon WHERE id = $1 AND trang_thai = 'dang_luu'",
    [m.id],
  );
  if (cu.length === 0) return null;
  await csdl.giaoDich([
    {
      sql: `UPDATE mon SET ten = $2, loai = $3, ngay = $4, nong_lanh = $5, diem = $6, huong_vi = $7, cam_nhan = $8,
              anh_ids = $9, cach_pha = $10, nuoc_g = $11, nhiet_do_c = $12, thoi_gian_giay = $13, co_xay = $14,
              cac_buoc = $15, ten_quan = $16, gia = $17, sua_luc = now()
            WHERE id = $1 AND trang_thai = 'dang_luu'`,
      thamSo: thamSoMon(m),
    },
    { sql: "DELETE FROM thanh_phan WHERE mon_id = $1", thamSo: [m.id] },
    ...lenhThemThanhPhan(m),
  ]);
  return { anhBo: (cu[0].anh_ids ?? []).filter((a) => !m.anh_ids.includes(a)) };
}

export async function layMon(csdl: Csdl, id: string): Promise<MonDayDu | null> {
  const rows = await csdl.query<Record<string, unknown>>(`SELECT ${COT_MON} FROM mon WHERE id = $1`, [id]);
  if (rows.length === 0) return null;
  const tp = await csdl.query<Record<string, unknown>>(
    `SELECT t.id::text AS id, t.nguyen_lieu_id::text AS nguyen_lieu_id, n.ten, n.nhom, n.trang_thai AS trang_thai_nl,
            t.so_luong, t.don_vi
     FROM thanh_phan t JOIN nguyen_lieu n ON n.id = t.nguyen_lieu_id
     WHERE t.mon_id = $1 ORDER BY t.thu_tu, t.id`,
    [id],
  );
  return {
    ...docMon(rows[0]),
    thanh_phan: tp.map((t) => ({
      id: String(t.id),
      nguyen_lieu_id: String(t.nguyen_lieu_id),
      ten: String(t.ten),
      nhom: String(t.nhom),
      trang_thai_nl: String(t.trang_thai_nl),
      so_luong: soHoacNull(t.so_luong),
      don_vi: (t.don_vi as string) ?? null,
    })),
  };
}

/** Mọi món đang lưu, mới nhất trước (ngày, rồi lúc tạo). */
export async function dsMonTomTat(csdl: Csdl): Promise<MonTomTat[]> {
  const rows = await csdl.query<Record<string, unknown>>(
    `SELECT m.id::text AS id, m.ten, m.loai, m.ngay::text AS ngay, m.diem, m.cach_pha, m.ten_quan,
            m.anh_ids[1] AS anh_bia,
            COALESCE((SELECT array_agg(n.ten ORDER BY t.thu_tu) FROM thanh_phan t
                      JOIN nguyen_lieu n ON n.id = t.nguyen_lieu_id WHERE t.mon_id = m.id), '{}') AS ten_nguyen_lieu
     FROM mon m WHERE m.trang_thai = 'dang_luu'
     ORDER BY m.ngay DESC, m.tao_luc DESC`,
  );
  return rows.map((r) => ({
    id: String(r.id),
    ten: String(r.ten),
    loai: r.loai as MonTomTat["loai"],
    ngay: String(r.ngay),
    diem: soHoacNull(r.diem),
    cach_pha: (r.cach_pha as string) ?? null,
    ten_quan: (r.ten_quan as string) ?? null,
    anh_bia: (r.anh_bia as string) ?? null,
    ten_nguyen_lieu: (r.ten_nguyen_lieu as string[]) ?? [],
  }));
}

/** Chuyển món vào thùng rác (FR-08). */
export async function xoaMon(csdl: Csdl, id: string): Promise<boolean> {
  const r = await csdl.query(
    "UPDATE mon SET trang_thai = 'thung_rac', xoa_luc = now() WHERE id = $1 AND trang_thai = 'dang_luu' RETURNING id",
    [id],
  );
  return r.length > 0;
}

/** Đưa món từ thùng rác về thư viện, giữ nguyên ảnh và thành phần. */
export async function khoiPhucMon(csdl: Csdl, id: string): Promise<boolean> {
  const r = await csdl.query(
    "UPDATE mon SET trang_thai = 'dang_luu', xoa_luc = NULL WHERE id = $1 AND trang_thai = 'thung_rac' RETURNING id",
    [id],
  );
  return r.length > 0;
}

/** Ảnh có thuộc một món nào không. Chỉ ảnh của món mới được xem. */
export async function anhThuocMon(csdl: Csdl, duong: string): Promise<boolean> {
  const r = await csdl.query("SELECT 1 FROM mon WHERE $1 = ANY (anh_ids) LIMIT 1", [duong]);
  return r.length > 0;
}

/** Tên quán đã nhập, quán hay đến nhất trước. Dùng để gợi ý. */
export async function dsTenQuan(csdl: Csdl): Promise<string[]> {
  const r = await csdl.query<{ ten_quan: string }>(
    `SELECT ten_quan FROM mon WHERE ten_quan IS NOT NULL AND trang_thai = 'dang_luu'
     GROUP BY ten_quan ORDER BY count(*) DESC, max(ngay) DESC LIMIT 50`,
  );
  return r.map((x) => x.ten_quan);
}

export async function demMonDangLuu(csdl: Csdl): Promise<{ so: number; ngayDau: string | null }> {
  const r = await csdl.query<{ so: number | string; ngay_dau: string | null }>(
    "SELECT count(*) AS so, min(ngay)::text AS ngay_dau FROM mon WHERE trang_thai = 'dang_luu'",
  );
  return { so: Number(r[0]?.so ?? 0), ngayDau: r[0]?.ngay_dau ?? null };
}

// ---------- Thống kê ----------

/** Món đang lưu cho thống kê, mới nhất trước. */
export async function dsMonThongKe(csdl: Csdl): Promise<MonThongKe[]> {
  const rows = await csdl.query<Record<string, unknown>>(
    `SELECT id::text AS id, ten, loai, ngay::text AS ngay, diem, cach_pha
     FROM mon WHERE trang_thai = 'dang_luu' ORDER BY ngay DESC, tao_luc DESC`,
  );
  return rows.map((r) => ({
    id: String(r.id),
    ten: String(r.ten),
    loai: r.loai as MonThongKe["loai"],
    ngay: String(r.ngay),
    diem: soHoacNull(r.diem),
    cach_pha: (r.cach_pha as string) ?? null,
  }));
}

/** Nguyên liệu có trong từng món đang lưu. */
export async function dsDungNguyenLieu(csdl: Csdl): Promise<DungNguyenLieu[]> {
  const rows = await csdl.query<Record<string, unknown>>(
    `SELECT DISTINCT t.mon_id::text AS mon_id, n.id::text AS nguyen_lieu_id, n.ten, n.nhom
     FROM thanh_phan t JOIN mon m ON m.id = t.mon_id JOIN nguyen_lieu n ON n.id = t.nguyen_lieu_id
     WHERE m.trang_thai = 'dang_luu'`,
  );
  return rows.map((r) => ({
    mon_id: String(r.mon_id),
    nguyen_lieu_id: String(r.nguyen_lieu_id),
    ten: String(r.ten),
    nhom: String(r.nhom),
  }));
}

// ---------- Thùng rác (BR-07) ----------

/** Số ngày món nằm trong thùng rác trước khi bị xoá vĩnh viễn. */
export const NGAY_GIU_THUNG_RAC = 30;

// Ngày xoá tính theo giờ Việt Nam.
const NGAY_XOA = "(xoa_luc AT TIME ZONE 'Asia/Ho_Chi_Minh')::date";

export type MonThungRac = {
  id: string;
  ten: string;
  loai: "tu_pha" | "uong_ngoai";
  cach_pha: string | null;
  ngay_xoa: string;
};

/** Món trong thùng rác, món vừa xoá đứng trước. */
export async function dsThungRac(csdl: Csdl): Promise<MonThungRac[]> {
  const rows = await csdl.query<Record<string, unknown>>(
    `SELECT id::text AS id, ten, loai, cach_pha, ${NGAY_XOA}::text AS ngay_xoa
     FROM mon WHERE trang_thai = 'thung_rac' ORDER BY xoa_luc DESC NULLS LAST, id`,
  );
  return rows.map((r) => ({
    id: String(r.id),
    ten: String(r.ten),
    loai: r.loai as MonThungRac["loai"],
    cach_pha: (r.cach_pha as string) ?? null,
    ngay_xoa: String(r.ngay_xoa ?? ""),
  }));
}

async function anhKhongConDung(csdl: Csdl, anh: string[]): Promise<string[]> {
  if (anh.length === 0) return [];
  const conDung = await csdl.query<{ a: string }>(
    "SELECT DISTINCT a FROM mon, unnest(anh_ids) AS a WHERE a = ANY ($1::text[])",
    [anh],
  );
  const giu = new Set(conDung.map((x) => x.a));
  return anh.filter((a) => !giu.has(a));
}

/**
 * Xoá vĩnh viễn một món trong thùng rác. Thành phần tự xoá theo (ON DELETE CASCADE).
 * Trả về ảnh cần xoá khỏi kho ảnh, hoặc null nếu món không có trong thùng rác.
 */
export async function xoaVinhVien(csdl: Csdl, id: string): Promise<string[] | null> {
  const r = await csdl.query<{ anh_ids: string[] | null }>(
    "DELETE FROM mon WHERE id = $1 AND trang_thai = 'thung_rac' RETURNING anh_ids",
    [id],
  );
  if (r.length === 0) return null;
  return anhKhongConDung(csdl, r[0].anh_ids ?? []);
}

/**
 * Dọn món đã ở thùng rác đủ 30 ngày (BR-07: xoá 01/12 thì mất hẳn 31/12).
 * nay là ngày hôm nay theo giờ Việt Nam. Trả về ảnh cần xoá khỏi kho ảnh.
 */
export async function donThungRac(csdl: Csdl, nay: string): Promise<string[]> {
  const r = await csdl.query<{ anh_ids: string[] | null }>(
    `DELETE FROM mon WHERE trang_thai = 'thung_rac' AND xoa_luc IS NOT NULL
       AND ${NGAY_XOA} + ${NGAY_GIU_THUNG_RAC} <= $1::date
     RETURNING anh_ids`,
    [nay],
  );
  return anhKhongConDung(csdl, r.flatMap((x) => x.anh_ids ?? []));
}

// ---------- Nguyên liệu ----------

export type NguyenLieu = {
  id: string;
  ten: string;
  nhom: string;
  thuong_hieu: string | null;
  vung_trong: string | null;
  giong_hat: string | null;
  muc_rang: string | null;
  ngay_rang: string | null;
  trang_thai: "dang_dung" | "da_an";
};

export type NguyenLieuCoDem = NguyenLieu & { so_mon: number };

const COT_NL = `n.id::text AS id, n.ten, n.nhom, n.thuong_hieu, n.vung_trong, n.giong_hat, n.muc_rang,
  n.ngay_rang::text AS ngay_rang, n.trang_thai`;

// Số món đang lưu có dùng nguyên liệu.
const DEM_MON = `(SELECT count(DISTINCT t.mon_id) FROM thanh_phan t JOIN mon m ON m.id = t.mon_id
                  WHERE t.nguyen_lieu_id = n.id AND m.trang_thai = 'dang_luu')`;

function docNl(r: Record<string, unknown>): NguyenLieuCoDem {
  return {
    id: String(r.id),
    ten: String(r.ten),
    nhom: String(r.nhom),
    thuong_hieu: (r.thuong_hieu as string) ?? null,
    vung_trong: (r.vung_trong as string) ?? null,
    giong_hat: (r.giong_hat as string) ?? null,
    muc_rang: (r.muc_rang as string) ?? null,
    ngay_rang: (r.ngay_rang as string) ?? null,
    trang_thai: r.trang_thai as NguyenLieu["trang_thai"],
    so_mon: Number(r.so_mon ?? 0),
  };
}

export async function dsNguyenLieu(csdl: Csdl): Promise<NguyenLieuCoDem[]> {
  const rows = await csdl.query<Record<string, unknown>>(
    `SELECT ${COT_NL}, ${DEM_MON} AS so_mon FROM nguyen_lieu n ORDER BY n.ten`,
  );
  return rows.map(docNl).sort((a, b) => a.ten.localeCompare(b.ten, "vi"));
}

export async function layNguyenLieu(csdl: Csdl, id: string): Promise<NguyenLieuCoDem | null> {
  const rows = await csdl.query<Record<string, unknown>>(
    `SELECT ${COT_NL}, ${DEM_MON} AS so_mon FROM nguyen_lieu n WHERE n.id = $1`,
    [id],
  );
  return rows.length ? docNl(rows[0]) : null;
}

/** Nguyên liệu cùng nhóm có tên trùng (BR-06), trừ chính nó. */
export async function timTrungTen(csdl: Csdl, ten: string, nhom: string, truId?: string): Promise<NguyenLieu | null> {
  const rows = await csdl.query<Record<string, unknown>>(`SELECT ${COT_NL} FROM nguyen_lieu n WHERE n.nhom = $1`, [nhom]);
  const can = chuanHoaTen(ten);
  const r = rows.find((x) => chuanHoaTen(String(x.ten)) === can && String(x.id) !== truId);
  return r ? docNl(r) : null;
}

export type NguyenLieuNhap = Omit<NguyenLieu, "trang_thai">;

/** Tạo nguyên liệu. Trùng tên trong nhóm thì không tạo, trả về nguyên liệu đã có. */
export async function taoNguyenLieu(
  csdl: Csdl,
  nl: NguyenLieuNhap,
): Promise<{ kq: "da_tao"; nl: NguyenLieu } | { kq: "trung"; nl: NguyenLieu }> {
  const trung = await timTrungTen(csdl, nl.ten, nl.nhom);
  if (trung) return { kq: "trung", nl: trung };
  try {
    await csdl.query(
      `INSERT INTO nguyen_lieu (id, ten, nhom, thuong_hieu, vung_trong, giong_hat, muc_rang, ngay_rang)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) ON CONFLICT (id) DO NOTHING`,
      [nl.id, nl.ten, nl.nhom, nl.thuong_hieu, nl.vung_trong, nl.giong_hat, nl.muc_rang, nl.ngay_rang],
    );
  } catch (e) {
    // Hai lần tạo cùng lúc: chỉ số không trùng chặn lại.
    const lai = await timTrungTen(csdl, nl.ten, nl.nhom);
    if (lai) return { kq: "trung", nl: lai };
    throw e;
  }
  const moi = await layNguyenLieu(csdl, nl.id);
  if (!moi) throw new Error("Không đọc lại được nguyên liệu vừa tạo");
  return { kq: "da_tao", nl: moi };
}

/** Sửa nguyên liệu. Tên mới áp dụng cho mọi món đang dùng; trả về số món đó. */
export async function suaNguyenLieu(
  csdl: Csdl,
  nl: NguyenLieuNhap,
): Promise<{ kq: "da_sua"; doiTen: boolean; soMon: number } | { kq: "trung"; nl: NguyenLieu } | null> {
  const cu = await layNguyenLieu(csdl, nl.id);
  if (!cu) return null;
  const trung = await timTrungTen(csdl, nl.ten, nl.nhom, nl.id);
  if (trung) return { kq: "trung", nl: trung };
  await csdl.query(
    `UPDATE nguyen_lieu SET ten = $2, nhom = $3, thuong_hieu = $4, vung_trong = $5, giong_hat = $6, muc_rang = $7,
       ngay_rang = $8, sua_luc = now() WHERE id = $1`,
    [nl.id, nl.ten, nl.nhom, nl.thuong_hieu, nl.vung_trong, nl.giong_hat, nl.muc_rang, nl.ngay_rang],
  );
  return { kq: "da_sua", doiTen: cu.ten !== nl.ten, soMon: cu.so_mon };
}

/** Ẩn hoặc hiện lại nguyên liệu (BR-05). */
export async function datAnNguyenLieu(csdl: Csdl, id: string, an: boolean): Promise<void> {
  await csdl.query("UPDATE nguyen_lieu SET trang_thai = $2, sua_luc = now() WHERE id = $1", [
    id,
    an ? "da_an" : "dang_dung",
  ]);
}

/** Xoá nguyên liệu chưa dùng ở món nào (kể cả món trong thùng rác). Đang dùng thì không xoá. */
export async function xoaNguyenLieu(csdl: Csdl, id: string): Promise<"da_xoa" | "dang_dung"> {
  const dung = await csdl.query("SELECT 1 FROM thanh_phan WHERE nguyen_lieu_id = $1 LIMIT 1", [id]);
  if (dung.length > 0) return "dang_dung";
  await csdl.query(
    "DELETE FROM nguyen_lieu WHERE id = $1 AND NOT EXISTS (SELECT 1 FROM thanh_phan WHERE nguyen_lieu_id = $1)",
    [id],
  );
  return "da_xoa";
}

/** Nguyên liệu này có trong món nào (kể cả món trong thùng rác). */
export async function nguyenLieuDangDung(csdl: Csdl, id: string): Promise<boolean> {
  const r = await csdl.query("SELECT 1 FROM thanh_phan WHERE nguyen_lieu_id = $1 LIMIT 1", [id]);
  return r.length > 0;
}

export type MonDungNguyenLieu = MonTomTat & { so_luong: number | null; don_vi: string | null };

/** Các món đang lưu có dùng nguyên liệu, mới nhất trước (FR-04 AC1). */
export async function dsMonDungNguyenLieu(csdl: Csdl, nlId: string): Promise<MonDungNguyenLieu[]> {
  const rows = await csdl.query<Record<string, unknown>>(
    `SELECT m.id::text AS id, m.ten, m.loai, m.ngay::text AS ngay, m.diem, m.cach_pha, m.ten_quan,
            m.anh_ids[1] AS anh_bia, t.so_luong, t.don_vi
     FROM thanh_phan t JOIN mon m ON m.id = t.mon_id
     WHERE t.nguyen_lieu_id = $1 AND m.trang_thai = 'dang_luu'
     ORDER BY m.ngay DESC, m.tao_luc DESC`,
    [nlId],
  );
  return rows.map((r) => ({
    id: String(r.id),
    ten: String(r.ten),
    loai: r.loai as MonTomTat["loai"],
    ngay: String(r.ngay),
    diem: soHoacNull(r.diem),
    cach_pha: (r.cach_pha as string) ?? null,
    ten_quan: (r.ten_quan as string) ?? null,
    anh_bia: (r.anh_bia as string) ?? null,
    ten_nguyen_lieu: [],
    so_luong: soHoacNull(r.so_luong),
    don_vi: (r.don_vi as string) ?? null,
  }));
}

// ---------- Xuất dữ liệu (FR-12) ----------

export const COT_XUAT_MON = [
  "id", "ten", "loai", "ngay", "nong_lanh", "diem", "huong_vi", "cam_nhan", "anh_ids", "cach_pha", "nuoc_g",
  "nhiet_do_c", "thoi_gian_giay", "co_xay", "cac_buoc", "ten_quan", "gia", "trang_thai", "xoa_luc", "tao_luc",
  "sua_luc", "thanh_phan",
];
export const COT_XUAT_THANH_PHAN = ["id", "mon_id", "nguyen_lieu_id", "so_luong", "don_vi", "thu_tu"];
export const COT_XUAT_NGUYEN_LIEU = [
  "id", "ten", "nhom", "thuong_hieu", "vung_trong", "giong_hat", "muc_rang", "ngay_rang", "trang_thai", "tao_luc", "sua_luc",
];

// Giờ ghi theo giờ Việt Nam, dạng 2026-12-17 08:30:00.
const gioVN = (bieuThuc: string, ten: string) =>
  `to_char(${bieuThuc} AT TIME ZONE 'Asia/Ho_Chi_Minh', 'YYYY-MM-DD HH24:MI:SS') AS ${ten}`;

export type DuLieuXuat = {
  mon: Record<string, unknown>[];
  thanhPhan: Record<string, unknown>[];
  nguyenLieu: Record<string, unknown>[];
};

/**
 * Toàn bộ món đang lưu (món trong thùng rác không xuất), thành phần của các món đó và mọi nguyên liệu.
 * Cột "thanh_phan" của món là bản dễ đọc, ví dụ "Robusta 22 g; Sữa đặc 25 g".
 */
export async function duLieuXuat(csdl: Csdl): Promise<DuLieuXuat> {
  const mon = await csdl.query<Record<string, unknown>>(
    `SELECT id::text AS id, ten, loai, ngay::text AS ngay, nong_lanh, diem::text AS diem, huong_vi,
            cam_nhan, anh_ids, cach_pha, nuoc_g::text AS nuoc_g, nhiet_do_c::text AS nhiet_do_c,
            thoi_gian_giay, co_xay, cac_buoc, ten_quan, gia::text AS gia, trang_thai,
            ${gioVN("xoa_luc", "xoa_luc")}, ${gioVN("tao_luc", "tao_luc")}, ${gioVN("sua_luc", "sua_luc")}
     FROM mon WHERE trang_thai = 'dang_luu'
     ORDER BY ngay DESC, tao_luc DESC`,
  );
  const thanhPhan = await csdl.query<Record<string, unknown>>(
    `SELECT t.id::text AS id, t.mon_id::text AS mon_id, t.nguyen_lieu_id::text AS nguyen_lieu_id,
            t.so_luong::text AS so_luong, t.don_vi, t.thu_tu, n.ten AS ten_nguyen_lieu
     FROM thanh_phan t JOIN mon m ON m.id = t.mon_id JOIN nguyen_lieu n ON n.id = t.nguyen_lieu_id
     WHERE m.trang_thai = 'dang_luu'
     ORDER BY m.ngay DESC, m.tao_luc DESC, t.thu_tu, t.id`,
  );
  const nguyenLieu = await csdl.query<Record<string, unknown>>(
    `SELECT id::text AS id, ten, nhom, thuong_hieu, vung_trong, giong_hat, muc_rang, ngay_rang::text AS ngay_rang,
            trang_thai, ${gioVN("tao_luc", "tao_luc")}, ${gioVN("sua_luc", "sua_luc")}
     FROM nguyen_lieu ORDER BY nhom, ten`,
  );

  const docDuoc = new Map<string, string[]>();
  for (const t of thanhPhan) {
    const luong = t.so_luong == null ? "" : ` ${so(Number(t.so_luong))} ${t.don_vi ?? ""}`.trimEnd();
    const ds = docDuoc.get(String(t.mon_id)) ?? [];
    ds.push(`${t.ten_nguyen_lieu}${luong}`);
    docDuoc.set(String(t.mon_id), ds);
  }
  for (const m of mon) m.thanh_phan = (docDuoc.get(String(m.id)) ?? []).join("; ");
  return { mon, thanhPhan, nguyenLieu };
}
