import { notFound, redirect } from "next/navigation";
import { TrangFormMon, duLieuChoForm, monSangNhap } from "@/components/form-mon/trang-form";
import { damBaoBangMotLan, layCsdl } from "@/lib/csdl-may-chu";
import { homNay } from "@/lib/dinh-dang";
import { layMon } from "@/lib/kho";
import { laUuid } from "@/lib/mon";
import { yeuCauDangNhap } from "@/lib/quyen";

export const dynamic = "force-dynamic";

export default async function SuaMonPage({ params }: { params: Promise<{ id: string }> }) {
  await yeuCauDangNhap();
  await damBaoBangMotLan();
  const { id } = await params;
  if (!laUuid(id)) notFound();
  const m = await layMon(layCsdl(), id);
  if (!m) notFound();
  if (m.trang_thai !== "dang_luu") redirect(`/mon/${id}`);
  const { nguyenLieu, tenQuan } = await duLieuChoForm();

  return (
    <TrangFormMon
      tieuDe="Sửa món"
      ve={{ href: `/mon/${m.id}`, nhan: m.ten }}
      muc="thu-vien"
      form={{ cheDo: "sua", banDau: monSangNhap(m), anhCu: m.anh_ids, nguyenLieu, tenQuan, homNay: homNay() }}
    />
  );
}
