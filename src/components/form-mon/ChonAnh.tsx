"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef } from "react";
import { IconDong, IconMayAnh } from "../BieuTuong";
import { GIOI_HAN } from "@/lib/danh-muc";
import { loiTepAnh, taiAnhLen, thuNhoAnh } from "@/lib/anh-trinh-duyet";

export type AnhDangChon = {
  khoa: string;
  trangThai: "dang_tai" | "xong" | "loi";
  duong: string | null;
  xemTruoc: string;
  /** Giữ tệp gốc để bấm Thử lại khi tải lỗi. */
  tep: File | null;
};

/**
 * Chụp hoặc chọn ảnh (FR-05). Mỗi ảnh được thu nhỏ rồi gửi riêng, nên một ảnh lỗi không làm hỏng ảnh khác.
 * Ảnh đầu tiên là ảnh bìa.
 */
export function ChonAnh({
  ds,
  datDs,
  loi,
  datLoi,
}: {
  ds: AnhDangChon[];
  datDs: (f: (cu: AnhDangChon[]) => AnhDangChon[]) => void;
  loi: string;
  datLoi: (s: string) => void;
}) {
  const oTep = useRef<HTMLInputElement>(null);
  const urlDaTao = useRef<Set<string>>(new Set());

  useEffect(() => {
    const ds = urlDaTao.current;
    return () => ds.forEach((u) => URL.revokeObjectURL(u));
  }, []);

  async function xuLy(khoa: string, tep: File) {
    try {
      const blob = await thuNhoAnh(tep);
      const xem = URL.createObjectURL(blob);
      urlDaTao.current.add(xem);
      datDs((cu) => cu.map((a) => (a.khoa === khoa ? { ...a, xemTruoc: xem } : a)));
      const duong = await taiAnhLen(blob);
      datDs((cu) => cu.map((a) => (a.khoa === khoa ? { ...a, trangThai: "xong", duong, tep: null } : a)));
    } catch {
      datDs((cu) => cu.map((a) => (a.khoa === khoa ? { ...a, trangThai: "loi" } : a)));
    }
  }

  function chon(tepMoi: FileList | null) {
    if (!tepMoi || tepMoi.length === 0) return;
    const conCho = GIOI_HAN.anh - ds.length;
    const loiMoi: string[] = [];
    const nhan: AnhDangChon[] = [];
    for (const tep of Array.from(tepMoi)) {
      const l = loiTepAnh(tep);
      if (l) {
        loiMoi.push(l);
        continue;
      }
      if (nhan.length >= conCho) {
        loiMoi.push(`Tối đa ${GIOI_HAN.anh} ảnh`);
        break;
      }
      nhan.push({ khoa: crypto.randomUUID(), trangThai: "dang_tai", duong: null, xemTruoc: "", tep });
    }
    datLoi(Array.from(new Set(loiMoi)).join(". "));
    if (nhan.length) {
      datDs((cu) => [...cu, ...nhan]);
      nhan.forEach((a) => void xuLy(a.khoa, a.tep!));
    }
    if (oTep.current) oTep.current.value = "";
  }

  function thuLai(a: AnhDangChon) {
    if (!a.tep) return;
    datDs((cu) => cu.map((x) => (x.khoa === a.khoa ? { ...x, trangThai: "dang_tai" } : x)));
    void xuLy(a.khoa, a.tep);
  }

  const bo = (khoa: string) => datDs((cu) => cu.filter((a) => a.khoa !== khoa));
  const lamBia = (khoa: string) =>
    datDs((cu) => {
      const a = cu.find((x) => x.khoa === khoa);
      return a ? [a, ...cu.filter((x) => x.khoa !== khoa)] : cu;
    });

  return (
    <div className="chon-anh" id="truong-anh">
      {ds.length > 0 ? (
        <ul className="chon-anh-ds" role="list" aria-label="Ảnh đã chọn">
          {ds.map((a, i) => (
            <li key={a.khoa} className="chon-anh-o" data-trang-thai={a.trangThai}>
              {a.xemTruoc ? <img src={a.xemTruoc} alt={i === 0 ? "Ảnh bìa" : `Ảnh ${i + 1}`} /> : <span className="chon-anh-cho" />}
              {i === 0 ? <span className="chon-anh-bia">Ảnh bìa</span> : null}
              {a.trangThai === "dang_tai" ? <span className="chon-anh-trang">Đang tải…</span> : null}
              {a.trangThai === "loi" ? (
                <span className="chon-anh-trang chon-anh-loi" role="alert">
                  Ảnh này chưa tải lên được
                  {a.tep ? (
                    <button type="button" className="nut-chu-gach" onClick={() => thuLai(a)}>
                      Thử lại
                    </button>
                  ) : null}
                </span>
              ) : null}
              <button type="button" className="chon-anh-bo" aria-label={`Bỏ ảnh ${i + 1}`} onClick={() => bo(a.khoa)}>
                <IconDong size={18} />
              </button>
              {i > 0 && a.trangThai === "xong" ? (
                <button type="button" className="chon-anh-lam-bia" onClick={() => lamBia(a.khoa)}>
                  Làm ảnh bìa
                </button>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
      {ds.length < GIOI_HAN.anh ? (
        <button type="button" className="chon-anh-nut" onClick={() => oTep.current?.click()} aria-describedby="anh-goi-y">
          <IconMayAnh />
          Chụp hoặc chọn ảnh
          <span id="anh-goi-y" className="chon-anh-goi-y">
            Tối đa {GIOI_HAN.anh} ảnh, mỗi ảnh {GIOI_HAN.anhMB} MB
          </span>
        </button>
      ) : null}
      <input
        ref={oTep}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif"
        multiple
        hidden
        onChange={(e) => chon(e.target.files)}
      />
      {loi ? (
        <p className="loi-o" role="alert">
          {loi}
        </p>
      ) : null}
    </div>
  );
}
