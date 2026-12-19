import Link from "next/link";
import { Suspense } from "react";
import { Ke } from "@/components/BieuTuong";
import { HinhVe, HinhVeMon } from "@/components/HinhVe";
import { KhungTrang } from "@/components/KhungTrang";
import { KeMon } from "@/components/TheMon";
import { BoLocDienThoai } from "@/components/thu-vien/BoLocDienThoai";
import { BoLocMayTinh } from "@/components/thu-vien/BoLocMayTinh";
import { OTimMon } from "@/components/thu-vien/OTimMon";
import { khoiPhuc } from "@/app/mon/hanh-dong";
import { damBaoBangMotLan, layCsdl } from "@/lib/csdl-may-chu";
import { homNay } from "@/lib/dinh-dang";
import { dsMonTomTat, layMon } from "@/lib/kho";
import { chuoiBoLoc, coLoc, docBoLoc, locMon, type BoLoc } from "@/lib/loc-mon";
import { laUuid } from "@/lib/mon";
import { yeuCauDangNhap } from "@/lib/quyen";
import { donThungRacNgam } from "@/lib/thung-rac-may-chu";

export const dynamic = "force-dynamic";

const MOI_LAN = 24;

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

function phuDe(so: number, ngayDau: string | null, nay: string) {
  if (so === 0 || !ngayDau) return "Kệ còn trống";
  const [y, m] = ngayDau.split("-").map(Number);
  const thang = y === Number(nay.slice(0, 4)) ? `tháng ${m}` : `tháng ${m}/${y}`;
  return `${so} ly từ ${thang} đến nay`;
}

function ChipLoai({ boLoc }: { boLoc: BoLoc }) {
  const muc = [
    { loai: "", nhan: "Tất cả" },
    { loai: "tu_pha", nhan: "Tự pha" },
    { loai: "uong_ngoai", nhan: "Uống ngoài" },
  ] as const;
  return (
    <div className="hang-chip" role="group" aria-label="Loại món">
      {muc.map((m) => (
        <Link
          key={m.loai}
          href={`/${chuoiBoLoc({ ...boLoc, loai: m.loai })}`}
          className="chip"
          aria-pressed={boLoc.loai === m.loai}
          scroll={false}
        >
          {m.nhan}
        </Link>
      ))}
    </div>
  );
}

