import { DauDonGian, KhungTrang } from "@/components/KhungTrang";
import { SapCo } from "@/components/SapCo";
import { layQuyenChu } from "@/lib/quyen";
import { dangXuat } from "../actions";

export const dynamic = "force-dynamic";

export default async function CaiDatPage() {
  const quyen = await layQuyenChu();
  return (
    <KhungTrang muc="cai-dat" dau={<DauDonGian tieuDe="Cài đặt" />}>
      <SapCo moTa="Thùng rác và xuất dữ liệu sẽ có ở giai đoạn sau.">
        <p className="mo-ta">Đang đăng nhập: {quyen.email}</p>
        <form action={dangXuat}>
          <button type="submit" className="nut nut-vien">
            Đăng xuất
          </button>
        </form>
      </SapCo>
    </KhungTrang>
  );
}
