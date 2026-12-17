import { DauDonGian, KhungTrang } from "@/components/KhungTrang";
import { SapCo } from "@/components/SapCo";
import { layQuyenChu } from "@/lib/quyen";

export const dynamic = "force-dynamic";

export default async function NguyenLieuPage() {
  await layQuyenChu();
  return (
    <KhungTrang muc="nguyen-lieu" dau={<DauDonGian tieuDe="Nguyên liệu" />}>
      <SapCo moTa="Danh mục hạt cafe, sữa, siro và topping sẽ có ở giai đoạn sau." />
    </KhungTrang>
  );
}
