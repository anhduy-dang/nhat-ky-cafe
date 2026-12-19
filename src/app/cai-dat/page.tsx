import Link from "next/link";
import { Ke } from "@/components/BieuTuong";
import { HinhVe, HinhVeMon } from "@/components/HinhVe";
import { DauDonGian, KhungTrang } from "@/components/KhungTrang";
import { NutXacNhan } from "@/components/NutXacNhan";
import { damBaoBangMotLan, layCsdl } from "@/lib/csdl-may-chu";
import { cachNgay, homNay } from "@/lib/dinh-dang";
import { hinhChoMon } from "@/lib/hinh";
import { NGAY_GIU_THUNG_RAC, demMonDangLuu, dsThungRac, layMon } from "@/lib/kho";
import { laUuid } from "@/lib/mon";
import { yeuCauDangNhap } from "@/lib/quyen";
import { donThungRacNgam } from "@/lib/thung-rac-may-chu";
import { dangXuat } from "../actions";
import { khoiPhucTuThungRac, xoaVinhVienHanhDong } from "./hanh-dong";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

/** "Còn 25 ngày": xoá ngày 01/12 thì còn tới hết 30/12, mất hẳn 31/12. */
function conLai(ngayXoa: string, nay: string): string {
  const con = NGAY_GIU_THUNG_RAC - cachNgay(ngayXoa, nay);
  if (con <= 1) return "Mất hẳn vào ngày mai";
  return `Còn ${con} ngày`;
}

export default async function CaiDatPage({ searchParams }: Props) {
  await yeuCauDangNhap();
  await damBaoBangMotLan();
  await donThungRacNgam();
  const sp = await searchParams;
  const csdl = layCsdl();
  const nay = homNay();
  const [thungRac, dem] = await Promise.all([dsThungRac(csdl), demMonDangLuu(csdl)]);

  const idKhoiPhuc = typeof sp.da_khoi_phuc === "string" && laUuid(sp.da_khoi_phuc) ? sp.da_khoi_phuc : null;
  const monKhoiPhuc = idKhoiPhuc ? await layMon(csdl, idKhoiPhuc) : null;

  return (
    <KhungTrang muc="cai-dat" dau={<DauDonGian tieuDe="Cài đặt" />}>
      {monKhoiPhuc && monKhoiPhuc.trang_thai === "dang_luu" ? (
        <div className="vung">
          <div className="bao-nhe" role="status">
            <span>Đã khôi phục “{monKhoiPhuc.ten}” về thư viện.</span>
            <Link href={`/mon/${monKhoiPhuc.id}`} className="nut-chu-gach">
              Xem món
            </Link>
          </div>
        </div>
      ) : null}
      {sp.da_xoa_han === "1" ? (
        <div className="vung">
          <div className="bao-nhe" role="status">
            <span>Đã xoá vĩnh viễn một món.</span>
          </div>
        </div>
      ) : null}

      <div className="vung cd-luoi">
        <section className="cd-phan cd-thung-rac" aria-labelledby="cd-thung-rac">
          <h2 id="cd-thung-rac" className="tieu-de-phan">
            Thùng rác
          </h2>
          {thungRac.length === 0 ? (
            <div className="cd-trong">
              <div className="cd-trong-hinh">
                <div className="cd-trong-ly">
                  <HinhVe ten="ly-trong" />
                </div>
                <Ke />
              </div>
              <p className="cd-trong-tieu-de">Thùng rác trống</p>
              <p className="mo-ta">Món đã xoá nằm ở đây {NGAY_GIU_THUNG_RAC} ngày.</p>
            </div>
          ) : (
            <>
              <p className="mo-ta-phan">Món đã xoá nằm ở đây {NGAY_GIU_THUNG_RAC} ngày rồi mất hẳn.</p>
              <ul className="ds-rac">
                {thungRac.map((m) => (
                  <li key={m.id} className="dong-rac">
                    <span className="dong-rac-hinh">
                      <HinhVeMon ten={hinhChoMon(m)} />
                    </span>
                    <span className="dong-rac-chu">
                      <Link href={`/mon/${m.id}`} className="dong-rac-ten">
                        {m.ten}
                      </Link>
                      <span className="dong-rac-phu">{conLai(m.ngay_xoa, nay)}</span>
                    </span>
                    <span className="dong-rac-nut">
                      <form action={khoiPhucTuThungRac}>
                        <input type="hidden" name="id" value={m.id} />
                        <button type="submit" className="nut nut-vien nut-nho">
                          Khôi phục
                        </button>
                      </form>
                      <NutXacNhan
                        id={m.id}
                        nhanNut="Xoá vĩnh viễn"
                        className="nut nut-nho nut-chu-nau"
                        tieuDe={`Xoá vĩnh viễn “${m.ten}”?`}
                        moTa="Món, thành phần và ảnh của món sẽ mất hẳn, không khôi phục được."
                        nhanXacNhan="Xoá vĩnh viễn"
                        hanhDong={xoaVinhVienHanhDong}
                      />
                    </span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>

        <section className="cd-phan cd-sao-luu" aria-labelledby="cd-sao-luu">
          <h2 id="cd-sao-luu" className="tieu-de-phan">
            Sao lưu
          </h2>
          <p className="mo-ta-phan">
            Tải toàn bộ món và nguyên liệu thành tệp CSV, mở được bằng Excel hoặc Google Sheets.
          </p>
          {dem.so > 0 ? (
            <div className="cd-xuat">
              {/* Tải tệp nên dùng thẻ a thường, không qua bộ chuyển trang của Next. */}
              <a href="/api/xuat" download className="nut nut-chinh cd-nut-xuat">
                Xuất dữ liệu
              </a>
              <span className="cd-ghi-chu">
                Tải về một tệp .zip gồm 3 tệp CSV: món, thành phần, nguyên liệu. Ảnh không nằm trong tệp.
              </span>
            </div>
          ) : (
            <div className="cd-xuat">
              <button type="button" className="nut nut-khoa cd-nut-xuat" disabled aria-describedby="cd-chua-co">
                Xuất dữ liệu
              </button>
              <span id="cd-chua-co" className="cd-ghi-chu">
                Chưa có dữ liệu để xuất
              </span>
            </div>
          )}
        </section>

        <section className="cd-phan cd-dang-xuat" aria-labelledby="cd-tai-khoan">
          <h2 id="cd-tai-khoan" className="tieu-de-phan">
            Đăng xuất
          </h2>
          <p className="mo-ta-phan">Thoát khỏi nhật ký trên thiết bị này. Lần sau cần nhập lại mật khẩu.</p>
          <form action={dangXuat}>
            <button type="submit" className="nut nut-vien">
              Đăng xuất
            </button>
          </form>
        </section>
      </div>
    </KhungTrang>
  );
}
