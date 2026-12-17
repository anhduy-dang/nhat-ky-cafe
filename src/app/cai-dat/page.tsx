import { DauDonGian, KhungTrang } from "@/components/KhungTrang";
import { SapCo } from "@/components/SapCo";
import { yeuCauDangNhap } from "@/lib/quyen";
import { dangXuat } from "../actions";

export const dynamic = "force-dynamic";

export default async function CaiDatPage() {
  await yeuCauDangNhap();
  return (
    <KhungTrang muc="cai-dat" dau={<DauDonGian tieuDe="Cài đặt" />}>
      <SapCo moTa="Thùng rác và xuất dữ liệu sẽ có ở giai đoạn sau.">
        <form action={dangXuat}>
          <button type="submit" className="nut nut-vien">
            Đăng xuất
          </button>
        </form>
      </SapCo>
    </KhungTrang>
  );
}
