/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { Ke } from "./BieuTuong";
import { DiemNho } from "./Diem";
import { HinhVeMon } from "./HinhVe";
import { CACH_PHA, nhanCua } from "@/lib/danh-muc";
import { ngayNgan } from "@/lib/dinh-dang";
import { hinhChoMon } from "@/lib/hinh";
import type { MonTomTat } from "@/lib/kho";

/** Địa chỉ xem ảnh qua website (đã kiểm tra đăng nhập), từ đường dẫn trong kho: anh/<mã>.jpg */
export const diaChiAnh = (duong: string) => `/${duong}`;

/** Thẻ món trên kệ: ảnh bìa hoặc hình vẽ, tên, loại, ngày, cách pha hoặc quán, điểm. */
export function TheMon({ mon }: { mon: MonTomTat }) {
  const loai = mon.loai === "tu_pha" ? "Tự pha" : "Uống ngoài";
  const phu = mon.loai === "tu_pha" ? nhanCua(CACH_PHA, mon.cach_pha) : mon.ten_quan;
  return (
    <Link href={`/mon/${mon.id}`} className="the-mon">
      <span className="the-mon-hinh">
        {mon.anh_bia ? (
          <img src={diaChiAnh(mon.anh_bia)} alt="" className="the-mon-anh" loading="lazy" decoding="async" />
        ) : (
          <HinhVeMon ten={hinhChoMon(mon)} />
        )}
      </span>
      <Ke />
      <span className="the-mon-chu">
        <span className="the-mon-ten">{mon.ten}</span>
        <span className="the-mon-phu">
          {loai}, {ngayNgan(mon.ngay)}
        </span>
        <span className="the-mon-duoi">
          <span className="the-mon-cach">{phu}</span>
          {mon.diem != null ? <DiemNho diem={mon.diem} /> : null}
        </span>
      </span>
    </Link>
  );
}

export function KeMon({ ds }: { ds: MonTomTat[] }) {
  return (
    <ul className="ke-mon" role="list">
      {ds.map((m) => (
        <li key={m.id}>
          <TheMon mon={m} />
        </li>
      ))}
    </ul>
  );
}
