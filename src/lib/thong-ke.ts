// Tính các chỉ số thống kê ở mục 9 của BRD (FR-11). Hàm thuần, không gọi cơ sở dữ liệu.

/** Khoảng thời gian đang xem: một tháng, một năm, hoặc toàn bộ. */
export type KhoangXem =
  | { kieu: "thang"; nam: number; thang: number }
  | { kieu: "nam"; nam: number }
  | { kieu: "tat_ca" };

/** Món cần cho thống kê, xếp mới nhất trước (ngày, rồi lúc tạo). */
export type MonThongKe = {
  id: string;
  ten: string;
  loai: "tu_pha" | "uong_ngoai";
  ngay: string;
  diem: number | null;
  cach_pha: string | null;
};

/** Một nguyên liệu có mặt trong một món. */
export type DungNguyenLieu = { mon_id: string; nguyen_lieu_id: string; ten: string; nhom: string };

export type CotThang = { khoa: string; nhan: string; so: number; dam: boolean };
export type NguyenLieuXepHang = { id: string; ten: string; nhom: string; so: number };

export type KetQuaThongKe = {
  tong: number;
  tuPha: number;
  uongNgoai: number;
  /** Phần trăm món tự pha, làm tròn số nguyên. */
  tyLeTuPha: number;
  theoThang: CotThang[];
  diemCao: MonThongKe[];
  nguyenLieu: NguyenLieuXepHang[];
};

const SO_CAO_NHAT = 5;

/** Đọc ?xem=2026-12 (tháng), ?xem=2026 (năm) hoặc ?xem=tat-ca. Sai hoặc trống thì là tháng hiện tại. */
export function docKhoang(xem: unknown, nay: string): KhoangXem {
  const namNay = Number(nay.slice(0, 4));
  const thangNay = Number(nay.slice(5, 7));
  if (xem === "tat-ca") return { kieu: "tat_ca" };
  if (typeof xem === "string") {
    const t = /^(\d{4})-(\d{2})$/.exec(xem);
    if (t) {
      const nam = Number(t[1]);
      const thang = Number(t[2]);
      if (thang >= 1 && thang <= 12 && nam >= 2000 && nam * 12 + thang <= namNay * 12 + thangNay) {
        return { kieu: "thang", nam, thang };
      }
    }
    const n = /^(\d{4})$/.exec(xem);
    if (n && Number(n[1]) >= 2000 && Number(n[1]) <= namNay) return { kieu: "nam", nam: Number(n[1]) };
  }
  return { kieu: "thang", nam: namNay, thang: thangNay };
}

const hai = (n: number) => String(n).padStart(2, "0");

/** Ngược lại với docKhoang: giá trị cho ?xem=. */
export function chuoiKhoang(k: KhoangXem): string {
  if (k.kieu === "tat_ca") return "tat-ca";
  if (k.kieu === "nam") return String(k.nam);
  return `${k.nam}-${hai(k.thang)}`;
}

export function trongKhoang(ngay: string, k: KhoangXem): boolean {
  if (k.kieu === "tat_ca") return true;
  if (k.kieu === "nam") return ngay.slice(0, 4) === String(k.nam);
  return ngay.slice(0, 7) === `${k.nam}-${hai(k.thang)}`;
}

/** "tháng 12", "tháng 11/2025", "năm 2026", "từ trước đến nay". */
export function tenKhoang(k: KhoangXem, nay: string): string {
  if (k.kieu === "tat_ca") return "từ trước đến nay";
  if (k.kieu === "nam") return `năm ${k.nam}`;
  return k.nam === Number(nay.slice(0, 4)) ? `tháng ${k.thang}` : `tháng ${k.thang}/${k.nam}`;
}

/** Câu lớn ở đầu trang, ví dụ "8 ly trong tháng, 63% là tự pha". */
export function cauTomTat(kq: Pick<KetQuaThongKe, "tong" | "tyLeTuPha">, k: KhoangXem, nay: string): string {
  const laThangNay = k.kieu === "thang" && `${k.nam}-${hai(k.thang)}` === nay.slice(0, 7);
  const khi = laThangNay ? "trong tháng" : k.kieu === "tat_ca" ? "từ trước đến nay" : `trong ${tenKhoang(k, nay)}`;
  return `${kq.tong} ly ${khi}, ${kq.tyLeTuPha}% là tự pha`;
}

const soThang = (khoa: string) => Number(khoa.slice(0, 4)) * 12 + Number(khoa.slice(5, 7)) - 1;
const khoaThang = (i: number) => `${Math.floor(i / 12)}-${hai((i % 12) + 1)}`;

