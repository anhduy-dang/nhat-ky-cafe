"use server";

import { redirect } from "next/navigation";
import { docBien } from "@/lib/env";
import { taoGoogleApi } from "@/lib/google-api";
import { kiemChungGhiAnh } from "@/lib/kho";
import { docKhoCuaChu, layQuyenChu } from "@/lib/quyen";
import { damBaoTrangTinh } from "@/lib/trang-tinh";

/**
 * Access token ngắn hạn cho Google Picker.
 * Chỉ trả về sau khi đã kiểm tra chủ website ở máy chủ. Refresh token không bao giờ rời máy chủ.
 */
export async function layTokenPicker(): Promise<string> {
  const quyen = await layQuyenChu();
  return quyen.accessToken;
}

export type KetQuaHoanTat = { loi: string } | undefined;

/** Kiểm chứng ghi ảnh, tạo trang tính còn thiếu rồi mở thư viện. */
export async function hoanTatKetNoi(): Promise<KetQuaHoanTat> {
  const quyen = await layQuyenChu();
  const folderId = docBien("DRIVE_FOLDER_ID");
  const sheetId = docBien("SHEET_ID");
  const api = taoGoogleApi(quyen.accessToken);

  const kho = await docKhoCuaChu(quyen);
  if (kho.folder !== "da-chon" || kho.sheet !== "da-chon") {
    return { loi: "Cần chọn đủ folder ảnh và file Google Sheet trước." };
  }

  const ghiThu = await kiemChungGhiAnh(api, folderId);
  if (!ghiThu.duoc) {
    console.error(`Kiểm chứng ghi ảnh thất bại, HTTP ${ghiThu.status}`);
    return {
      loi:
        "Google không cho website ghi ảnh vào folder bạn chọn. Website đã dừng ở đây để giữ an toàn. " +
        "Hãy báo lại cho người làm website: phương án dự phòng là để website tự tạo một folder ảnh mới.",
    };
  }
  if (!ghiThu.daXoaAnhThu) {
    console.warn("Đã ghi được ảnh thử nhưng chưa xoá được ảnh thử.");
  }

  try {
    await damBaoTrangTinh(api, sheetId);
  } catch (e) {
    console.error("Tạo trang tính thất bại:", e instanceof Error ? e.message : e);
    return { loi: "Chưa tạo được các trang tính trong file Google Sheet. Thử lại sau ít phút." };
  }

  redirect("/");
}
