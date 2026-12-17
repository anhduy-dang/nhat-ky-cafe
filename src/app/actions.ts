"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { dangBiKhoa, ghiLanSai, khoaTuHeaders, xoaLanSai, THOI_GIAN_KHOA_PHUT } from "@/lib/chong-do";
import { damBaoBangMotLan, layCsdl } from "@/lib/csdl-may-chu";
import { docMatKhau } from "@/lib/env";
import { THOI_HAN_PHIEN_GIAY, TEN_COOKIE, dungMatKhau, taoPhien } from "@/lib/phien";
import { canCauHinh } from "@/lib/quyen";

export type KetQuaDangNhap = { loi: string } | undefined;

export async function dangNhap(_truoc: KetQuaDangNhap, du: FormData): Promise<KetQuaDangNhap> {
  canCauHinh();
  const nhap = String(du.get("mat_khau") ?? "");
  if (!nhap) return { loi: "Nhập mật khẩu để vào nhật ký." };

  await damBaoBangMotLan();
  const csdl = layCsdl();
  const khoa = khoaTuHeaders(await headers());
  if (await dangBiKhoa(csdl, khoa)) {
    return { loi: `Bạn đã nhập sai nhiều lần. Thử lại sau ${THOI_GIAN_KHOA_PHUT} phút.` };
  }

  const matKhau = docMatKhau();
  if (!dungMatKhau(nhap, matKhau)) {
    await ghiLanSai(csdl, khoa);
    return { loi: "Mật khẩu chưa đúng." };
  }

  await xoaLanSai(csdl, khoa);
  (await cookies()).set(TEN_COOKIE, taoPhien(matKhau), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: THOI_HAN_PHIEN_GIAY,
  });
  redirect("/");
}

export async function dangXuat() {
  (await cookies()).delete(TEN_COOKIE);
  redirect("/dang-nhap");
}
