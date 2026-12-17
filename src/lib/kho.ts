import { LoiGoogle, type GoogleApi } from "./google-api";
import { docTrangCoSan, trangConThieu, type TenTrang } from "./trang-tinh";

// "Kho" là folder ảnh và file Google Sheet trên Drive của chủ website.

export type TrangThaiMuc = "da-chon" | "chua-chon" | "sai-loai" | "loi";

export type TrangThaiKho = {
  folder: TrangThaiMuc;
  sheet: TrangThaiMuc;
  trangThieu: TenTrang[];
  sanSang: boolean;
};

const DRIVE = "https://www.googleapis.com/drive/v3/files";
const MIME_FOLDER = "application/vnd.google-apps.folder";
const MIME_SHEET = "application/vnd.google-apps.spreadsheet";

type FileDrive = { id?: string; mimeType?: string; trashed?: boolean };

async function kiemTraMuc(api: GoogleApi, id: string, mimeCanCo: string): Promise<TrangThaiMuc> {
  try {
    const f = await api.json<FileDrive>(
      `${DRIVE}/${encodeURIComponent(id)}?fields=id,mimeType,trashed&supportsAllDrives=true`,
    );
    if (f.trashed) return "chua-chon";
    if (f.mimeType !== mimeCanCo) return "sai-loai";
    return "da-chon";
  } catch (e) {
    // 401: token không còn hợp lệ, cần đăng nhập lại.
    if (e instanceof LoiGoogle && e.status === 401) throw e;
    // 404: website chưa được chọn mục này qua Picker, hoặc mục đã bị xoá.
    // 403: mất quyền. Cả hai đều cần chọn lại.
    if (e instanceof LoiGoogle && (e.status === 404 || e.status === 403)) return "chua-chon";
    return "loi";
  }
}

/** Gọi thử API để biết folder và file Sheet đã được chọn và còn dùng được không. */
export async function docTrangThaiKho(api: GoogleApi, folderId: string, sheetId: string): Promise<TrangThaiKho> {
  const [folder, sheet] = await Promise.all([
    kiemTraMuc(api, folderId, MIME_FOLDER),
    kiemTraMuc(api, sheetId, MIME_SHEET),
  ]);
  let trangThieu: TenTrang[] = [];
  let sheetCuoi = sheet;
  if (sheet === "da-chon") {
    try {
      trangThieu = trangConThieu(await docTrangCoSan(api, sheetId));
    } catch (e) {
      if (e instanceof LoiGoogle && e.status === 401) throw e;
      sheetCuoi = e instanceof LoiGoogle && (e.status === 404 || e.status === 403) ? "chua-chon" : "loi";
    }
  }
  return {
    folder,
    sheet: sheetCuoi,
    trangThieu,
    sanSang: folder === "da-chon" && sheetCuoi === "da-chon" && trangThieu.length === 0,
  };
}

// Ảnh PNG 1×1 điểm ảnh, màu trắng ngà.
const ANH_THU = Uint8Array.from(
  atob(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGP4/+8/AAX+Av6nNYGEAAAAAElFTkSuQmCC",
  ),
  (c) => c.charCodeAt(0),
);

export type KetQuaKiemChung = { duoc: true; daXoaAnhThu: boolean } | { duoc: false; status: number };

/**
 * Kiểm chứng sớm: tạo một ảnh nhỏ trong folder rồi xoá ảnh đó.
 * Nếu Google từ chối thì trả về duoc: false để báo chủ dự án.
 */
export async function kiemChungGhiAnh(api: GoogleApi, folderId: string): Promise<KetQuaKiemChung> {
  const ranh = `nhatkycafe${Date.now()}`;
  const metadata = JSON.stringify({ name: "kiem-tra-nhat-ky-cafe.png", parents: [folderId] });
  const body = new Blob([
    `--${ranh}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${metadata}\r\n`,
    `--${ranh}\r\nContent-Type: image/png\r\n\r\n`,
    ANH_THU,
    `\r\n--${ranh}--`,
  ]);
  let idAnh: string | undefined;
  try {
    const f = await api.json<FileDrive>(
      "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id&supportsAllDrives=true",
      { method: "POST", headers: { "Content-Type": `multipart/related; boundary=${ranh}` }, body },
    );
    idAnh = f.id;
  } catch (e) {
    return { duoc: false, status: e instanceof LoiGoogle ? e.status : 0 };
  }
  if (!idAnh) return { duoc: false, status: 0 };
  try {
    await api.goi(`${DRIVE}/${encodeURIComponent(idAnh)}?supportsAllDrives=true`, { method: "DELETE" });
    return { duoc: true, daXoaAnhThu: true };
  } catch {
    return { duoc: true, daXoaAnhThu: false };
  }
}
