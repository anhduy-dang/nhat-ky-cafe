import Link from "next/link";
import { redirect } from "next/navigation";
import { IconTim, Ke } from "@/components/BieuTuong";
import { HinhVe } from "@/components/HinhVe";
import { KhungTrang } from "@/components/KhungTrang";
import { docKhoCuaChu, layQuyenChu } from "@/lib/quyen";

export const dynamic = "force-dynamic";

function OTim() {
  return (
    <label className="o-tim">
      <IconTim />
      <input
        type="search"
        aria-label="Tìm món, quán, nguyên liệu"
        placeholder="Tìm món, quán, nguyên liệu"
        disabled
        title="Sắp có"
      />
    </label>
  );
}

export default async function ThuVienPage() {
  const quyen = await layQuyenChu();
  const kho = await docKhoCuaChu(quyen);
  // Chưa chọn nơi lưu, hoặc file Sheet đã bị xoá, mất quyền: quay lại màn hình chọn.
  if (!kho.sanSang) redirect("/ket-noi");

  const dau = (
    <>
      <div className="vung tv-dau-dt">
        <div className="tv-dau-dt-tren">
          <div className="tv-dau-dt-chu">
            <h1 className="tieu-de">Nhật ký cafe</h1>
            <p className="chu-tay phu-de">Kệ còn trống</p>
          </div>
          <div className="tv-dau-dt-hinh">
            <HinhVe ten="phin-dau-trang" />
          </div>
        </div>
        <div className="tv-tim-dt">
          <OTim />
        </div>
      </div>
      <div className="vung tv-dau-pc">
        <div className="tv-dau-pc-chu">
          <h1>Mỗi ly cafe, một trang nhật ký</h1>
          <p className="chu-tay phu-de">Kệ còn trống</p>
          <div className="tv-dau-pc-tim">
            <OTim />
          </div>
        </div>
        <div className="tv-dau-pc-hinh" aria-hidden="true">
          <div>
            <HinhVe ten="pc-moka" />
          </div>
          <div>
            <HinhVe ten="pc-phin" />
          </div>
          <div>
            <HinhVe ten="pc-pourover" />
          </div>
        </div>
      </div>
    </>
  );

  return (
    <KhungTrang muc="thu-vien" dau={dau}>
      <div className="vung trong">
        <div className="trong-hinh">
          <HinhVe ten="ly-trong" />
          <Ke />
        </div>
        <h2 className="tieu-de-2">Ghi ly cafe đầu tiên</h2>
        <p className="mo-ta">Chụp một tấm ảnh, ghi nguyên liệu rồi chấm điểm. Mất chừng một phút.</p>
        <Link href="/them-mon" className="nut nut-chinh">
          Thêm món
        </Link>
      </div>
    </KhungTrang>
  );
}
