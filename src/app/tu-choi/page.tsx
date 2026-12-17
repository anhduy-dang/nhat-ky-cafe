import { Ke } from "@/components/BieuTuong";
import { HinhVe } from "@/components/HinhVe";
import { canCauHinh } from "@/lib/quyen";
import { dangNhapTaiKhoanKhac } from "../actions";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ email?: string }> };

export default async function TuChoiPage({ searchParams }: Props) {
  canCauHinh();
  const { email } = await searchParams;
  const emailHienThi = typeof email === "string" ? email.slice(0, 200) : "";
  return (
    <main className="giua">
      <div className="giua-hinh">
        <HinhVe ten="tu-choi" />
        <Ke />
      </div>
      <h1>Tài khoản này không vào được</h1>
      <p className="mo-ta">
        {emailHienThi ? <>Bạn đang dùng {emailHienThi}. </> : null}
        Nhật ký này chỉ mở cho chủ website.
      </p>
      <form action={dangNhapTaiKhoanKhac}>
        <button type="submit" className="nut nut-chinh">
          Dùng tài khoản khác
        </button>
      </form>
    </main>
  );
}
