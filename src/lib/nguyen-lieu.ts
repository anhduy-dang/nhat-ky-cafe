// Kiểm tra dữ liệu nguyên liệu (BRD mục 7.4, BR-06).
import { GIOI_HAN, MUC_RANG, NHOM_NGUYEN_LIEU, coTrong } from "./danh-muc";
import { gonTen, laNgay, sauHomNay } from "./dinh-dang";
import type { NguyenLieuNhap } from "./kho";
import { laUuid } from "./mon";

export type NguyenLieuForm = {
  id: string;
  ten: string;
  nhom: string;
  thuongHieu: string;
  vungTrong: string;
  giongHat: string;
  mucRang: string;
  ngayRang: string;
};

export const TRUNG_NGUYEN_LIEU = "Đã có nguyên liệu này";

export function kiemTraNguyenLieu(
  vao: NguyenLieuForm,
  bayGio: Date = new Date(),
): { loi: Record<string, string>; duLieu: NguyenLieuNhap | null } {
  const loi: Record<string, string> = {};
  const chu = (s: string, truong: string, nhan: string) => {
    const v = gonTen(s ?? "");
    if (v.length > GIOI_HAN.chuNguyenLieu) loi[truong] = `${nhan} tối đa ${GIOI_HAN.chuNguyenLieu} ký tự`;
    return v || null;
  };

  if (!laUuid(vao.id)) loi.chung = "Biểu mẫu bị lỗi. Tải lại trang rồi thử lại.";
  const ten = gonTen(vao.ten ?? "");
  if (!ten) loi.ten = "Nhập tên nguyên liệu";
  else if (ten.length > GIOI_HAN.tenNguyenLieu) loi.ten = `Tên tối đa ${GIOI_HAN.tenNguyenLieu} ký tự`;
  if (!coTrong(NHOM_NGUYEN_LIEU, vao.nhom)) loi.nhom = "Chọn nhóm";

  const hat = vao.nhom === "hat_cafe";
  const thuongHieu = chu(vao.thuongHieu, "thuongHieu", "Thương hiệu");
  const vungTrong = hat ? chu(vao.vungTrong, "vungTrong", "Vùng trồng") : null;
  const giongHat = hat ? chu(vao.giongHat, "giongHat", "Giống hạt") : null;
  let mucRang: string | null = null;
  let ngayRang: string | null = null;
  if (hat) {
    mucRang = vao.mucRang || null;
    if (mucRang && !coTrong(MUC_RANG, mucRang)) loi.mucRang = "Chọn mức rang trong danh sách";
    ngayRang = vao.ngayRang || null;
    if (ngayRang && !laNgay(ngayRang)) loi.ngayRang = "Ngày không hợp lệ";
    else if (ngayRang && sauHomNay(ngayRang, bayGio)) loi.ngayRang = "Ngày rang không được sau hôm nay";
  }

  if (Object.keys(loi).length) return { loi, duLieu: null };
  return {
    loi,
    duLieu: {
      id: vao.id.toLowerCase(),
      ten,
      nhom: vao.nhom,
      thuong_hieu: thuongHieu,
      vung_trong: vungTrong,
      giong_hat: giongHat,
      muc_rang: mucRang,
      ngay_rang: ngayRang,
    },
  };
}
