import { createHash, createHmac, timingSafeEqual } from "node:crypto";

// Phiên đăng nhập lưu trong cookie có chữ ký, không cần lưu ở máy chủ.
// Khoá ký lấy từ mật khẩu: đổi MAT_KHAU thì mọi phiên cũ tự hết hiệu lực.

export const TEN_COOKIE = "nkc_phien";
export const THOI_HAN_PHIEN_GIAY = 30 * 24 * 60 * 60;

function bam(chuoi: string): Buffer {
  return createHash("sha256").update(chuoi, "utf8").digest();
}

/** So mật khẩu mà không lộ thông tin qua thời gian xử lý. */
export function dungMatKhau(nhap: string, matKhau: string): boolean {
  if (!matKhau) return false;
  return timingSafeEqual(bam(nhap), bam(matKhau));
}

function khoaKy(matKhau: string): Buffer {
  return bam(`nhat-ky-cafe:phien:${matKhau}`);
}

function chuKy(hetHan: number, matKhau: string): string {
  return createHmac("sha256", khoaKy(matKhau)).update(`phien.${hetHan}`).digest("base64url");
}

/** Tạo giá trị cookie phiên, hết hạn sau THOI_HAN_PHIEN_GIAY. */
export function taoPhien(matKhau: string, bayGio = Date.now()): string {
  const hetHan = Math.floor(bayGio / 1000) + THOI_HAN_PHIEN_GIAY;
  return `${hetHan}.${chuKy(hetHan, matKhau)}`;
}

/** Phiên hợp lệ khi chữ ký đúng với mật khẩu hiện tại và chưa hết hạn. */
export function phienHopLe(giaTri: string | undefined, matKhau: string, bayGio = Date.now()): boolean {
  if (!giaTri || !matKhau) return false;
  const m = /^(\d{1,12})\.([A-Za-z0-9_-]{43})$/.exec(giaTri);
  if (!m) return false;
  const hetHan = Number(m[1]);
  if (hetHan * 1000 <= bayGio) return false;
  const a = Buffer.from(m[2]);
  const b = Buffer.from(chuKy(hetHan, matKhau));
  return a.length === b.length && timingSafeEqual(a, b);
}
