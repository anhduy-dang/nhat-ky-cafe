"use server";

import { signIn, signOut } from "@/auth";
import { canCauHinh } from "@/lib/quyen";

export async function dangNhapGoogle() {
  canCauHinh();
  await signIn("google", { redirectTo: "/" });
}

/** Cho người dùng chọn lại tài khoản Google. */
export async function dangNhapTaiKhoanKhac() {
  canCauHinh();
  await signIn("google", { redirectTo: "/" }, { prompt: "select_account consent" });
}

export async function dangXuat() {
  canCauHinh();
  await signOut({ redirectTo: "/dang-nhap" });
}
