// Dữ liệu một món và phép kiểm tra trước khi lưu (BR-01 → BR-04, BR-08, BRD mục 7).
// Dùng chung cho trình duyệt (báo lỗi ngay) và máy chủ (kiểm tra lại trước khi ghi).
import {
  CACH_PHA,
  CO_XAY,
  DON_VI,
  GIOI_HAN,
  HUONG_VI,
  NONG_LANH,
  SO_HUONG_VI_TOI_DA,
  coTrong,
  type LoaiMon,
} from "./danh-muc";
import { docGia, docSo, docThoiGian, gonTen, laNgay, sauHomNay } from "./dinh-dang";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const laUuid = (x: unknown): x is string => typeof x === "string" && UUID.test(x);

/** Đường dẫn ảnh trong kho Blob do website tạo: anh/<uuid>.jpg */
const DUONG_ANH = /^anh\/[0-9a-f-]{36}\.jpg$/;
export const laDuongAnh = (x: unknown): x is string => typeof x === "string" && DUONG_ANH.test(x);

export type ThanhPhanNhap = { id: string; nguyenLieuId: string; soLuong: string; donVi: string };

/** Dữ liệu biểu mẫu như người dùng đang nhập (chữ), gửi lên máy chủ khi bấm Lưu. */
export type MonNhap = {
  id: string;
  loai: LoaiMon;
  ten: string;
  ngay: string;
  nongLanh: string;
  diem: number | null;
  huongVi: string[];
  camNhan: string;
  anhIds: string[];
  thanhPhan: ThanhPhanNhap[];
  cachPha: string;
  nuocG: string;
  nhietDoC: string;
  thoiGian: string;
  coXay: string;
  cacBuoc: string;
  tenQuan: string;
  gia: string;
};

/** Dữ liệu đã kiểm tra, đúng kiểu cột trong bảng mon và thanh_phan. */
export type MonSach = {
  id: string;
  loai: LoaiMon;
  ten: string;
  ngay: string;
  nong_lanh: string | null;
  diem: number | null;
  huong_vi: string[];
  cam_nhan: string | null;
  anh_ids: string[];
  cach_pha: string | null;
  nuoc_g: number | null;
  nhiet_do_c: number | null;
  thoi_gian_giay: number | null;
  co_xay: string | null;
  cac_buoc: string | null;
  ten_quan: string | null;
  gia: number | null;
  thanh_phan: { id: string; nguyen_lieu_id: string; so_luong: number | null; don_vi: string | null; thu_tu: number }[];
};

export type LoiMon = Record<string, string>;

export const THONG_BAO = {
  ten: "Nhập tên món",
  tenDai: `Tên món tối đa ${GIOI_HAN.tenMon} ký tự`,
  ngay: "Chọn ngày",
  ngayTuongLai: "Ngày không được sau hôm nay",
  thanhPhan: "Thêm ít nhất 1 nguyên liệu",
  thanhPhanNhieu: `Tối đa ${GIOI_HAN.thanhPhan} nguyên liệu`,
  soLuong: "Số lượng phải lớn hơn 0",
  cachPha: "Chọn cách pha",
  tenQuan: "Nhập tên quán",
} as const;

const chuHoacNull = (s: string | null | undefined) => {
  const v = (s ?? "").trim();
  return v === "" ? null : v;
};

/** Kiểm tra số lượng một thành phần. Trả về thông báo lỗi hoặc null. */
export function loiSoLuong(chu: string, batBuoc: boolean): string | null {
  const n = docSo(chu);
  if (n == null) return batBuoc ? THONG_BAO.soLuong : null;
  if (!Number.isFinite(n) || n <= 0) return THONG_BAO.soLuong;
  if (n > 100000) return "Số lượng quá lớn";
  return null;
}

/**
 * Kiểm tra dữ liệu món. Có lỗi thì trả về danh sách lỗi theo ô; không lỗi thì trả về dữ liệu sạch.
 * Trường riêng của loại kia bị bỏ (đặt null).
 */
