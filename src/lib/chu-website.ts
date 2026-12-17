/**
 * Kiểm tra một tài khoản Google có phải chủ website không.
 * Chỉ đúng khi email đã được Google xác minh và trùng OWNER_EMAIL,
 * không phân biệt hoa thường và khoảng trắng hai đầu.
 */
export function laChuWebsite(
  email: string | null | undefined,
  emailDaXacMinh: unknown,
  emailChu: string | null | undefined,
): boolean {
  if (emailDaXacMinh !== true) return false;
  const a = chuanHoaEmail(email);
  const b = chuanHoaEmail(emailChu);
  return a !== "" && b !== "" && a === b;
}

export function chuanHoaEmail(email: string | null | undefined): string {
  return (email ?? "").trim().toLowerCase();
}

/**
 * Quyết định ở bước đăng nhập Google.
 * Trả về true nếu cho tạo phiên; ngược lại trả về đường dẫn màn hình từ chối (không tạo phiên).
 */
export function ketQuaDangNhap(
  profile: { email?: unknown; email_verified?: unknown } | null | undefined,
  emailChu: string | null | undefined,
): true | string {
  const email = typeof profile?.email === "string" ? profile.email : "";
  if (laChuWebsite(email, profile?.email_verified, emailChu)) return true;
  return `/tu-choi?email=${encodeURIComponent(email)}`;
}
