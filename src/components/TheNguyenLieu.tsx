import Link from "next/link";
import { Ke } from "./BieuTuong";
import { HinhVeMon } from "./HinhVe";
import { hinhChoNguyenLieu } from "@/lib/hinh";
import type { NguyenLieuCoDem } from "@/lib/kho";

/** Thẻ nguyên liệu trên kệ: hình vẽ, tên, số món đã dùng. */
export function TheNguyenLieu({ nl }: { nl: NguyenLieuCoDem }) {
  return (
    <Link href={`/nguyen-lieu/${nl.id}`} className="the-nl">
      <span className="the-nl-hinh">
        <HinhVeMon ten={hinhChoNguyenLieu(nl)} />
      </span>
      <Ke />
      <span className="the-nl-chu">
        <span className="the-nl-ten">{nl.ten}</span>
        <span className="the-nl-phu">{nl.so_mon} món</span>
      </span>
    </Link>
  );
}
