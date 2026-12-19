"use server";

import { redirect } from "next/navigation";
import { xoaAnh } from "@/lib/anh-may-chu";
import { layCsdl } from "@/lib/csdl-may-chu";
import { khoiPhucMon, xoaVinhVien } from "@/lib/kho";
import { laUuid } from "@/lib/mon";
import { yeuCauDangNhap } from "@/lib/quyen";

/** Khôi phục món từ danh sách thùng rác, ở lại trang Cài đặt. */
export async function khoiPhucTuThungRac(du: FormData) {
  await yeuCauDangNhap();
  const id = String(du.get("id") ?? "");
  if (!laUuid(id)) redirect("/cai-dat");
  const ok = await khoiPhucMon(layCsdl(), id);
  redirect(ok ? `/cai-dat?da_khoi_phuc=${id}` : "/cai-dat");
}

/** Xoá vĩnh viễn một món trong thùng rác, kèm ảnh của món. */
export async function xoaVinhVienHanhDong(du: FormData) {
  await yeuCauDangNhap();
  const id = String(du.get("id") ?? "");
  if (!laUuid(id)) redirect("/cai-dat");
  const anh = await xoaVinhVien(layCsdl(), id);
  if (anh) await xoaAnh(anh);
  redirect(anh ? "/cai-dat?da_xoa_han=1" : "/cai-dat");
}
