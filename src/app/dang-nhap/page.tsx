import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { LogoGoogle, Ke } from "@/components/BieuTuong";
import { HinhVe } from "@/components/HinhVe";
import { canCauHinh } from "@/lib/quyen";
import { dangNhapGoogle } from "../actions";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ error?: string; "het-han"?: string }> };

export default async function DangNhapPage({ searchParams }: Props) {
  canCauHinh();
  const sp = await searchParams;
  const hetHan = sp["het-han"] === "1";
  const session = await auth();
  // Đã đăng nhập và phiên còn tốt: vào thẳng thư viện.
  if (session?.user?.email && !session.loi && !hetHan) redirect("/");

  let thongBao: string | null = null;
  if (hetHan || session?.loi) thongBao = "Phiên đăng nhập đã hết hạn. Đăng nhập lại để tiếp tục.";
  else if (sp.error) thongBao = "Đăng nhập chưa thành công. Thử lại nhé.";

  return (
    <main className="dn">
      <div className="vung dn-vung">
        <div className="dn-trai">
          <div className="dn-chu">
            <h1 className="dn-tieu-de">Nhật ký cafe</h1>
            <p className="chu-tay dn-phu-de">Ly nào ngon, ghi lại ly đó.</p>
          </div>
        </div>
        <div className="dn-hinh" aria-hidden="true">
          <div className="dn-ke-hinh">
            <div>
              <HinhVe ten="dang-nhap-moka" />
            </div>
            <div>
              <HinhVe ten="dang-nhap-phin" />
            </div>
            <div>
              <HinhVe ten="dang-nhap-suada" />
            </div>
            <div className="chi-pc">
              <HinhVe ten="dang-nhap-pourover" />
            </div>
          </div>
          <Ke mau="#DCCFAB" />
        </div>
        <div className="dn-trai dn-hanh-dong">
          {thongBao ? (
            <p className="thong-bao" role="alert">
              {thongBao}
            </p>
          ) : null}
          <form action={dangNhapGoogle} style={{ width: "100%" }}>
            <button type="submit" className="nut-google">
              <LogoGoogle />
              Đăng nhập bằng Google
            </button>
          </form>
          <p className="dn-ghi-chu">Đăng nhập bằng tài khoản Google có quyền vào folder ảnh và file Sheet của nhật ký.</p>
        </div>
      </div>
    </main>
  );
}
