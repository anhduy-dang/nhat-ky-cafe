// Tìm kiếm và lọc món trong thư viện (FR-07). Bộ lọc nằm trên địa chỉ trang để bấm Quay lại vẫn giữ.
import { CACH_PHA, coTrong } from "./danh-muc";
import { congNgay, homNay, khopTuKhoa, laNgay } from "./dinh-dang";
import type { MonTomTat } from "./kho";

export type BoLoc = {
  q: string;
  loai: "" | "tu_pha" | "uong_ngoai";
  cach: string;
  diem: number | null;
  tu: string;
  den: string;
};

export const BO_LOC_TRONG: BoLoc = { q: "", loai: "", cach: "", diem: null, tu: "", den: "" };

export const MUC_DIEM = [
  { gt: 3, nhan: "Từ 3" },
  { gt: 4, nhan: "Từ 4" },
  { gt: 4.5, nhan: "Từ 4,5" },
  { gt: 5, nhan: "Chỉ 5" },
] as const;

type Nguon = Record<string, string | string[] | undefined> | URLSearchParams;

function lay(nguon: Nguon, k: string): string {
  const v = nguon instanceof URLSearchParams ? nguon.get(k) : nguon[k];
  return (Array.isArray(v) ? v[0] : v) ?? "";
}

export function docBoLoc(nguon: Nguon): BoLoc {
  const loai = lay(nguon, "loai");
  const cach = lay(nguon, "cach");
  const diem = Number(lay(nguon, "diem"));
  const tu = lay(nguon, "tu");
  const den = lay(nguon, "den");
  return {
    q: lay(nguon, "q").slice(0, 100),
    loai: loai === "tu_pha" || loai === "uong_ngoai" ? loai : "",
    cach: coTrong(CACH_PHA, cach) ? cach : "",
    diem: MUC_DIEM.some((m) => m.gt === diem) ? diem : null,
    tu: laNgay(tu) ? tu : "",
    den: laNgay(den) ? den : "",
  };
}

/** Bộ lọc thành chuỗi truy vấn cho địa chỉ trang. Bỏ các mục trống. */
export function chuoiBoLoc(b: Partial<BoLoc>): string {
  const p = new URLSearchParams();
  if (b.q?.trim()) p.set("q", b.q.trim());
  if (b.loai) p.set("loai", b.loai);
  if (b.cach) p.set("cach", b.cach);
  if (b.diem != null) p.set("diem", String(b.diem));
  if (b.tu) p.set("tu", b.tu);
  if (b.den) p.set("den", b.den);
  const s = p.toString();
  return s ? `?${s}` : "";
}

export function coLoc(b: BoLoc): boolean {
  return Boolean(b.q.trim() || b.loai || b.cach || b.diem != null || b.tu || b.den);
}

/** Lọc ngoài từ khoá và loại món: cách pha, điểm, ngày. Dùng để biết nút "Lọc" có đang bật. */
export function soLocThem(b: BoLoc): number {
  return [b.cach, b.diem != null, b.tu || b.den].filter(Boolean).length;
}

/**
 * Lọc danh sách món. Tìm theo tên món, tên quán, tên nguyên liệu, không phân biệt dấu (FR-07 AC1).
 * Các điều kiện đều phải thoả (AC2).
 */
export function locMon<T extends MonTomTat>(ds: T[], b: BoLoc): T[] {
  return ds.filter((m) => {
    if (b.loai && m.loai !== b.loai) return false;
    if (b.cach && m.cach_pha !== b.cach) return false;
    if (b.diem != null && (m.diem == null || m.diem < b.diem)) return false;
    if (b.tu && m.ngay < b.tu) return false;
    if (b.den && m.ngay > b.den) return false;
    if (b.q.trim() && !khopTuKhoa(b.q, m.ten, m.ten_quan, ...m.ten_nguyen_lieu)) return false;
    return true;
  });
}

/** Các khoảng thời gian có sẵn cho ô chọn Thời gian trên máy tính. */
export function khoangThoiGian(bayGio: Date = new Date()): { gt: string; nhan: string; tu: string; den: string }[] {
  const nay = homNay(bayGio);
  return [
    { gt: "", nhan: "Từ trước đến nay", tu: "", den: "" },
    { gt: "7", nhan: "7 ngày qua", tu: congNgay(nay, -6), den: "" },
    { gt: "30", nhan: "30 ngày qua", tu: congNgay(nay, -29), den: "" },
    { gt: "thang", nhan: "Tháng này", tu: `${nay.slice(0, 7)}-01`, den: "" },
    { gt: "nam", nhan: "Năm nay", tu: `${nay.slice(0, 4)}-01-01`, den: "" },
  ];
}
