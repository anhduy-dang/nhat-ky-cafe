"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { luuNguyenLieu, type KetQuaNguyenLieu } from "@/app/nguyen-lieu/hanh-dong";
import { GIOI_HAN, MUC_RANG, NHOM_NGUYEN_LIEU } from "@/lib/danh-muc";
import type { NguyenLieuForm } from "@/lib/nguyen-lieu";

/** Thêm hoặc sửa nguyên liệu (FR-04). Trường riêng của hạt cafe chỉ hiện khi nhóm là Hạt cafe. */
export function FormNguyenLieu({
  cheDo,
  banDau,
  homNay,
  veHref,
}: {
  cheDo: "tao" | "sua";
  banDau: NguyenLieuForm;
  homNay: string;
  veHref: string;
}) {
  const [kq, hanhDong, dangGui] = useActionState<KetQuaNguyenLieu, FormData>(luuNguyenLieu, undefined);
  const [nhom, setNhom] = useState(banDau.nhom);
  const [mucRang, setMucRang] = useState(banDau.mucRang);
  const loi = kq?.loi ?? {};
  const o = (id: string) => ({
    id: `nl-${id}`,
    "aria-invalid": loi[id] ? true : undefined,
    "aria-describedby": loi[id] ? `loi-nl-${id}` : undefined,
  });
  const hienLoi = (id: string) =>
    loi[id] ? (
      <p id={`loi-nl-${id}`} className="loi-o">
        {loi[id]}
      </p>
    ) : null;

  return (
    <form action={hanhDong} className="form-nl" noValidate>
      <input type="hidden" name="id" value={banDau.id} />
      <input type="hidden" name="che_do" value={cheDo} />
      <input type="hidden" name="nhom" value={nhom} />
      <input type="hidden" name="muc_rang" value={nhom === "hat_cafe" ? mucRang : ""} />
      {loi.chung ? (
        <p className="thong-bao-khung" role="alert">
          {loi.chung}
        </p>
      ) : null}

      <div className="o-truong">
        <label htmlFor="nl-ten">Tên</label>
        <input {...o("ten")} name="ten" className="o-nhap" defaultValue={banDau.ten} maxLength={GIOI_HAN.tenNguyenLieu + 10} autoComplete="off" />
        {hienLoi("ten")}
        {kq?.daCo ? (
          <p className="goi-y">
            <Link href={`/nguyen-lieu/${kq.daCo.id}`} className="lien-ket">
              Mở “{kq.daCo.ten}” đã có
            </Link>
          </p>
        ) : null}
      </div>

      <fieldset className="nhom-chon" aria-describedby={loi.nhom ? "loi-nl-nhom" : undefined}>
        <legend>Nhóm</legend>
        <div className="hang-chip">
          {NHOM_NGUYEN_LIEU.map((n) => (
            <button key={n.ma} type="button" className="chip" aria-pressed={nhom === n.ma} onClick={() => setNhom(n.ma)}>
              {n.nhan}
            </button>
          ))}
        </div>
        {hienLoi("nhom")}
      </fieldset>

      <div className="o-truong">
        <label htmlFor="nl-thuongHieu">
          {nhom === "hat_cafe" ? "Nơi rang" : "Thương hiệu"} <span className="nhan-phu">(không bắt buộc)</span>
        </label>
        <input {...o("thuongHieu")} name="thuong_hieu" className="o-nhap" defaultValue={banDau.thuongHieu} autoComplete="off" />
        {hienLoi("thuongHieu")}
      </div>

      {nhom === "hat_cafe" ? (
        <>
          <div className="hai-cot">
            <div className="o-truong">
              <label htmlFor="nl-vungTrong">Vùng trồng</label>
              <input {...o("vungTrong")} name="vung_trong" className="o-nhap" defaultValue={banDau.vungTrong} autoComplete="off" />
              {hienLoi("vungTrong")}
            </div>
            <div className="o-truong">
              <label htmlFor="nl-giongHat">Giống hạt</label>
              <input {...o("giongHat")} name="giong_hat" className="o-nhap" defaultValue={banDau.giongHat} autoComplete="off" />
              {hienLoi("giongHat")}
            </div>
          </div>
          <fieldset className="nhom-chon">
            <legend>Mức rang</legend>
            <div className="hang-chip">
              {MUC_RANG.map((r) => (
                <button
                  key={r.ma}
                  type="button"
                  className="chip"
                  aria-pressed={mucRang === r.ma}
                  onClick={() => setMucRang(mucRang === r.ma ? "" : r.ma)}
                >
                  {r.nhan}
                </button>
              ))}
            </div>
            {hienLoi("mucRang")}
          </fieldset>
          <div className="o-truong">
            <label htmlFor="nl-ngayRang">Ngày rang</label>
            <input {...o("ngayRang")} name="ngay_rang" type="date" className="o-nhap o-ngan" max={homNay} defaultValue={banDau.ngayRang} />
            {hienLoi("ngayRang")}
          </div>
        </>
      ) : null}

      <div className="form-mon-nut">
        <button type="submit" className="nut nut-chinh" disabled={dangGui}>
          {dangGui ? "Đang lưu…" : cheDo === "tao" ? "Thêm nguyên liệu" : "Lưu"}
        </button>
        <Link href={veHref} className="nut nut-chu">
          Huỷ
        </Link>
      </div>
    </form>
  );
}