export default async function ThuVienPage({ searchParams }: Props) {
  await yeuCauDangNhap();
  // Lần đầu mở website: tự tạo các bảng dữ liệu còn thiếu.
  await damBaoBangMotLan();
  // Mỗi lần mở website: dọn món đã ở thùng rác đủ 30 ngày (BR-07).
  await donThungRacNgam();
  const sp = await searchParams;
  const csdl = layCsdl();
  const boLoc = docBoLoc(sp);
  const nay = homNay();

  const tatCa = await dsMonTomTat(csdl);
  const ketQua = locMon(tatCa, boLoc);
  const xem = Math.min(Math.max(Number(sp.xem) || MOI_LAN, MOI_LAN), 5000);
  const hien = ketQua.slice(0, xem);
  const conLai = ketQua.length - hien.length;
  const ngayDau = tatCa.length ? tatCa[tatCa.length - 1].ngay : null;
  const phu = phuDe(tatCa.length, ngayDau, nay);

  // Vừa xoá một món: hiện thông báo kèm nút Khôi phục.
  const idXoa = typeof sp.da_xoa === "string" && laUuid(sp.da_xoa) ? sp.da_xoa : null;
  const monXoa = idXoa ? await layMon(csdl, idXoa) : null;

  const dau = (
    <>
      <div className="vung tv-dau-dt">
        <div className="tv-dau-dt-tren">
          <div className="tv-dau-dt-chu">
            <h1 className="tieu-de">Nhật ký cafe</h1>
            <p className="chu-tay phu-de">{phu}</p>
          </div>
          <div className="tv-dau-dt-hinh">
            <HinhVe ten="phin-dau-trang" />
          </div>
        </div>
        {tatCa.length > 0 ? (
          <div className="tv-tim-dt">
            <Suspense>
              <OTimMon />
            </Suspense>
          </div>
        ) : null}
      </div>
      <div className="vung tv-dau-pc">
        <div className="tv-dau-pc-chu">
          <h1>Mỗi ly cafe, một trang nhật ký</h1>
          <p className="chu-tay phu-de">{phu}</p>
          {tatCa.length > 0 ? (
            <div className="tv-dau-pc-tim">
              <Suspense>
                <OTimMon />
              </Suspense>
            </div>
          ) : null}
        </div>
        <div className="tv-dau-pc-hinh" aria-hidden="true">
          <div>
            <HinhVe ten="pc-moka" />
          </div>
          <div>
            <HinhVe ten="pc-phin" />
          </div>
          <div>
            <HinhVe ten="pc-pourover" />
          </div>
        </div>
      </div>
    </>
  );

  const thongBaoXoa =
    monXoa && monXoa.trang_thai === "thung_rac" ? (
      <div className="vung">
        <div className="bao-nhe" role="status">
          <span>Đã chuyển “{monXoa.ten}” vào thùng rác.</span>
          <form action={khoiPhuc}>
            <input type="hidden" name="id" value={monXoa.id} />
            <button type="submit" className="nut-chu-gach">
              Khôi phục
            </button>
          </form>
        </div>
      </div>
    ) : null;

  if (tatCa.length === 0) {
    return (
      <KhungTrang muc="thu-vien" dau={dau}>
        {thongBaoXoa}
        <div className="vung trong">
          <div className="trong-hinh">
            <HinhVe ten="ly-trong" />
            <Ke />
          </div>
          <h2 className="tieu-de-2">Ghi ly cafe đầu tiên</h2>
          <p className="mo-ta">Chụp một tấm ảnh, ghi nguyên liệu rồi chấm điểm. Mất chừng một phút.</p>
          <Link href="/them-mon" className="nut nut-chinh">
            Thêm món
          </Link>
        </div>
      </KhungTrang>
    );
  }

  return (
    <KhungTrang muc="thu-vien" dau={dau}>
      {thongBaoXoa}
      <div className="vung tv-loc">
        <ChipLoai boLoc={boLoc} />
        <div className="chi-dt">
          <BoLocDienThoai boLoc={boLoc} homNay={nay} />
        </div>
        <div className="chi-pc">
          <BoLocMayTinh boLoc={boLoc} homNay={nay} />
        </div>
      </div>

      {ketQua.length === 0 ? (
        <div className="vung trong" role="status">
          <div className="trong-hinh">
            <HinhVeMon ten="hat-cafe" />
            <Ke />
          </div>
          <h2 className="tieu-de-2">Không tìm thấy món nào</h2>
          <p className="mo-ta">
            {boLoc.q.trim()
              ? `Không có món nào khớp với “${boLoc.q.trim()}”. Thử tên khác hoặc xoá bộ lọc.`
              : "Không có món nào khớp bộ lọc này. Thử bỏ bớt điều kiện."}
          </p>
          <Link href="/" className="nut nut-chinh">
            Xoá bộ lọc
          </Link>
        </div>
      ) : (
        <div className="vung tv-ke">
          {coLoc(boLoc) ? (
            <p className="tv-dem" role="status">
              {ketQua.length} món khớp.{" "}
              <Link href="/" className="lien-ket">
                Xoá bộ lọc
              </Link>
            </p>
          ) : null}
          <KeMon ds={hien} />
          {conLai > 0 ? (
            <Link
              href={`/${chuoiBoLoc(boLoc) ? `${chuoiBoLoc(boLoc)}&` : "?"}xem=${xem + MOI_LAN}`}
              className="nut nut-vien tv-xem-them"
              scroll={false}
            >
              Xem thêm {conLai} món
            </Link>
          ) : null}
        </div>
      )}
    </KhungTrang>
  );
}