export function kiemTraMon(vao: MonNhap, bayGio: Date = new Date()): { loi: LoiMon; duLieu: MonSach | null } {
  const loi: LoiMon = {};
  const tuPha = vao.loai === "tu_pha";

  if (!laUuid(vao.id)) loi.chung = "Biểu mẫu bị lỗi. Tải lại trang rồi thử lại.";
  if (vao.loai !== "tu_pha" && vao.loai !== "uong_ngoai") loi.chung = "Chọn Tự pha hoặc Uống ngoài";

  const ten = gonTen(vao.ten ?? "");
  if (!ten) loi.ten = THONG_BAO.ten;
  else if (ten.length > GIOI_HAN.tenMon) loi.ten = THONG_BAO.tenDai;

  if (!laNgay(vao.ngay)) loi.ngay = THONG_BAO.ngay;
  else if (sauHomNay(vao.ngay, bayGio)) loi.ngay = THONG_BAO.ngayTuongLai;

  const nongLanh = chuHoacNull(vao.nongLanh);
  if (nongLanh && !coTrong(NONG_LANH, nongLanh)) loi.nongLanh = "Chọn Nóng hoặc Lạnh";

  let diem: number | null = null;
  if (vao.diem != null) {
    const d = Number(vao.diem);
    if (!(d >= 1 && d <= 5) || Math.round(d * 2) !== d * 2) loi.diem = "Điểm từ 1 đến 5, bước 0,5";
    else diem = d;
  }

  const huongVi = Array.from(new Set(vao.huongVi ?? []));
  if (huongVi.some((h) => !coTrong(HUONG_VI, h))) loi.huongVi = "Hương vị không có trong danh mục";
  else if (huongVi.length > SO_HUONG_VI_TOI_DA) loi.huongVi = `Chọn tối đa ${SO_HUONG_VI_TOI_DA} hương vị`;

  const camNhan = chuHoacNull(vao.camNhan);
  if (camNhan && camNhan.length > GIOI_HAN.camNhan) loi.camNhan = `Cảm nhận tối đa ${GIOI_HAN.camNhan} ký tự`;

  const anhIds = vao.anhIds ?? [];
  if (anhIds.length > GIOI_HAN.anh) loi.anh = `Tối đa ${GIOI_HAN.anh} ảnh`;
  else if (!anhIds.every(laDuongAnh) || new Set(anhIds).size !== anhIds.length) loi.anh = "Ảnh không hợp lệ";

  // Thành phần (BR-01, BR-02, mục 7.3).
  const tp = vao.thanhPhan ?? [];
  if (tuPha && tp.length === 0) loi.thanhPhan = THONG_BAO.thanhPhan;
  if (tp.length > GIOI_HAN.thanhPhan) loi.thanhPhan = THONG_BAO.thanhPhanNhieu;
  const nlDaCo = new Set<string>();
  const thanhPhan: MonSach["thanh_phan"] = [];
  tp.forEach((t, i) => {
    if (!laUuid(t.id) || !laUuid(t.nguyenLieuId)) {
      loi.thanhPhan = "Thành phần không hợp lệ";
      return;
    }
    if (nlDaCo.has(t.nguyenLieuId)) loi.thanhPhan = "Mỗi nguyên liệu chỉ thêm một lần";
    nlDaCo.add(t.nguyenLieuId);
    const l = loiSoLuong(t.soLuong, tuPha);
    if (l) loi[`tp:${t.id}`] = l;
    const n = docSo(t.soLuong);
    const coSo = n != null && Number.isFinite(n) && n > 0;
    const donVi = coTrong(DON_VI, t.donVi) ? t.donVi : "g";
    thanhPhan.push({
      id: t.id,
      nguyen_lieu_id: t.nguyenLieuId,
      so_luong: coSo ? Math.round(n * 10) / 10 : null,
      don_vi: coSo ? donVi : null,
      thu_tu: i,
    });
  });

  // Trường riêng: tự pha (mục 7.2).
  let cachPha: string | null = null;
  let nuocG: number | null = null;
  let nhietDoC: number | null = null;
  let thoiGianGiay: number | null = null;
  let coXay: string | null = null;
  let cacBuoc: string | null = null;
  // Trường riêng: uống ngoài.
  let tenQuan: string | null = null;
  let giaTien: number | null = null;

  if (tuPha) {
    cachPha = chuHoacNull(vao.cachPha);
    if (!cachPha || !coTrong(CACH_PHA, cachPha)) loi.cachPha = THONG_BAO.cachPha;

    nuocG = docSo(vao.nuocG);
    if (nuocG != null && !(nuocG > 0 && nuocG <= GIOI_HAN.nuocG)) loi.nuocG = `Lớn hơn 0, tối đa ${GIOI_HAN.nuocG.toLocaleString("vi-VN")} g`;

    nhietDoC = docSo(vao.nhietDoC);
    if (nhietDoC != null && !(nhietDoC >= 0 && nhietDoC <= 100)) loi.nhietDoC = "Từ 0 đến 100 °C";

    thoiGianGiay = docThoiGian(vao.thoiGian);
    if (thoiGianGiay != null && !(thoiGianGiay >= 0 && thoiGianGiay <= GIOI_HAN.thoiGianGiay))
      loi.thoiGian = "Ghi dạng phút:giây, ví dụ 4:30. Tối đa 48 giờ";

    coXay = chuHoacNull(vao.coXay);
    if (coXay && !coTrong(CO_XAY, coXay)) loi.coXay = "Chọn cỡ xay trong danh sách";

    cacBuoc = chuHoacNull(vao.cacBuoc);
    if (cacBuoc && cacBuoc.length > GIOI_HAN.cacBuoc) loi.cacBuoc = `Các bước tối đa ${GIOI_HAN.cacBuoc.toLocaleString("vi-VN")} ký tự`;
  } else {
    tenQuan = gonTen(vao.tenQuan ?? "") || null;
    if (!tenQuan) loi.tenQuan = THONG_BAO.tenQuan;
    else if (tenQuan.length > GIOI_HAN.tenQuan) loi.tenQuan = `Tên quán tối đa ${GIOI_HAN.tenQuan} ký tự`;

    giaTien = docGia(vao.gia);
    if (giaTien != null && !(Number.isSafeInteger(giaTien) && giaTien >= 0 && giaTien < 2_000_000_000))
      loi.gia = "Ghi giá bằng số, ví dụ 55.000";
  }

  if (Object.keys(loi).length > 0) return { loi, duLieu: null };

  return {
    loi,
    duLieu: {
      id: vao.id.toLowerCase(),
      loai: vao.loai,
      ten,
      ngay: vao.ngay,
      nong_lanh: nongLanh,
      diem,
      huong_vi: huongVi,
      cam_nhan: camNhan,
      anh_ids: anhIds,
      cach_pha: cachPha,
      nuoc_g: nuocG,
      nhiet_do_c: nhietDoC,
      thoi_gian_giay: thoiGianGiay,
      co_xay: coXay,
      cac_buoc: cacBuoc,
      ten_quan: tenQuan,
      gia: giaTien,
      thanh_phan: thanhPhan,
    },
  };
}
