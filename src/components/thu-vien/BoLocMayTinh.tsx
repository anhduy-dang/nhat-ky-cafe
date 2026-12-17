"use client";

import { useRouter } from "next/navigation";
import { CACH_PHA } from "@/lib/danh-muc";
import { MUC_DIEM, chuoiBoLoc, khoangThoiGian, type BoLoc } from "@/lib/loc-mon";

/** Ba ô chọn trên máy tính: cách pha, điểm, thời gian. */
export function BoLocMayTinh({ boLoc, homNay }: { boLoc: BoLoc; homNay: string }) {
  const router = useRouter();
  const khoang = khoangThoiGian(new Date(`${homNay}T12:00:00+07:00`));
  const khoangDangChon = khoang.find((k) => k.tu === boLoc.tu && k.den === boLoc.den);
  const di = (moi: Partial<BoLoc>) => router.push(`/${chuoiBoLoc({ ...boLoc, ...moi })}`, { scroll: false });

  return (
    <div className="loc-pc">
      <label className="loc-pc-o">
        Cách pha
        <select value={boLoc.cach} onChange={(e) => di({ cach: e.target.value })}>
          <option value="">Mọi cách</option>
          {CACH_PHA.map((c) => (
            <option key={c.ma} value={c.ma}>
              {c.nhan}
            </option>
          ))}
        </select>
      </label>
      <label className="loc-pc-o">
        Điểm
        <select
          value={boLoc.diem == null ? "" : String(boLoc.diem)}
          onChange={(e) => di({ diem: e.target.value ? Number(e.target.value) : null })}
        >
          <option value="">Mọi mức</option>
          {MUC_DIEM.map((m) => (
            <option key={m.gt} value={String(m.gt)}>
              {m.nhan}
            </option>
          ))}
        </select>
      </label>
      <label className="loc-pc-o">
        Thời gian
        <select
          value={khoangDangChon ? khoangDangChon.gt : "tuy-chon"}
          onChange={(e) => {
            const k = khoang.find((x) => x.gt === e.target.value);
            if (k) di({ tu: k.tu, den: k.den });
          }}
        >
          {khoang.map((k) => (
            <option key={k.gt} value={k.gt}>
              {k.nhan}
            </option>
          ))}
          {!khoangDangChon ? <option value="tuy-chon">Khoảng đã chọn</option> : null}
        </select>
      </label>
    </div>
  );
}
