// Tính các lớp của hình ly cắt lớp (KY-THUAT: 3 lớp đá, cafe, sữa/khác, cao theo tỷ lệ khối lượng).
import { so } from "./dinh-dang";
import { laDa } from "./hinh";

export type ThanhPhanVe = { ten: string; nhom: string; so_luong: number | null; don_vi: string | null };

export type Lop = { loai: "da" | "cafe" | "sua"; nhan: string; luong: string; ty: number };

const doDuoc = (t: ThanhPhanVe) => t.so_luong != null && t.so_luong > 0 && (t.don_vi === "g" || t.don_vi === "ml");

function cong(ds: ThanhPhanVe[]) {
  return ds.reduce((s, t) => s + (t.so_luong ?? 0), 0);
}

function luong(n: number, ds: ThanhPhanVe[]) {
  const donVi = ds.length && ds.every((t) => t.don_vi === "ml") ? "ml" : "g";
  return `${so(n)} ${donVi}`;
}

/**
 * Các lớp từ dưới lên: sữa/khác, cafe, đá. Lớp nào không có số đo thì bỏ.
 * Lượng cafe là lượng nước hoặc lượng chiết nếu có, không thì là lượng hạt.
 * Không có lớp nào đo được thì trả về mảng rỗng.
 */
export function tinhLop(thanhPhan: ThanhPhanVe[], nuocG: number | null): Lop[] {
  const coSo = thanhPhan.filter(doDuoc);
  const da = coSo.filter((t) => laDa(t));
  const hat = coSo.filter((t) => t.nhom === "hat_cafe");
  const khac = coSo.filter((t) => !laDa(t) && t.nhom !== "hat_cafe");

  const cafeG = nuocG != null && nuocG > 0 ? nuocG : cong(hat);
  const tho: Omit<Lop, "ty">[] = [];
  const kl: number[] = [];

  if (khac.length) {
    const nhan = khac.length === 1 ? khac[0].ten.toLocaleLowerCase("vi") : khac.every((t) => t.nhom === "sua") ? "sữa" : "sữa và khác";
    tho.push({ loai: "sua", nhan, luong: luong(cong(khac), khac) });
    kl.push(cong(khac));
  }
  if (cafeG > 0) {
    tho.push({ loai: "cafe", nhan: "cafe", luong: `${so(cafeG)} g` });
    kl.push(cafeG);
  }
  if (da.length) {
    tho.push({ loai: "da", nhan: "đá", luong: luong(cong(da), da) });
    kl.push(cong(da));
  }
  if (tho.length === 0) return [];

  // Chiều cao theo tỷ lệ khối lượng, mỗi lớp tối thiểu 22% để đọc được chữ.
  const TOI_THIEU = 0.22;
  const tong = kl.reduce((a, b) => a + b, 0);
  let ty = kl.map((k) => k / tong);
  const thieu = ty.map((t) => Math.max(t, TOI_THIEU));
  const du = thieu.reduce((a, b) => a + b, 0) - 1;
  if (du > 0) {
    const coTheBot = thieu.map((t) => Math.max(0, t - TOI_THIEU));
    const tongBot = coTheBot.reduce((a, b) => a + b, 0) || 1;
    ty = thieu.map((t, i) => t - (du * coTheBot[i]) / tongBot);
  }
  return tho.map((l, i) => ({ ...l, ty: ty[i] }));
}
