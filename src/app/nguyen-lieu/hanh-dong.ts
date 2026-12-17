"use server";

import { redirect } from "next/navigation";
import { damBaoBangMotLan, layCsdl } from "@/lib/csdl-may-chu";
import { datAnNguyenLieu, suaNguyenLieu, taoNguyenLieu, xoaNguyenLieu } from "@/lib/kho";
import { laUuid } from "@/lib/mon";
import { TRUNG_NGUYEN_LIEU, kiemTraNguyenLieu, type NguyenLieuForm } from "@/lib/nguyen-lieu";
import { yeuCauDangNhap } from "@/lib/quyen";

export type KetQuaNguyenLieu = { loi: Record<string, string>; daCo?: { id: string; ten: string } } | undefined;

const docForm = (du: FormData): NguyenLieuForm => ({
  id: String(du.get("id") ?? ""),
  ten: String(du.get("ten") ?? ""),
  nhom: String(du.get("nhom") ?? ""),
  thuongHieu: String(du.get("thuong_hieu") ?? ""),
  vungTrong: String(du.get("vung_trong") ?? ""),
  giongHat: String(du.get("giong_hat") ?? ""),
  mucRang: String(du.get("muc_rang") ?? ""),
  ngayRang: String(du.get("ngay_rang") ?? ""),
});

/** Thêm hoặc sửa nguyên liệu (FR-04). */
export async function luuNguyenLieu(_truoc: KetQuaNguyenLieu, du: FormData): Promise<KetQuaNguyenLieu> {
  await yeuCauDangNhap();
  await damBaoBangMotLan();
  const cheDo = du.get("che_do") === "sua" ? "sua" : "tao";
  const { loi, duLieu } = kiemTraNguyenLieu(docForm(du));
  if (!duLieu) return { loi };
  const csdl = layCsdl();

  if (cheDo === "tao") {
    const kq = await taoNguyenLieu(csdl, duLieu);
    if (kq.kq === "trung") return { loi: { ten: TRUNG_NGUYEN_LIEU }, daCo: { id: kq.nl.id, ten: kq.nl.ten } };
    redirect(`/nguyen-lieu/${duLieu.id}`);
  }

  const kq = await suaNguyenLieu(csdl, duLieu);
  if (!kq) return { loi: { chung: "Nguyên liệu này không còn nữa." } };
  if (kq.kq === "trung") return { loi: { ten: TRUNG_NGUYEN_LIEU }, daCo: { id: kq.nl.id, ten: kq.nl.ten } };
  redirect(`/nguyen-lieu/${duLieu.id}${kq.doiTen && kq.soMon > 0 ? `?doi_ten=${kq.soMon}` : ""}`);
}

/** Ẩn hoặc hiện lại nguyên liệu (BR-05). */
export async function doiAnHien(du: FormData) {
  await yeuCauDangNhap();
  const id = String(du.get("id") ?? "");
  if (!laUuid(id)) redirect("/nguyen-lieu");
  await datAnNguyenLieu(layCsdl(), id, du.get("an") === "1");
  redirect(`/nguyen-lieu/${id}`);
}

/** Xoá nguyên liệu chưa dùng ở món nào. */
export async function xoaNguyenLieuHanhDong(du: FormData) {
  await yeuCauDangNhap();
  const id = String(du.get("id") ?? "");
  if (!laUuid(id)) redirect("/nguyen-lieu");
  const kq = await xoaNguyenLieu(layCsdl(), id);
  if (kq === "dang_dung") redirect(`/nguyen-lieu/${id}?khong_xoa=1`);
  redirect("/nguyen-lieu?da_xoa=1");
}
