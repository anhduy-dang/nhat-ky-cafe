import { NextResponse } from "next/server";
import { ANH_TOI_DA_BYTE, laJpeg, luuAnh } from "@/lib/anh-may-chu";
import { bienConThieu } from "@/lib/env";
import { daDangNhap } from "@/lib/quyen";

export const dynamic = "force-dynamic";

/** Nhận một ảnh JPEG đã thu nhỏ ở trình duyệt, lưu vào kho Blob riêng tư. */
export async function POST(req: Request) {
  if (bienConThieu().length > 0 || !(await daDangNhap())) {
    return NextResponse.json({ loi: "Cần đăng nhập" }, { status: 401 });
  }
  const doDai = Number(req.headers.get("content-length") ?? 0);
  if (doDai > ANH_TOI_DA_BYTE) return NextResponse.json({ loi: "Ảnh quá lớn" }, { status: 413 });

  const duLieu = new Uint8Array(await req.arrayBuffer());
  if (duLieu.length === 0 || duLieu.length > ANH_TOI_DA_BYTE) {
    return NextResponse.json({ loi: "Ảnh quá lớn" }, { status: 413 });
  }
  if (!laJpeg(duLieu)) return NextResponse.json({ loi: "Không phải ảnh JPEG" }, { status: 415 });

  try {
    const duong = await luuAnh(duLieu);
    return NextResponse.json({ duong });
  } catch {
    return NextResponse.json({ loi: "Kho ảnh chưa nhận được ảnh" }, { status: 502 });
  }
}
