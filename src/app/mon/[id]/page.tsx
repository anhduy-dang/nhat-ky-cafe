/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { notFound } from "next/navigation";
import { IconLui } from "@/components/BieuTuong";
import { DiemHat } from "@/components/Diem";
import { HinhVeMon } from "@/components/HinhVe";
import { KhungTrang } from "@/components/KhungTrang";
import { LyCatLop } from "@/components/LyCatLop";
import { NutXacNhan } from "@/components/NutXacNhan";
import { diaChiAnh } from "@/components/TheMon";
import { khoiPhuc, xoaMonVaoThungRac } from "@/app/mon/hanh-dong";
import { damBaoBangMotLan, layCsdl } from "@/lib/csdl-may-chu";
import { CACH_PHA, CO_XAY, DON_VI, HUONG_VI, NHOM_NGUYEN_LIEU, NONG_LANH, nhanCua } from "@/lib/danh-muc";
import { gia, hienTyLe, ngayCoThu, so, thoiGianDoc, tyLePha } from "@/lib/dinh-dang";
import { hinhChoMon, hinhChoNguyenLieu } from "@/lib/hinh";
import { layMon, type MonDayDu } from "@/lib/kho";
import { tinhLop } from "@/lib/ly-cat-lop";
import { laUuid } from "@/lib/mon";
import { yeuCauDangNhap } from "@/lib/quyen";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/** Lượng cafe để tính tỷ lệ pha: tổng hạt cafe đo bằng g. */
function luongCafe(m: MonDayDu): number | null {
  const hat = m.thanh_phan.filter((t) => t.nhom === "hat_cafe" && t.don_vi === "g" && t.so_luong != null);
  if (hat.length === 0) return null;
  return hat.reduce((s, t) => s + (t.so_luong ?? 0), 0);
}

function phuDe(m: MonDayDu) {
  const ngay = ngayCoThu(m.ngay);
  if (m.loai === "uong_ngoai") return `Uống ở ${m.ten_quan}, ${ngay}`;
  const cach = nhanCua(CACH_PHA, m.cach_pha);
  const bang = m.cach_pha === "khac" ? "Tự pha" : `Tự pha bằng ${cach.toLocaleLowerCase("vi")}`;
  return `${bang}, ${ngay}`;
}

function Chi({ nhan, gt }: { nhan: string; gt: string }) {
  return (
    <div className="chi-so">
      <dt>{nhan}</dt>
      <dd>{gt}</dd>
    </div>
  );
}

