import { damBaoBangMotLan, layCsdl } from "@/lib/csdl-may-chu";
import { taoCsv } from "@/lib/csv";
import { homNay } from "@/lib/dinh-dang";
import { bienConThieu } from "@/lib/env";
import { COT_XUAT_MON, COT_XUAT_NGUYEN_LIEU, COT_XUAT_THANH_PHAN, duLieuXuat } from "@/lib/kho";
import { daDangNhap } from "@/lib/quyen";
import { taoZip } from "@/lib/zip";

export const dynamic = "force-dynamic";

/**
 * Xuất dữ liệu (FR-12): một tệp .zip gồm 3 tệp CSV (món, thành phần, nguyên liệu).
 * Mỗi tệp có BOM UTF-8 để Excel đọc đúng dấu.
 */
export async function GET() {
  if (bienConThieu().length > 0 || !(await daDangNhap())) {
    return new Response("Cần đăng nhập", { status: 401, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  }
  await damBaoBangMotLan();
  const du = await duLieuXuat(layCsdl());
  if (du.mon.length === 0) {
    return new Response("Chưa có dữ liệu để xuất", { status: 409, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  }
  const nay = homNay();
  const zip = taoZip([
    { ten: "mon.csv", noiDung: taoCsv(COT_XUAT_MON, du.mon) },
    { ten: "thanh_phan.csv", noiDung: taoCsv(COT_XUAT_THANH_PHAN, du.thanhPhan) },
    { ten: "nguyen_lieu.csv", noiDung: taoCsv(COT_XUAT_NGUYEN_LIEU, du.nguyenLieu) },
  ]);
  return new Response(Buffer.from(zip), {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="nhat-ky-cafe-${nay}.zip"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
