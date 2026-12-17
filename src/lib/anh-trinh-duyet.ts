// Thu nhỏ ảnh ngay trong trình duyệt trước khi gửi (BR-09): cạnh dài tối đa 1.600 px, JPEG, tối đa 2 MB.
// Vẽ lại qua canvas nên dữ liệu kèm ảnh (vị trí GPS, máy chụp) bị bỏ; chiều xoay được giữ đúng.
import { GIOI_HAN } from "./danh-muc";

export const CANH_TOI_DA = 1600;
export const DUNG_LUONG_LUU_TOI_DA = 2 * 1024 * 1024;

const LOAI_NHAN = ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"];

export function loiTepAnh(tep: File): string | null {
  const duoi = tep.name.toLowerCase().split(".").pop() ?? "";
  const dungLoai = LOAI_NHAN.includes(tep.type) || ["jpg", "jpeg", "png", "webp", "heic", "heif"].includes(duoi);
  if (!dungLoai) return "Chỉ nhận ảnh JPG, PNG, WebP hoặc HEIC";
  if (tep.size > GIOI_HAN.anhMB * 1024 * 1024) return `Ảnh tối đa ${GIOI_HAN.anhMB} MB`;
  return null;
}

async function moAnh(tep: File): Promise<{ hinh: CanvasImageSource; rong: number; cao: number; dong: () => void }> {
  try {
    const b = await createImageBitmap(tep, { imageOrientation: "from-image" });
    return { hinh: b, rong: b.width, cao: b.height, dong: () => b.close() };
  } catch {
    // Một số trình duyệt (Safari với HEIC) chỉ đọc được qua thẻ <img>.
    const url = URL.createObjectURL(tep);
    try {
      const img = new Image();
      img.decoding = "async";
      img.src = url;
      await img.decode();
      return { hinh: img, rong: img.naturalWidth, cao: img.naturalHeight, dong: () => URL.revokeObjectURL(url) };
    } catch (e) {
      URL.revokeObjectURL(url);
      throw e;
    }
  }
}

function sangBlob(canvas: HTMLCanvasElement, chatLuong: number): Promise<Blob | null> {
  return new Promise((ok) => canvas.toBlob(ok, "image/jpeg", chatLuong));
}

export async function thuNhoAnh(tep: File): Promise<Blob> {
  const a = await moAnh(tep);
  try {
    if (!a.rong || !a.cao) throw new Error("Ảnh rỗng");
    const ty = Math.min(1, CANH_TOI_DA / Math.max(a.rong, a.cao));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(a.rong * ty));
    canvas.height = Math.max(1, Math.round(a.cao * ty));
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Không vẽ được ảnh");
    ctx.fillStyle = "#ffffff"; // Ảnh PNG trong suốt: nền trắng.
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(a.hinh, 0, 0, canvas.width, canvas.height);
    for (const q of [0.86, 0.78, 0.7, 0.6, 0.5]) {
      const b = await sangBlob(canvas, q);
      if (b && b.size <= DUNG_LUONG_LUU_TOI_DA) return b;
    }
    throw new Error("Ảnh vẫn lớn hơn 2 MB");
  } finally {
    a.dong();
  }
}

/** Gửi một ảnh lên website. Trả về đường dẫn ảnh trong kho. */
export async function taiAnhLen(blob: Blob): Promise<string> {
  const r = await fetch("/api/anh", { method: "POST", body: blob, headers: { "content-type": "image/jpeg" } });
  if (!r.ok) throw new Error(`Tải ảnh lỗi ${r.status}`);
  const j = (await r.json()) as { duong?: string };
  if (!j.duong) throw new Error("Thiếu đường dẫn ảnh");
  return j.duong;
}
