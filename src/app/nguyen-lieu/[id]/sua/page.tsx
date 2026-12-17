import { notFound } from "next/navigation";
import { TrangFormNguyenLieu } from "@/components/trang-form-nl";
import { damBaoBangMotLan, layCsdl } from "@/lib/csdl-may-chu";
import { homNay } from "@/lib/dinh-dang";
import { layNguyenLieu } from "@/lib/kho";
import { laUuid } from "@/lib/mon";
import { yeuCauDangNhap } from "@/lib/quyen";

export const dynamic = "force-dynamic";

export default async function SuaNguyenLieuPage({ params }: { params: Promise<{ id: string }> }) {
  await yeuCauDangNhap();
  await damBaoBangMotLan();
  const { id } = await params;
  if (!laUuid(id)) notFound();
  const nl = await layNguyenLieu(layCsdl(), id);
  if (!nl) notFound();
  return (
    <TrangFormNguyenLieu
      tieuDe="Sửa nguyên liệu"
      ve={{ href: `/nguyen-lieu/${nl.id}`, nhan: nl.ten }}
      cheDo="sua"
      homNay={homNay()}
      banDau={{
        id: nl.id,
        ten: nl.ten,
        nhom: nl.nhom,
        thuongHieu: nl.thuong_hieu ?? "",
        vungTrong: nl.vung_trong ?? "",
        giongHat: nl.giong_hat ?? "",
        mucRang: nl.muc_rang ?? "",
        ngayRang: nl.ngay_rang ?? "",
      }}
    />
  );
}
