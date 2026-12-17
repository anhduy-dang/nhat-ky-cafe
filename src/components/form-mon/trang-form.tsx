import Link from "next/link";
import { IconLui } from "../BieuTuong";
import { HinhVeMon } from "../HinhVe";
import { KhungTrang, type MucNav } from "../KhungTrang";
import { FormMon, type FormMonProps } from "./FormMon";
import { layCsdl } from "@/lib/csdl-may-chu";
import { thoiGianNhap, gia as hienGia } from "@/lib/dinh-dang";
import { dsNguyenLieu, dsTenQuan, type MonDayDu } from "@/lib/kho";
import type { MonNhap } from "@/lib/mon";

/** Dữ liệu biểu mẫu từ một món đã lưu (sửa hoặc pha lại). */
export function monSangNhap(m: MonDayDu): MonNhap {
  // Số để sửa: không có dấu chấm ngăn hàng nghìn, dấu phẩy thập phân (1600 → "1600", 4.5 → "4,5").
  const chu = (n: number | null) => (n == null ? "" : String(n).replace(".", ","));
  return {
    id: m.id,
    loai: m.loai,
    ten: m.ten,
    ngay: m.ngay,
    nongLanh: m.nong_lanh ?? "",
    diem: m.diem,
    huongVi: m.huong_vi,
    camNhan: m.cam_nhan ?? "",
    anhIds: m.anh_ids,
    thanhPhan: m.thanh_phan.map((t) => ({
      id: t.id,
      nguyenLieuId: t.nguyen_lieu_id,
      soLuong: chu(t.so_luong),
      donVi: t.don_vi ?? "g",
    })),
    cachPha: m.cach_pha ?? "",
    nuocG: chu(m.nuoc_g),
    nhietDoC: chu(m.nhiet_do_c),
    thoiGian: thoiGianNhap(m.thoi_gian_giay),
    coXay: m.co_xay ?? "",
    cacBuoc: m.cac_buoc ?? "",
    tenQuan: m.ten_quan ?? "",
    gia: m.gia == null ? "" : hienGia(m.gia).replace("đ", ""),
  };
}

export async function duLieuChoForm() {
  const csdl = layCsdl();
  const [nl, quan] = await Promise.all([dsNguyenLieu(csdl), dsTenQuan(csdl)]);
  return {
    nguyenLieu: nl.map((n) => ({ id: n.id, ten: n.ten, nhom: n.nhom, trang_thai: n.trang_thai })),
    tenQuan: quan,
  };
}

/** Khung trang cho biểu mẫu món: đầu trang nâu có nút về, tiêu đề và hình vẽ nhỏ. */
export function TrangFormMon({
  tieuDe,
  ve,
  muc,
  form,
}: {
  tieuDe: string;
  ve: { href: string; nhan: string };
  muc: MucNav;
  form: FormMonProps;
}) {
  const dau = (
    <div className="vung fm-dau">
      <div className="fm-dau-chu">
        <Link href={ve.href} className="lien-ket-lui">
          <IconLui />
          {ve.nhan}
        </Link>
        <h1 className="fm-tieu-de">{tieuDe}</h1>
      </div>
      <div className="fm-dau-hinh" aria-hidden="true">
        <HinhVeMon ten={form.banDau.loai === "tu_pha" ? "suada" : "latte"} nenNau />
      </div>
    </div>
  );
  return (
    <KhungTrang muc={muc} dau={dau}>
      <div className="vung">
        <FormMon {...form} />
      </div>
    </KhungTrang>
  );
}
