import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getToken } from "next-auth/jwt";
import { auth } from "@/auth";
import { laChuWebsite } from "./chu-website";
import { bienConThieu, docBien } from "./env";
import { LoiGoogle, taoGoogleApi } from "./google-api";
import { lamMoiToken, tokenDaHetHan } from "./google-token";
import { docTrangThaiKho, type TrangThaiKho } from "./kho";

export type QuyenChu = { email: string; accessToken: string; thieuQuyenDrive: boolean };

/** Chặn khi thiếu biến môi trường. Gọi ở đầu mọi trang. */
export function canCauHinh() {
  if (bienConThieu().length > 0) redirect("/chua-cau-hinh");
}

async function docTokenGoogle() {
  const h = await headers();
  const secret = docBien("AUTH_SECRET");
  // Trên HTTPS cookie có tiền tố __Secure-, khi chạy thử ở máy thì không.
  for (const secureCookie of [true, false]) {
    const token = await getToken({ req: { headers: h }, secret, secureCookie });
    if (token) return token;
  }
  return null;
}

/**
 * Kiểm tra ở máy chủ: phải là chủ website mới đi tiếp.
 * Dùng cho mọi trang, route và server action có dữ liệu.
 */
export async function layQuyenChu(): Promise<QuyenChu> {
  canCauHinh();
  const session = await auth();
  const email = session?.user?.email;
  if (!email) redirect("/dang-nhap");
  // Phiên chỉ được tạo cho email đã xác minh (xem auth.ts). Ở đây kiểm tra lại OWNER_EMAIL
  // phòng khi biến môi trường đã đổi sau lúc đăng nhập.
  if (!laChuWebsite(email, true, docBien("OWNER_EMAIL"))) {
    redirect(`/tu-choi?email=${encodeURIComponent(email)}`);
  }
  if (session.loi === "het-han") redirect("/dang-nhap?het-han=1");

  const token = await docTokenGoogle();
  if (!token?.accessToken) redirect("/dang-nhap?het-han=1");
  let accessToken = token.accessToken;
  if (tokenDaHetHan(token.hetHanLuc)) {
    if (!token.refreshToken) redirect("/dang-nhap?het-han=1");
    try {
      accessToken = (await lamMoiToken(token.refreshToken)).accessToken;
    } catch {
      redirect("/dang-nhap?het-han=1");
    }
  }
  return { email, accessToken, thieuQuyenDrive: token.thieuQuyenDrive === true };
}

/** Đọc trạng thái folder ảnh và file Sheet. Token bị Google từ chối thì đưa về đăng nhập. */
export async function docKhoCuaChu(quyen: QuyenChu): Promise<TrangThaiKho> {
  try {
    return await docTrangThaiKho(taoGoogleApi(quyen.accessToken), docBien("DRIVE_FOLDER_ID"), docBien("SHEET_ID"));
  } catch (e) {
    if (e instanceof LoiGoogle && e.status === 401) redirect("/dang-nhap?het-han=1");
    throw e;
  }
}