export default async function ChiTietMonPage({ params, searchParams }: Props) {
  await yeuCauDangNhap();
  await damBaoBangMotLan();
  const { id } = await params;
  const sp = await searchParams;
  if (!laUuid(id)) notFound();
  const m = await layMon(layCsdl(), id);
  if (!m) notFound();

  const tuPha = m.loai === "tu_pha";
  const trongThungRac = m.trang_thai === "thung_rac";
  const lop = tuPha ? tinhLop(m.thanh_phan, m.nuoc_g) : [];
  const tyLe = tuPha ? hienTyLe(tyLePha(m.nuoc_g, luongCafe(m))) : null;
  const cacBuoc = (m.cac_buoc ?? "")
    .split(/\n+/)
    .map((s) => s.replace(/^\s*(\d+[.)]|[-•*])\s*/, "").trim())
    .filter(Boolean);

  const hinh =
    lop.length > 0 ? (
      <LyCatLop lop={lop} />
    ) : (
      <div className="ct-hinh-ve">
        <HinhVeMon ten={hinhChoMon(m)} nenNau />
      </div>
    );

  const nut = trongThungRac ? null : (
    <div className="ct-nut">
      {tuPha ? (
        <Link href={`/them-mon?pha_lai=${m.id}`} className="nut ct-nut-chinh">
          Pha lại
        </Link>
      ) : null}
      <Link href={`/mon/${m.id}/sua`} className={tuPha ? "nut ct-nut-vien" : "nut ct-nut-chinh"}>
        Sửa
      </Link>
      <NutXacNhan
        id={m.id}
        nhanNut="Xoá"
        className="nut ct-nut-chu"
        tieuDe={`Xoá “${m.ten}”?`}
        moTa="Món sẽ nằm trong thùng rác 30 ngày. Trong thời gian đó bạn vẫn khôi phục được."
        nhanXacNhan="Xoá món"
        hanhDong={xoaMonVaoThungRac}
      />
    </div>
  );

  const dau = (
    <div className="vung ct-dau">
      <div className="ct-dau-chu">
        <Link href="/" className="lien-ket-lui">
          <IconLui />
          Thư viện
        </Link>
        <h1 className="ct-tieu-de">{m.ten}</h1>
        <p className="ct-phu-de">{phuDe(m)}</p>
        <div className="chi-pc">{nut}</div>
      </div>
      <div className="ct-dau-hinh">{hinh}</div>
    </div>
  );

  return (
    <KhungTrang muc="thu-vien" dau={dau}>
      <div className="vung ct-than">
        {trongThungRac ? (
          <div className="bao-nhe" role="status">
            <span>Món này đang ở thùng rác.</span>
            <form action={khoiPhuc}>
              <input type="hidden" name="id" value={m.id} />
              <button type="submit" className="nut-chu-gach">
                Khôi phục
              </button>
            </form>
          </div>
        ) : sp.da_khoi_phuc ? (
          <div className="bao-nhe" role="status">
            Đã đưa món về thư viện.
          </div>
        ) : null}

        <div className="ct-cot">
          {m.diem != null || m.cam_nhan || m.huong_vi.length > 0 ? (
            <section className="ct-cam-nhan" aria-label="Cảm nhận">
              {m.diem != null ? <DiemHat diem={m.diem} /> : null}
              {m.cam_nhan ? <p className="chu-tay ct-loi-ke">{m.cam_nhan}</p> : null}
              {m.huong_vi.length > 0 ? (
                <ul className="nhan-ds" aria-label="Hương vị">
                  {m.huong_vi.map((h) => (
                    <li key={h} className="nhan">
                      {nhanCua(HUONG_VI, h)}
                    </li>
                  ))}
                </ul>
              ) : null}
            </section>
          ) : null}

          <div className="chi-dt">{nut}</div>

          <section className="khoi">
            <h2 className="tieu-de-2">Thành phần</h2>
            {m.thanh_phan.length === 0 ? (
              <p className="mo-ta-nho">Chưa ghi thành phần.</p>
            ) : (
              <ul className="ds-tp" role="list">
                {m.thanh_phan.map((t) => (
                  <li key={t.id}>
                    <Link href={`/nguyen-lieu/${t.nguyen_lieu_id}`} className="dong-tp">
                      <span className="dong-tp-hinh">
                        <HinhVeMon ten={hinhChoNguyenLieu(t)} />
                      </span>
                      <span className="dong-tp-chu">
                        <span className="dong-tp-ten">{t.ten}</span>
                        <span className="dong-tp-phu">
                          {nhanCua(NHOM_NGUYEN_LIEU, t.nhom)}
                          {t.trang_thai_nl === "da_an" ? ", đã ẩn" : ""}
                        </span>
                      </span>
                      <span className="dong-tp-luong">
                        {t.so_luong != null ? `${so(t.so_luong)} ${nhanCua(DON_VI, t.don_vi)}` : "Chưa rõ lượng"}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <div className="ct-cot">
          {tuPha ? (
            <section className="khoi">
              <h2 className="tieu-de-2">Cách pha</h2>
              <dl className="chi-so-luoi">
                {tyLe ? <Chi nhan="Tỷ lệ pha" gt={tyLe} /> : null}
                {m.nuoc_g != null ? <Chi nhan="Nước" gt={`${so(m.nuoc_g)} g`} /> : null}
                {m.nhiet_do_c != null ? <Chi nhan="Nhiệt độ" gt={`${so(m.nhiet_do_c)} °C`} /> : null}
                {m.thoi_gian_giay != null ? <Chi nhan="Thời gian" gt={thoiGianDoc(m.thoi_gian_giay)} /> : null}
                {m.co_xay ? <Chi nhan="Cỡ xay" gt={nhanCua(CO_XAY, m.co_xay)} /> : null}
                {m.nong_lanh ? <Chi nhan="Nóng hay lạnh" gt={nhanCua(NONG_LANH, m.nong_lanh)} /> : null}
                <Chi nhan="Cách pha" gt={nhanCua(CACH_PHA, m.cach_pha)} />
              </dl>
              {cacBuoc.length > 0 ? (
                <ol className="cac-buoc">
                  {cacBuoc.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ol>
              ) : null}
            </section>
          ) : (
            <section className="khoi">
              <h2 className="tieu-de-2">Ở quán</h2>
              <dl className="chi-so-luoi">
                <Chi nhan="Quán" gt={m.ten_quan ?? ""} />
                {m.gia != null ? <Chi nhan="Giá" gt={gia(m.gia)} /> : null}
                {m.nong_lanh ? <Chi nhan="Nóng hay lạnh" gt={nhanCua(NONG_LANH, m.nong_lanh)} /> : null}
              </dl>
            </section>
          )}

          {m.anh_ids.length > 0 ? (
            <section className="khoi">
              <h2 className="tieu-de-2">Ảnh</h2>
              <ul className="luoi-anh" role="list">
                {m.anh_ids.map((a, i) => (
                  <li key={a}>
                    <a href={diaChiAnh(a)} target="_blank" rel="noreferrer" className="o-anh">
                      <img src={diaChiAnh(a)} alt={i === 0 ? `Ảnh bìa của ${m.ten}` : `Ảnh ${i + 1} của ${m.ten}`} loading="lazy" />
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      </div>
    </KhungTrang>
  );
}
