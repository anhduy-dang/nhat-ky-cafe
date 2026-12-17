// Danh mục có sẵn (BRD mục 7.5) và các danh sách chọn. Cơ sở dữ liệu lưu mã, giao diện hiện nhãn.

export type LuaChon<T extends string = string> = { ma: T; nhan: string };

export const LOAI_MON = [
  { ma: "tu_pha", nhan: "Tự pha" },
  { ma: "uong_ngoai", nhan: "Uống ngoài" },
] as const satisfies readonly LuaChon[];
export type LoaiMon = (typeof LOAI_MON)[number]["ma"];

export const NHOM_NGUYEN_LIEU = [
  { ma: "hat_cafe", nhan: "Hạt cafe" },
  { ma: "sua", nhan: "Sữa" },
  { ma: "siro_duong", nhan: "Siro và đường" },
  { ma: "topping", nhan: "Topping" },
  { ma: "khac", nhan: "Khác" },
] as const satisfies readonly LuaChon[];
export type NhomNguyenLieu = (typeof NHOM_NGUYEN_LIEU)[number]["ma"];

export const CACH_PHA = [
  { ma: "phin", nhan: "Phin" },
  { ma: "espresso", nhan: "Espresso" },
  { ma: "pour_over", nhan: "Pour over" },
  { ma: "french_press", nhan: "French press" },
  { ma: "moka", nhan: "Moka" },
  { ma: "cold_brew", nhan: "Cold brew" },
  { ma: "aeropress", nhan: "Aeropress" },
  { ma: "khac", nhan: "Khác" },
] as const satisfies readonly LuaChon[];
export type CachPha = (typeof CACH_PHA)[number]["ma"];

export const HUONG_VI = [
  { ma: "chocolate", nhan: "Chocolate" },
  { ma: "caramel", nhan: "Caramel" },
  { ma: "ngot", nhan: "Ngọt" },
  { ma: "trai_cay", nhan: "Trái cây" },
  { ma: "hoa", nhan: "Hoa" },
  { ma: "hat", nhan: "Hạt" },
  { ma: "chua", nhan: "Chua" },
  { ma: "dang", nhan: "Đắng" },
  { ma: "gia_vi", nhan: "Gia vị" },
] as const satisfies readonly LuaChon[];
export const SO_HUONG_VI_TOI_DA = 8;

export const NONG_LANH = [
  { ma: "nong", nhan: "Nóng" },
  { ma: "lanh", nhan: "Lạnh" },
] as const satisfies readonly LuaChon[];

export const CO_XAY = [
  { ma: "min", nhan: "Mịn" },
  { ma: "vua_min", nhan: "Vừa mịn" },
  { ma: "vua", nhan: "Vừa" },
  { ma: "tho", nhan: "Thô" },
] as const satisfies readonly LuaChon[];

export const MUC_RANG = [
  { ma: "sang", nhan: "Sáng" },
  { ma: "vua", nhan: "Vừa" },
  { ma: "dam", nhan: "Đậm" },
] as const satisfies readonly LuaChon[];

export const DON_VI = [
  { ma: "g", nhan: "g" },
  { ma: "ml", nhan: "ml" },
  { ma: "vien", nhan: "viên" },
  { ma: "muong", nhan: "muỗng" },
] as const satisfies readonly LuaChon[];
export type DonVi = (typeof DON_VI)[number]["ma"];

/** Nhãn của một mã; không có trong danh sách thì trả về chính mã đó. */
export function nhanCua(ds: readonly LuaChon[], ma: string | null | undefined): string {
  if (!ma) return "";
  return ds.find((x) => x.ma === ma)?.nhan ?? ma;
}

export function coTrong(ds: readonly LuaChon[], ma: unknown): boolean {
  return typeof ma === "string" && ds.some((x) => x.ma === ma);
}

// Giới hạn dữ liệu (BRD mục 7).
export const GIOI_HAN = {
  tenMon: 80,
  tenQuan: 80,
  camNhan: 1000,
  cacBuoc: 2000,
  thanhPhan: 20,
  anh: 5,
  anhMB: 10,
  nuocG: 2000,
  thoiGianGiay: 48 * 3600,
  tenNguyenLieu: 60,
  chuNguyenLieu: 60,
} as const;
