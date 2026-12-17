import { redirect } from "next/navigation";
import { Ke } from "@/components/BieuTuong";
import { HinhVe } from "@/components/HinhVe";
import { canCauHinh, daDangNhap } from "@/lib/quyen";
import { FormDangNhap } from "./FormDangNhap";

export const dynamic = "force-dynamic";

export default async function DangNhapPage() {
  canCauHinh();
  if (await daDangNhap()) redirect("/");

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
          <FormDangNhap />
          <p className="dn-ghi-chu">Nhật ký riêng tư, chỉ người biết mật khẩu vào được.</p>
        </div>
      </div>
    </main>
  );
}
