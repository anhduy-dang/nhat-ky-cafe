import Link from "next/link";
import { Ke } from "@/components/BieuTuong";
import { DiemNho } from "@/components/Diem";
import { HinhVe, HinhVeMon } from "@/components/HinhVe";
import { KhungTrang } from "@/components/KhungTrang";
import { BieuDoThang } from "@/components/thong-ke/BieuDoThang";
import { damBaoBangMotLan, layCsdl } from "@/lib/csdl-may-chu";
import { nhanCua, LOAI_MON } from "@/lib/danh-muc";
import { homNay, ngayNgan } from "@/lib/dinh-dang";
import { hinhChoMon, hinhChoNguyenLieu } from "@/lib/hinh";
import { dsDungNguyenLieu, dsMonThongKe } from "@/lib/kho";
import { yeuCauDangNhap } from "@/lib/quyen";
import {
  cauTomTat,
  chuoiKhoang,
  docKhoang,
  soLyVe,
  tenKhoang,
  tinhThongKe,
  type KhoangXem,
} from "@/lib/thong-ke";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

/** Ba nút chọn khoảng thời gian: tháng, năm, tất cả. */
function ChonKhoang({ k, nay }: { k: KhoangXem; nay: string }) {
  const namNay = Number(nay.slice(0, 4));
  const thang: KhoangXem = k.kieu === "thang" ? k : { kieu: "thang", nam: namNay, thang: Number(nay.slice(5, 7)) };
  const nam: KhoangXem = { kieu: "nam", nam: k.kieu === "tat_ca" ? namNay : k.nam };
  const muc: { khoang: KhoangXem; nhan: string }[] = [
    { khoang: thang, nhan: thang.nam === namNay ? `Tháng ${thang.thang}` : `Tháng ${thang.thang}/${thang.nam}` },
    { khoang: nam, nhan: `Năm ${nam.kieu === "nam" ? nam.nam : namNay}` },
    { khoang: { kieu: "tat_ca" }, nhan: "Tất cả" },
  ];
  return (
    <nav className="tk-chon" aria-label="Khoảng thời gian">
      {muc.map((m) => (
        <Link
          key={m.nhan}
          href={`/thong-ke?xem=${chuoiKhoang(m.khoang)}`}
          className="tk-chip"
          aria-current={m.khoang.kieu === k.kieu ? "page" : undefined}
          scroll={false}
        >
          {m.nhan}
        </Link>
      ))}
    </nav>
  );
}

function moTaTrong(k: KhoangXem, nay: string): string {
  if (k.kieu === "tat_ca") return "Bạn chưa ghi ly nào. Ghi một ly để bắt đầu.";
  if (k.kieu === "thang" && chuoiKhoang(k) === nay.slice(0, 7)) return "Tháng này bạn chưa ghi ly nào. Ghi một ly để bắt đầu.";
  const ten = tenKhoang(k, nay);
  return `${ten.charAt(0).toUpperCase()}${ten.slice(1)} bạn chưa ghi ly nào.`;
}

export default async function ThongKePage({ searchParams }: Props) {
  await yeuCauDangNhap();
  await damBaoBangMotLan();
  const sp = await searchParams;
  const nay = homNay();
  const k = docKhoang(sp.xem, nay);
  const csdl = layCsdl();
  const [mon, dung] = await Promise.all([dsMonThongKe(csdl), dsDungNguyenLieu(csdl)]);
  const kq = tinhThongKe(mon, dung, k, nay);
  const ly = soLyVe(kq.tuPha, kq.uongNgoai);

  const dau = (
    <div className="vung tk-dau">
      <div className="tk-dau-tren">
        <h1 className="tieu-de tk-tieu-de">Thống kê</h1>
        <ChonKhoang k={k} nay={nay} />
      </div>
      {kq.tong > 0 ? (
        <>
          <p className="tk-cau">{cauTomTat(kq, k, nay)}</p>
          <div className="tk-ly" role="img" aria-label={`${kq.tuPha} ly tự pha, ${kq.uongNgoai} ly uống ngoài`}>
            {Array.from({ length: ly.tuPha }, (_, i) => (
              <div key={`t${i}`}>
                <HinhVeMon ten="phin" nenNau />
              </div>
            ))}
            {Array.from({ length: ly.uongNgoai }, (_, i) => (
              <div key={`u${i}`}>
                <HinhVeMon ten="latte" nenNau />
              </div>
            ))}
          </div>
        </>
      ) : null}
    </div>
  );

  if (kq.tong === 0) {
    return (
      <KhungTrang muc="thong-ke" dau={dau}>
        <div className="vung trong">
          <div className="trong-hinh">
            <HinhVe ten="ly-trong" />
            <Ke />
          </div>
          <h2 className="tieu-de-2">Chưa có dữ liệu</h2>
          <p className="mo-ta">{moTaTrong(k, nay)}</p>
          <Link href="/them-mon" className="nut nut-chinh">
            Thêm món
          </Link>
        </div>
      </KhungTrang>
    );
  }

  return (
    <KhungTrang muc="thong-ke" dau={dau}>
      <div className="vung tk-than">
        <section className="cd-phan" aria-labelledby="tk-theo-thang">
          <h2 id="tk-theo-thang" className="tieu-de-phan">
            Số món theo tháng
          </h2>
          <BieuDoThang cot={kq.theoThang} />
        </section>

        <div className="tk-hai-cot">
          <section className="cd-phan" aria-labelledby="tk-diem-cao">
            <h2 id="tk-diem-cao" className="tieu-de-phan">
              Điểm cao nhất {tenKhoang(k, nay)}
            </h2>
            {kq.diemCao.length === 0 ? (
              <p className="mo-ta-phan">Chưa có món nào được chấm điểm.</p>
            ) : (
              <ol className="tk-ds">
                {kq.diemCao.map((m) => (
                  <li key={m.id}>
                    <Link href={`/mon/${m.id}`} className="dong-tp">
                      <span className="dong-tp-hinh">
                        <HinhVeMon ten={hinhChoMon(m)} />
                      </span>
                      <span className="dong-tp-chu">
                        <span className="dong-tp-ten">{m.ten}</span>
                        <span className="dong-tp-phu">
                          {nhanCua(LOAI_MON, m.loai)}, {ngayNgan(m.ngay)}
                        </span>
                      </span>
                      <span className="dong-tp-luong">
                        <DiemNho diem={m.diem as number} />
                      </span>
                    </Link>
                  </li>
                ))}
              </ol>
            )}
          </section>

          <section className="cd-phan" aria-labelledby="tk-nguyen-lieu">
            <h2 id="tk-nguyen-lieu" className="tieu-de-phan">
              Nguyên liệu dùng nhiều nhất
            </h2>
            {kq.nguyenLieu.length === 0 ? (
              <p className="mo-ta-phan">Các món trong khoảng này chưa ghi nguyên liệu.</p>
            ) : (
              <ol className="tk-ds">
                {kq.nguyenLieu.map((n) => (
                  <li key={n.id}>
                    <Link href={`/nguyen-lieu/${n.id}`} className="dong-tp">
                      <span className="dong-tp-hinh">
                        <HinhVeMon ten={hinhChoNguyenLieu(n)} />
                      </span>
                      <span className="dong-tp-chu">
                        <span className="dong-tp-ten">{n.ten}</span>
                      </span>
                      <span className="dong-tp-luong">{n.so} món</span>
                    </Link>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>
      </div>
    </KhungTrang>
  );
}
