"use client";

import { useActionState } from "react";
import { dangNhap } from "../actions";

export function FormDangNhap() {
  const [ketQua, guiDi, dangGui] = useActionState(dangNhap, undefined);
  return (
    <form action={guiDi} className="dn-form">
      <label htmlFor="mat_khau" className="dn-nhan">
        Mật khẩu
      </label>
      <input
        id="mat_khau"
        name="mat_khau"
        type="password"
        autoComplete="current-password"
        required
        className="dn-o-nhap"
        aria-invalid={ketQua?.loi ? true : undefined}
        aria-describedby={ketQua?.loi ? "loi-dang-nhap" : undefined}
      />
      {ketQua?.loi ? (
        <p id="loi-dang-nhap" className="thong-bao" role="alert">
          {ketQua.loi}
        </p>
      ) : null}
      <button type="submit" className="nut nut-sang nut-rong dn-nut" disabled={dangGui}>
        {dangGui ? "Đang mở…" : "Vào nhật ký"}
      </button>
    </form>
  );
}
