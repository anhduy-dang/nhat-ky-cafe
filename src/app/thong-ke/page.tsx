import { DauDonGian, KhungTrang } from "@/components/KhungTrang";
import { SapCo } from "@/components/SapCo";
import { layQuyenChu } from "@/lib/quyen";

export const dynamic = "force-dynamic";

export default async function ThongKePage() {
  await layQuyenChu();
  return (
    <KhungTrang muc="thong-ke" dau={<DauDonGian tieuDe="Thống kê" />}>
      <SapCo moTa="Số món, tỷ lệ tự pha và nguyên liệu dùng nhiều nhất sẽ có ở giai đoạn sau." />
    </KhungTrang>
  );
}
