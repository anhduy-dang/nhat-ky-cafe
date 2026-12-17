import { TrangFormNguyenLieu } from "@/components/trang-form-nl";
import { damBaoBangMotLan } from "@/lib/csdl-may-chu";
import { coTrong, NHOM_NGUYEN_LIEU } from "@/lib/danh-muc";
import { homNay } from "@/lib/dinh-dang";
import { yeuCauDangNhap } from "@/lib/quyen";

export const dynamic = "force-dynamic";

export default async function ThemNguyenLieuPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await yeuCauDangNhap();
  await damBaoBangMotLan();
  const sp = await searchParams;
  const nhom = typeof sp.nhom === "string" && coTrong(NHOM_NGUYEN_LIEU, sp.nhom) ? sp.nhom : "";
  return (
    <TrangFormNguyenLieu
      tieuDe="Thêm nguyên liệu"
      ve={{ href: "/nguyen-lieu", nhan: "Nguyên liệu" }}
      cheDo="tao"
      homNay={homNay()}
      banDau={{ id: crypto.randomUUID(), ten: "", nhom, thuongHieu: "", vungTrong: "", giongHat: "", mucRang: "", ngayRang: "" }}
    />
  );
}
