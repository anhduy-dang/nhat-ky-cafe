import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { bienConThieu, docMatKhau } from "./env";
import { TEN_COOKIE, phienHopLe } from "./phien";

/** Chặn khi thiếu biến môi trường. Gọi ở đầu mọi trang. */
export function canCauHinh() {
  if (bienConThieu().length > 0) redirect("/chua-cau-hinh");
}

export async function daDangNhap(): Promise<boolean> {
  const c = await cookies();
  return phienHopLe(c.get(TEN_COOKIE)?.value, docMatKhau());
}

/**
 * Kiểm tra ở máy chủ: phải đăng nhập mới đi tiếp.
 * Dùng cho mọi trang, route và server action có dữ liệu.
 */
export async function yeuCauDangNhap(): Promise<void> {
  canCauHinh();
  if (!(await daDangNhap())) redirect("/dang-nhap");
}
