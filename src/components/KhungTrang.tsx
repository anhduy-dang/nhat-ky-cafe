import Link from "next/link";
import type { ReactNode } from "react";
import { IconCaiDat, IconNguyenLieu, IconThem, IconThongKe, IconThuVien } from "./BieuTuong";

export type MucNav = "thu-vien" | "nguyen-lieu" | "them-mon" | "thong-ke" | "cai-dat";

const MUC: { id: MucNav; nhan: string; href: string; Icon: typeof IconThuVien }[] = [
  { id: "thu-vien", nhan: "Thư viện", href: "/", Icon: IconThuVien },
  { id: "nguyen-lieu", nhan: "Nguyên liệu", href: "/nguyen-lieu", Icon: IconNguyenLieu },
  { id: "them-mon", nhan: "Thêm món", href: "/them-mon", Icon: IconThem },
  { id: "thong-ke", nhan: "Thống kê", href: "/thong-ke", Icon: IconThongKe },
  { id: "cai-dat", nhan: "Cài đặt", href: "/cai-dat", Icon: IconCaiDat },
];

/**
 * Khung chung cho các trang sau khi đăng nhập:
 * máy tính có thanh điều hướng trên đầu, điện thoại có thanh điều hướng dưới đáy.
 */
export function KhungTrang({ muc, dau, children }: { muc: MucNav; dau: ReactNode; children: ReactNode }) {
  return (
    <div className="khung">
      <header className="dau">
        <div className="vung dau-pc">
          <Link href="/" className="logo-chu">
            Nhật ký cafe
          </Link>
          <nav aria-label="Chính" className="nav-pc">
            {MUC.filter((m) => m.id !== "them-mon").map((m) => (
              <Link key={m.id} href={m.href} aria-current={m.id === muc ? "page" : undefined} className="nav-pc-muc">
                {m.nhan}
              </Link>
            ))}
            <Link href="/them-mon" className="nut nut-sang" aria-current={muc === "them-mon" ? "page" : undefined}>
              <IconThem size={20} />
              Thêm món
            </Link>
          </nav>
        </div>
        {dau}
      </header>
      <main className="than">{children}</main>
      <nav aria-label="Chính" className="nav-dt">
        {MUC.map((m) => {
          const dangO = m.id === muc;
          return (
            <Link
              key={m.id}
              href={m.href}
              aria-current={dangO ? "page" : undefined}
              className={`nav-dt-muc${dangO ? " dang-o" : ""}${m.id === "them-mon" ? " nut-them" : ""}`}
            >
              <span className="nav-dt-icon">
                <m.Icon />
              </span>
              {m.nhan}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

/** Phần đầu trang đơn giản cho các trang chưa làm. */
export function DauDonGian({ tieuDe, phuDe }: { tieuDe: string; phuDe?: string }) {
  return (
    <div className="vung dau-don-gian">
      <h1 className="tieu-de">{tieuDe}</h1>
      {phuDe ? <p className="chu-tay phu-de">{phuDe}</p> : null}
    </div>
  );
}
