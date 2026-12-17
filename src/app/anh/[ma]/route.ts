import { NextResponse } from "next/server";
import { docAnh } from "@/lib/anh-may-chu";
import { layCsdl } from "@/lib/csdl-may-chu";
import { bienConThieu } from "@/lib/env";
import { anhThuocMon } from "@/lib/kho";
import { laDuongAnh } from "@/lib/mon";
import { daDangNhap } from "@/lib/quyen";

export const dynamic = "force-dynamic";

/**
 * Xem một ảnh của món. Kiểm tra đăng nhập và ảnh có thuộc một món rồi mới lấy từ kho Blob riêng tư.
 * Địa chỉ: /anh/<mã>.jpg
 */
export async function GET(_req: Request, ctx: { params: Promise<{ ma: string }> }) {
  if (bienConThieu().length > 0 || !(await daDangNhap())) {
    return new NextResponse("Cần đăng nhập", { status: 401 });
  }
  const { ma } = await ctx.params;
  const duong = `anh/${ma}`;
  if (!laDuongAnh(duong)) return new NextResponse("Không có ảnh", { status: 404 });
  if (!(await anhThuocMon(layCsdl(), duong))) return new NextResponse("Không có ảnh", { status: 404 });

  const kq = await docAnh(duong).catch(() => null);
  if (!kq || kq.statusCode !== 200) return new NextResponse("Không có ảnh", { status: 404 });

  return new NextResponse(kq.stream, {
    headers: {
      "Content-Type": "image/jpeg",
      // Chỉ trình duyệt này được giữ bản sao, trong 1 giờ.
      "Cache-Control": "private, max-age=3600",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
