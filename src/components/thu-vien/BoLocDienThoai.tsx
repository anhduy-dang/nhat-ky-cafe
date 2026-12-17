"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { IconDong } from "../BieuTuong";
import { demMonKhop } from "@/app/mon/hanh-dong";
import { CACH_PHA } from "@/lib/danh-muc";
import { BO_LOC_TRONG, MUC_DIEM, chuoiBoLoc, soLocThem, type BoLoc } from "@/lib/loc-mon";

function Chip({ chon, onClick, children }: { chon: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" className="chip" aria-pressed={chon} onClick={onClick}>
      {children}
    </button>
  );
}

/** Nút Lọc và bảng lọc toàn màn hình trên điện thoại (M1-BoLoc). */
export function BoLocDienThoai({ boLoc, homNay }: { boLoc: BoLoc; homNay: string }) {
  const router = useRouter();
  const hop = useRef<HTMLDialogElement>(null);
  const [nhap, setNhap] = useState<BoLoc>(boLoc);
  const [soKhop, setSoKhop] = useState<number | null>(null);
  const [loiNgay, setLoiNgay] = useState("");
  const dangBat = soLocThem(boLoc);

  useEffect(() => {
    if (!hop.current?.open) return;
    let huy = false;
    const chuoi = chuoiBoLoc(nhap).replace(/^\?/, "");
    demMonKhop(chuoi)
      .then((n) => !huy && setSoKhop(n))
      .catch(() => !huy && setSoKhop(null));
    return () => {
      huy = true;
    };
  }, [nhap]);

  function mo() {
    setNhap(boLoc);
    setLoiNgay("");
    setSoKhop(null);
    hop.current?.showModal();
    // Đếm ngay khi mở.
    demMonKhop(chuoiBoLoc(boLoc).replace(/^\?/, ""))
      .then(setSoKhop)
      .catch(() => setSoKhop(null));
  }

  function apDung() {
    if (nhap.tu && nhap.den && nhap.tu > nhap.den) {
      setLoiNgay("Từ ngày phải trước Đến ngày");
      return;
    }
    hop.current?.close();
    router.push(`/${chuoiBoLoc(nhap)}`, { scroll: false });
  }

  const doi = (moi: Partial<BoLoc>) => setNhap((n) => ({ ...n, ...moi }));

  return (
    <>
      <button type="button" className="nut-loc" onClick={mo} aria-haspopup="dialog">
        Lọc{dangBat ? ` (${dangBat})` : ""}
      </button>
      <dialog ref={hop} className="bang-loc" aria-labelledby="bang-loc-tieu-de">
        <div className="bang-loc-dau">
          <h2 id="bang-loc-tieu-de">Lọc món</h2>
          <button type="button" className="nut-icon nut-icon-sang" aria-label="Đóng" onClick={() => hop.current?.close()}>
            <IconDong />
          </button>
        </div>
        <div className="bang-loc-than">
          <fieldset className="nhom-chon">
            <legend>Loại món</legend>
            <div className="hang-chip">
              <Chip chon={!nhap.loai} onClick={() => doi({ loai: "" })}>
                Tất cả
              </Chip>
              <Chip chon={nhap.loai === "tu_pha"} onClick={() => doi({ loai: "tu_pha" })}>
                Tự pha
              </Chip>
              <Chip chon={nhap.loai === "uong_ngoai"} onClick={() => doi({ loai: "uong_ngoai" })}>
                Uống ngoài
              </Chip>
            </div>
          </fieldset>
          <fieldset className="nhom-chon">
            <legend>Cách pha</legend>
            <div className="hang-chip">
              {CACH_PHA.map((c) => (
                <Chip key={c.ma} chon={nhap.cach === c.ma} onClick={() => doi({ cach: nhap.cach === c.ma ? "" : c.ma })}>
                  {c.nhan}
                </Chip>
              ))}
            </div>
          </fieldset>
          <fieldset className="nhom-chon">
            <legend>Điểm</legend>
            <div className="hang-chip">
              {MUC_DIEM.map((m) => (
                <Chip key={m.gt} chon={nhap.diem === m.gt} onClick={() => doi({ diem: nhap.diem === m.gt ? null : m.gt })}>
                  {m.nhan}
                </Chip>
              ))}
            </div>
          </fieldset>
          <div className="hai-cot">
            <div className="o-truong">
              <label htmlFor="loc-tu">Từ ngày</label>
              <input id="loc-tu" type="date" className="o-nhap" value={nhap.tu} max={homNay} onChange={(e) => doi({ tu: e.target.value })} />
            </div>
            <div className="o-truong">
              <label htmlFor="loc-den">Đến ngày</label>
              <input id="loc-den" type="date" className="o-nhap" value={nhap.den} max={homNay} onChange={(e) => doi({ den: e.target.value })} />
            </div>
          </div>
          {loiNgay ? (
            <p className="loi-o" role="alert">
              {loiNgay}
            </p>
          ) : null}
        </div>
        <div className="bang-loc-chan">
          <button type="button" className="nut nut-chu" onClick={() => setNhap({ ...BO_LOC_TRONG, q: nhap.q })}>
            Xoá bộ lọc
          </button>
          <button type="button" className="nut nut-chinh" onClick={apDung}>
            {soKhop == null ? "Xem món" : `Xem ${soKhop} món`}
          </button>
        </div>
      </dialog>
    </>
  );
}
