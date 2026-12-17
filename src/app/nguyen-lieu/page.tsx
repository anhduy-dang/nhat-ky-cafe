import Link from "next/link";
import { Suspense } from "react";
import { IconThem, Ke } from "@/components/BieuTuong";
import { HinhVeMon } from "@/components/HinhVe";
import { KhungTrang } from "@/components/KhungTrang";
import { TheNguyenLieu } from "@/components/TheNguyenLieu";
import { OTimMon } from "@/components/thu-vien/OTimMon";
import { damBaoBangMotLan, layCsdl } from "@/lib/csdl-may-chu";
import { NHOM_NGUYEN_LIEU } from "@/lib/danh-muc";
import { khopTuKhoa } from "@/lib/dinh-dang";
import { dsNguyenLieu, type NguyenLieuCoDem } from "@/lib/kho";
import { yeuCauDangNhap } from "@/lib/quyen";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

function TheoNhom({ ds }: { ds: NguyenLieuCoDem[] }) {
  return (
    <div className="nl-cac-nhom">
      {NHOM_NGUYEN_LIEU.map((n) => {
        const trong = ds.filter((x) => x.nhom === n.ma);
        if (trong.length === 0) return null;
        return (
          <section key={n.ma} className="nl-nhom" style={{ "--so": Math.min(trong.length, 3) } as React.CSSProperties}>
            <h2 className="tieu-de-2">{n.nhan}</h2>
            <ul className="ke-nl" role="list">
              {trong.map((nl) => (
                <li key={nl.id}>
                  <TheNguyenLieu nl={nl} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

export default async function NguyenLieuPage({ searchParams }: Props) {
  await yeuCauDangNhap();
  await damBaoBangMotLan();
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.slice(0, 100) : "";
  const xemAn = sp.an === "1";

  const tatCa = await dsNguyenLieu(layCsdl());
  const khop = tatCa.filter((n) => khopTuKhoa(q, n.ten, n.thuong_hieu, n.vung_trong, n.giong_hat));
  const dangDung = khop.filter((n) => n.trang_thai === "dang_dung");
  const daAn = khop.filter((n) => n.trang_thai === "da_an");
  const soAn = tatCa.filter((n) => n.trang_thai === "da_an").length;

  const dau = (
    <div className="vung nl-dau">
      <div className="nl-dau-tren">
        <h1 className="nl-tieu-de">Nguyên liệu</h1>
        <Link href="/nguyen-lieu/them" className="nut nut-sang chi-dt-flex">
          <IconThem size={20} />
          Thêm
        </Link>
      </div>
      {tatCa.length > 0 ? (
        <div className="nl-dau-cong-cu">
          <Suspense>
            <OTimMon nhan="Tìm nguyên liệu" />
          </Suspense>
          <Link href="/nguyen-lieu/them" className="nut nut-sang chi-pc-flex">
            <IconThem size={20} />
            Thêm nguyên liệu
          </Link>
        </div>
      ) : null}
    </div>
  );

  return (
    <KhungTrang muc="nguyen-lieu" dau={dau}>
      {sp.da_xoa ? (
        <div className="vung">
          <p className="bao-nhe" role="status">
            Đã xoá nguyên liệu.
          </p>
        </div>
      ) : null}
      {tatCa.length === 0 ? (
        <div className="vung trong">
          <div className="trong-hinh">
            <HinhVeMon ten="sua-hop" />
            <Ke />
          </div>
          <h2 className="tieu-de-2">Chưa có nguyên liệu nào</h2>
          <p className="mo-ta">Nguyên liệu bạn nhập khi ghi món sẽ tự vào đây.</p>
          <Link href="/nguyen-lieu/them" className="nut nut-chinh">
            Thêm nguyên liệu
          </Link>
        </div>
      ) : dangDung.length === 0 && (!xemAn || daAn.length === 0) ? (
        <div className="vung trong" role="status">
          <div className="trong-hinh">
            <HinhVeMon ten="hat-cafe" />
            <Ke />
          </div>
          <h2 className="tieu-de-2">Không tìm thấy nguyên liệu nào</h2>
          <p className="mo-ta">{q ? `Không có nguyên liệu nào khớp với “${q}”.` : "Mọi nguyên liệu đều đang ẩn."}</p>
          <Link href={q ? "/nguyen-lieu" : "/nguyen-lieu?an=1"} className="nut nut-chinh">
            {q ? "Xoá từ khoá" : "Xem nguyên liệu đã ẩn"}
          </Link>
        </div>
      ) : (
        <div className="vung nl-than">
          {dangDung.length > 0 ? <TheoNhom ds={dangDung} /> : null}
          {xemAn && daAn.length > 0 ? (
            <section className="nl-da-an">
              <h2 className="tieu-de-2">Đã ẩn</h2>
              <p className="goi-y goi-y-to">Không hiện trong gợi ý khi ghi món, nhưng vẫn hiện ở món cũ.</p>
              <TheoNhom ds={daAn} />
            </section>
          ) : null}
          {soAn > 0 ? (
            <p className="goi-y goi-y-to">
              {soAn} nguyên liệu đã ẩn.{" "}
              <Link href={xemAn ? "/nguyen-lieu" : "/nguyen-lieu?an=1"} className="lien-ket">
                {xemAn ? "Thôi xem nguyên liệu đã ẩn" : "Xem nguyên liệu đã ẩn"}
              </Link>
            </p>
          ) : null}
        </div>
      )}
    </KhungTrang>
  );
}
