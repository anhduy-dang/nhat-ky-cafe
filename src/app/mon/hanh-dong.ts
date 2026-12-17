"use server";

import { redirect } from "next/navigation";
import { xoaAnh } from "@/lib/anh-may-chu";
import { damBaoBangMotLan, layCsdl } from "@/lib/csdl-may-chu";
import { NHOM_NGUYEN_LIEU, coTrong } from "@/lib/danh-muc";
import { khoiPhucMon, suaMon, taoMon, taoNguyenLieu, xoaMon, dsMonTomTat, type NguyenLieu } from "@/lib/kho";
import { docBoLoc, locMon } from "@/lib/loc-mon";
import { kiemTraMon, laUuid, type LoiMon, type MonNhap } from "@/lib/mon";
import { TRUNG_NGUYEN_LIEU, kiemTraNguyenLieu } from "@/lib/nguyen-lieu";
import { yeuCauDangNhap } from "@/lib/quyen";

export type KetQuaLuuMon = { ok: true; id: string } | { ok: false; loi: LoiMon };

/**
 * Lưu món (FR-01, FR-02, FR-08). Máy chủ kiểm tra lại mọi quy tắc trước khi ghi.
 * Tạo mới dùng mã món do trình duyệt tạo, nên gửi hai lần vẫn chỉ có 1 món.
 */
export async function luuMon(vao: MonNhap, cheDo: "tao" | "sua"): Promise<KetQuaLuuMon> {
  await yeuCauDangNhap();
  await damBaoBangMotLan();
  const { loi, duLieu } = kiemTraMon(vao);
  if (!duLieu) return { ok: false, loi };

  const csdl = layCsdl();
  if (cheDo === "tao") {
    await taoMon(csdl, duLieu);
  } else {
    const kq = await suaMon(csdl, duLieu);
    if (!kq) return { ok: false, loi: { chung: "Món này không còn trong thư viện." } };
    await xoaAnh(kq.anhBo);
  }
  return { ok: true, id: duLieu.id };
}

/** Xoá món vào thùng rác rồi về thư viện, kèm nút Khôi phục. */
export async function xoaMonVaoThungRac(du: FormData) {
  await yeuCauDangNhap();
  const id = String(du.get("id") ?? "");
  if (!laUuid(id)) redirect("/");
  await xoaMon(layCsdl(), id);
  redirect(`/?da_xoa=${id}`);
}

/** Đưa món từ thùng rác về thư viện. */
export async function khoiPhuc(du: FormData) {
  await yeuCauDangNhap();
  const id = String(du.get("id") ?? "");
  if (!laUuid(id)) redirect("/");
  await khoiPhucMon(layCsdl(), id);
  redirect(`/mon/${id}?da_khoi_phuc=1`);
}

export type KetQuaTaoNhanh = { ok: true; nl: NguyenLieu } | { ok: false; loi: string; daCo?: NguyenLieu };

/** Tạo nguyên liệu ngay trong biểu mẫu món (FR-03 AC2). Trùng tên thì đề xuất dùng nguyên liệu đã có. */
export async function taoNguyenLieuNhanh(id: string, ten: string, nhom: string): Promise<KetQuaTaoNhanh> {
  await yeuCauDangNhap();
  await damBaoBangMotLan();
  if (!coTrong(NHOM_NGUYEN_LIEU, nhom)) return { ok: false, loi: "Chọn nhóm" };
  const { loi, duLieu } = kiemTraNguyenLieu({
    id,
    ten,
    nhom,
    thuongHieu: "",
    vungTrong: "",
    giongHat: "",
    mucRang: "",
    ngayRang: "",
  });
  if (!duLieu) return { ok: false, loi: Object.values(loi)[0] ?? "Chưa tạo được" };
  const kq = await taoNguyenLieu(layCsdl(), duLieu);
  if (kq.kq === "trung") return { ok: false, loi: TRUNG_NGUYEN_LIEU, daCo: kq.nl };
  return { ok: true, nl: kq.nl };
}

/** Đếm số món khớp bộ lọc, cho nút "Xem N món" ở bảng lọc trên điện thoại. */
export async function demMonKhop(chuoi: string): Promise<number> {
  await yeuCauDangNhap();
  const ds = await dsMonTomTat(layCsdl());
  return locMon(ds, docBoLoc(new URLSearchParams(chuoi))).length;
}

