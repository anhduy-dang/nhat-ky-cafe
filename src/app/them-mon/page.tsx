import { DauDonGian, KhungTrang } from "@/components/KhungTrang";
import { SapCo } from "@/components/SapCo";
import { layQuyenChu } from "@/lib/quyen";

export const dynamic = "force-dynamic";

export default async function ThemMonPage() {
  await layQuyenChu();
  return (
    <KhungTrang muc="them-mon" dau={<DauDonGian tieuDe="Thêm món" />}>
      <SapCo moTa="Biểu mẫu ghi món tự pha và món uống ngoài sẽ có ở giai đoạn sau." />
    </KhungTrang>
  );
}