/**
 * Các tháng trên biểu đồ cột:
 * - xem tháng: 6 tháng, kết thúc ở tháng đang xem;
 * - xem năm: tháng 1 đến tháng 12 (năm nay thì đến tháng hiện tại);
 * - xem tất cả: từ tháng có món đầu tiên đến tháng hiện tại, tối đa 12 tháng gần nhất, ít nhất 6.
 */
export function cacThang(k: KhoangXem, nay: string, ngayDauTien: string | null): string[] {
  const hienTai = soThang(nay);
  let dau: number;
  let cuoi: number;
  if (k.kieu === "thang") {
    cuoi = k.nam * 12 + k.thang - 1;
    dau = cuoi - 5;
  } else if (k.kieu === "nam") {
    dau = k.nam * 12;
    cuoi = Math.min(dau + 11, hienTai);
  } else {
    cuoi = hienTai;
    const tuMonDau = ngayDauTien ? soThang(ngayDauTien) : cuoi;
    dau = Math.min(Math.max(tuMonDau, cuoi - 11), cuoi - 5);
  }
  const ds: string[] = [];
  for (let i = dau; i <= cuoi; i++) ds.push(khoaThang(i));
  return ds;
}

/** Tính mọi chỉ số cho khoảng đang xem. mon phải xếp mới nhất trước. */
export function tinhThongKe(mon: MonThongKe[], dung: DungNguyenLieu[], k: KhoangXem, nay: string): KetQuaThongKe {
  const trong = mon.filter((m) => trongKhoang(m.ngay, k));
  const tong = trong.length;
  const tuPha = trong.filter((m) => m.loai === "tu_pha").length;

  // Biểu đồ đếm mọi món theo tháng của trường Ngày, không phụ thuộc khoảng đang xem.
  const ngayDauTien = mon.length ? mon.reduce((a, m) => (m.ngay < a ? m.ngay : a), mon[0].ngay) : null;
  const demThang = new Map<string, number>();
  for (const m of mon) demThang.set(m.ngay.slice(0, 7), (demThang.get(m.ngay.slice(0, 7)) ?? 0) + 1);
  const thangDam = k.kieu === "thang" ? `${k.nam}-${hai(k.thang)}` : nay.slice(0, 7);
  const theoThang = cacThang(k, nay, ngayDauTien).map((khoa) => ({
    khoa,
    nhan: `T${Number(khoa.slice(5, 7))}`,
    so: demThang.get(khoa) ?? 0,
    dam: khoa === thangDam,
  }));

  // Điểm cao nhất: bằng điểm thì món mới hơn đứng trước (sort ổn định giữ thứ tự mới nhất trước).
  const diemCao = trong
    .filter((m) => m.diem != null)
    .sort((a, b) => (b.diem as number) - (a.diem as number))
    .slice(0, SO_CAO_NHAT);

  // Nguyên liệu: đếm số món có nguyên liệu đó (một món dùng 2 lần vẫn tính 1).
  const idTrong = new Set(trong.map((m) => m.id));
  const dem = new Map<string, NguyenLieuXepHang & { monDaDem: Set<string> }>();
  for (const d of dung) {
    if (!idTrong.has(d.mon_id)) continue;
    let x = dem.get(d.nguyen_lieu_id);
    if (!x) {
      x = { id: d.nguyen_lieu_id, ten: d.ten, nhom: d.nhom, so: 0, monDaDem: new Set() };
      dem.set(d.nguyen_lieu_id, x);
    }
    if (!x.monDaDem.has(d.mon_id)) {
      x.monDaDem.add(d.mon_id);
      x.so++;
    }
  }
  const nguyenLieu = [...dem.values()]
    .sort((a, b) => b.so - a.so || a.ten.localeCompare(b.ten, "vi"))
    .slice(0, SO_CAO_NHAT)
    .map(({ id, ten, nhom, so }) => ({ id, ten, nhom, so }));

  return {
    tong,
    tuPha,
    uongNgoai: tong - tuPha,
    tyLeTuPha: tong ? Math.round((tuPha / tong) * 100) : 0,
    theoThang,
    diemCao,
    nguyenLieu,
  };
}

/** Số hình ly ở đầu trang: tối đa 8, chia theo tỷ lệ, mỗi loại có món thì ít nhất 1 ly. */
export function soLyVe(tuPha: number, uongNgoai: number, toiDa = 8): { tuPha: number; uongNgoai: number } {
  const tong = tuPha + uongNgoai;
  if (tong <= toiDa) return { tuPha, uongNgoai };
  let a = Math.round((tuPha / tong) * toiDa);
  if (tuPha > 0) a = Math.max(a, 1);
  if (uongNgoai > 0) a = Math.min(a, toiDa - 1);
  return { tuPha: a, uongNgoai: toiDa - a };
}
