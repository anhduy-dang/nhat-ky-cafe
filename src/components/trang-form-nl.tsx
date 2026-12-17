import Link from "next/link";
import { IconLui } from "./BieuTuong";
import { FormNguyenLieu } from "./FormNguyenLieu";
import { KhungTrang } from "./KhungTrang";
import type { NguyenLieuForm } from "@/lib/nguyen-lieu";

export function TrangFormNguyenLieu({
  tieuDe,
  ve,
  cheDo,
  banDau,
  homNay,
}: {
  tieuDe: string;
  ve: { href: string; nhan: string };
  cheDo: "tao" | "sua";
  banDau: NguyenLieuForm;
  homNay: string;
}) {
  const dau = (
    <div className="vung fm-dau">
      <div className="fm-dau-chu">
        <Link href={ve.href} className="lien-ket-lui">
          <IconLui />
          {ve.nhan}
        </Link>
        <h1 className="fm-tieu-de">{tieuDe}</h1>
      </div>
    </div>
  );
  return (
    <KhungTrang muc="nguyen-lieu" dau={dau}>
      <div className="vung">
        <FormNguyenLieu cheDo={cheDo} banDau={banDau} homNay={homNay} veHref={ve.href} />
      </div>
    </KhungTrang>
  );
}
