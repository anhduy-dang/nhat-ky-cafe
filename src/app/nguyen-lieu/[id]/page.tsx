import Link from "next/link";
import { notFound } from "next/navigation";
import { IconLui } from "@/components/BieuTuong";
import { HinhVeMon } from "@/components/HinhVe";
import { KhungTrang } from "@/components/KhungTrang";
import { NutXacNhan } from "@/components/NutXacNhan";
import { KeMon } from "@/components/TheMon";
import { doiAnHien, xoaNguyenLieuHanhDong } from "@/app/nguyen-lieu/hanh-dong";
import { damBaoBangMotLan, layCsdl } from "@/lib/csdl-may-chu";
import { DON_VI, MUC_RANG, NHOM_NGUYEN_LIEU, nhanCua } from "@/lib/danh-muc";
import { ngayDayDu, ngayNgan, so } from "@/lib/dinh-dang";
import { hinhChoMon, hinhChoNguyenLieu } from "@/lib/hinh";
import { dsMonDungNguyenLieu, layNguyenLieu, nguyenLieuDangDung } from "@/lib/kho";
import { laUuid } from "@/lib/mon";
import { yeuCauDangNhap } from "@/lib/quyen";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const HIEN_TRUOC = 5;

export default async function ChiTietNguyenLieuPage({ params, searchParams }: Props) {
  await yeuCauDangNhap();
  await damBaoBangMotLan();
  const { id } = await params;
  const sp = await searchParams;
  if (!laUuid(id)) notFound();
  const csdl = layCsdl();
  const nl = await layNguyenLieu(csdl, id);
  if (!nl) notFound();
  const [mon, dangDung] = await Promise.all([dsMonDungNguyenLieu(csdl, id), nguyenLieuDangDung(csdl, id)]);

  const hat = nl.nhom === "hat_cafe";
  const an = nl.trang_thai === "da_an";
  const thongTin: { nhan: string; gt: string }[] = hat
    ? [
        { nhan: "Vùng trồng", gt: nl.vung_trong ?? "" },
        { nhan: "Giống hạt", gt: nl.giong_hat ?? "" },
        { nhan: "Mức rang", gt: nhanCua(MUC_RANG, nl.muc_rang) },
        { nhan: "Ngày rang", gt: nl.ngay_rang ? ngayDayDu(nl.ngay_rang) : "" },
        { nhan: "Nơi rang", gt: nl.thuong_hieu ?? "" },
      ]
    : [{ nhan: "Thương hiệu", gt: nl.thuong_hieu ?? "" }];
  const coThongTin = thongTin.filter((t) => t.gt);
  const xemHet = sp.tat_ca === "1";
  const monHien = xemHet ? mon : mon.slice(0, HIEN_TRUOC);

  const nut = (
    <div className="ct-nut">
      <Link href={`/nguyen-lieu/${nl.id}/sua`} className="nut ct-nut-chinh">
        Sửa
      </Link>
      <form action={doiAnHien} className="ct-nut-form">
        <input type="hidden" name="id" value={nl.id} />
        <input type="hidden" name="an" value={an ? "0" : "1"} />
        <button type="submit" className="nut ct-nut-vien">
          {an ? "Hiện lại" : "Ẩn"}
        </button>
      </form>
      {!dangDung ? (
        <NutXacNhan
          id={nl.id}
          nhanNut="Xoá"
          className="nut ct-nut-chu"
          tieuDe={`Xoá “${nl.ten}”?`}
          moTa="Nguyên liệu chưa có trong món nào. Xoá rồi thì không lấy lại được."
          nhanXacNhan="Xoá nguyên liệu"
          hanhDong={xoaNguyenLieuHanhDong}
        />
      ) : null}
    </div>
  );

  const dau = (
    <div className="vung ct-dau nlct-dau">
      <div className="ct-dau-chu">
        <Link href="/nguyen-lieu" className="lien-ket-lui">
          <IconLui />
          Nguyên liệu
        </Link>
        <h1 className="ct-tieu-de">{nl.ten}</h1>
        <p className="ct-phu-de">
          Nhóm {nhanCua(NHOM_NGUYEN_LIEU, nl.nhom)}, {an ? "đã ẩn" : "đang dùng"}
        </p>
        <div className="chi-pc">{nut}</div>
      </div>
      <div className="nlct-dau-hinh" aria-hidden="true">
        <HinhVeMon ten={hinhChoNguyenLieu(nl)} nenNau />
      </div>
    </div>
  );

  return (
    <KhungTrang muc="nguyen-lieu" dau={dau}>
      <div className="vung nlct-than">
        {sp.doi_ten ? (
          <p className="bao-nhe" role="status">
            Đã đổi tên ở {Number(sp.doi_ten) || 0} món.
          </p>
        ) : null}
        {sp.khong_xoa ? (
          <p className="bao-nhe" role="status">
            Nguyên liệu đang có trong món nên chỉ ẩn được, không xoá được.
          </p>
        ) : null}

        <section className="khoi">
          <h2 className="tieu-de-2">Thông tin</h2>
          {coThongTin.length ? (
            <dl className="chi-so-luoi chi-so-luoi-5">
              {coThongTin.map((t) => (
                <div key={t.nhan} className="chi-so">
                  <dt>{t.nhan}</dt>
                  <dd>{t.gt}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="mo-ta-nho">Chưa ghi thông tin thêm.</p>
          )}
        </section>

        <section className="khoi">
          <h2 className="tieu-de-2">{mon.length ? `Đã dùng trong ${mon.length} món` : "Chưa dùng trong món nào"}</h2>
          {mon.length > 0 ? (
            <>
              <ul className="ds-tp chi-dt" role="list">
                {monHien.map((m) => (
                  <li key={m.id}>
                    <Link href={`/mon/${m.id}`} className="dong-tp">
                      <span className="dong-tp-hinh">
                        <HinhVeMon ten={hinhChoMon(m)} />
                      </span>
                      <span className="dong-tp-chu">
                        <span className="dong-tp-ten">{m.ten}</span>
                        <span className="dong-tp-phu">
                          {m.loai === "tu_pha" ? "Tự pha" : "Uống ngoài"}, {ngayNgan(m.ngay)}
                        </span>
                      </span>
                      <span className="dong-tp-luong">
                        {m.so_luong != null ? `${so(m.so_luong)} ${nhanCua(DON_VI, m.don_vi)}` : "Chưa rõ lượng"}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="chi-pc">
                <KeMon ds={monHien} />
              </div>
              {!xemHet && mon.length > HIEN_TRUOC ? (
                <Link href={`/nguyen-lieu/${nl.id}?tat_ca=1`} className="nut nut-vien nut-rong-dt">
                  Xem thêm {mon.length - HIEN_TRUOC} món
                </Link>
              ) : null}
            </>
          ) : null}
        </section>

        <div className="chi-dt">{nut}</div>
        {dangDung ? (
          <p className="goi-y goi-y-to">
            {mon.length > 0
              ? "Nguyên liệu đang có trong món nên chỉ ẩn được, không xoá được."
              : "Nguyên liệu có trong món ở thùng rác nên chỉ ẩn được, không xoá được."}
          </p>
        ) : null}
      </div>
    </KhungTrang>
  );
}
