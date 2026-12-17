import type { Csdl } from "./csdl";

// Tạm khoá đăng nhập khi nhập sai mật khẩu nhiều lần, để chống dò mật khẩu.
export const SO_LAN_SAI_TOI_DA = 5;
export const THOI_GIAN_KHOA_PHUT = 15;

/** Có đang bị tạm khoá không (đã sai đủ số lần trong 15 phút gần nhất). */
export async function dangBiKhoa(csdl: Csdl, khoa: string, bayGio = new Date()): Promise<boolean> {
  const rows = await csdl.query<{ so: string | number }>(
    `SELECT count(*) AS so FROM lan_nhap_sai WHERE khoa = $1 AND luc > $2::timestamptz - make_interval(mins => $3)`,
    [khoa, bayGio.toISOString(), THOI_GIAN_KHOA_PHUT],
  );
  return Number(rows[0]?.so ?? 0) >= SO_LAN_SAI_TOI_DA;
}

export async function ghiLanSai(csdl: Csdl, khoa: string, bayGio = new Date()): Promise<void> {
  await csdl.query(`INSERT INTO lan_nhap_sai (khoa, luc) VALUES ($1, $2)`, [khoa, bayGio.toISOString()]);
  // Dọn bản ghi cũ hơn một ngày để bảng không phình ra.
  await csdl.query(`DELETE FROM lan_nhap_sai WHERE luc < $1::timestamptz - interval '1 day'`, [bayGio.toISOString()]);
}

/** Đăng nhập đúng thì xoá các lần sai trước đó. */
export async function xoaLanSai(csdl: Csdl, khoa: string): Promise<void> {
  await csdl.query(`DELETE FROM lan_nhap_sai WHERE khoa = $1`, [khoa]);
}

/** Khoá theo địa chỉ IP người gửi; Vercel đặt IP thật ở đầu x-forwarded-for. */
export function khoaTuHeaders(h: Headers): string {
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "khong-ro";
  return `ip:${ip}`;
}
