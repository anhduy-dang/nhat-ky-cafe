import { notFound } from "next/navigation";
import { TrangFormMon, duLieuChoForm, monSangNhap } from "@/components/form-mon/trang-form";
import { damBaoBangMotLan, layCsdl } from "@/lib/csdl-may-chu";
import { homNay } from "@/lib/dinh-dang";
import { layMon } from "@/lib/kho";
import { laUuid, type MonNhap } from "@/lib/mon";
import { yeuCauDangNhap } from "@/lib/quyen";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function ThemMonPage({ searchParams }: Props) {
  await yeuCauDangNhap();
  await damBaoBangMotLan();
  const sp = await searchParams;
  const nay = homNay();
  const { nguyenLieu, tenQuan } = await duLieuChoForm();

  // Mã món tạo sẵn: bấm Lưu hai lần vẫn chỉ có 1 món.
  const id = crypto.randomUUID();
  let banDau: MonNhap = {
    id,
    loai: sp.loai === "uong_ngoai" ? "uong_ngoai" : "tu_pha",
    ten: "",
    ngay: nay,
    nongLanh: "",
    diem: null,
    huongVi: [],
    camNhan: "",
    anhIds: [],
    thanhPhan: [],
    cachPha: "",
    nuocG: "",
    nhietDoC: "",
    thoiGian: "",
    coXay: "",
    cacBuoc: "",
    tenQuan: "",
    gia: "",
  };
  let tieuDe = "Thêm món";
  let ve = { href: "/", nhan: "Thư viện" };

  // Pha lại (FR-10): chép thành phần và cách pha; ngày là hôm nay; ảnh, điểm, cảm nhận để trống.
  const phaLai = typeof sp.pha_lai === "string" ? sp.pha_lai : "";
  if (phaLai) {
    if (!laUuid(phaLai)) notFound();
    const cu = await layMon(layCsdl(), phaLai);
    if (!cu || cu.loai !== "tu_pha") notFound();
    const chep = monSangNhap(cu);
    banDau = {
      ...chep,
      id,
      ngay: nay,
      diem: null,
      huongVi: [],
      camNhan: "",
      anhIds: [],
      thanhPhan: chep.thanhPhan.map((t) => ({ ...t, id: crypto.randomUUID() })),
    };
    tieuDe = "Pha lại";
    ve = { href: `/mon/${cu.id}`, nhan: cu.ten };
  }

  return (
    <TrangFormMon
      tieuDe={tieuDe}
      ve={ve}
      muc="them-mon"
      form={{ cheDo: "tao", banDau, anhCu: [], nguyenLieu, tenQuan, homNay: nay }}
    />
  );
}
