import "server-only";
import { del, get, put } from "@vercel/blob";

/** Ảnh đã thu nhỏ ở trình duyệt (BR-09) nên tối đa 2 MB; chừa một chút cho chắc. */
export const ANH_TOI_DA_BYTE = 2.5 * 1024 * 1024;

/** Tệp có đúng là ảnh JPEG không (đọc mấy byte đầu, không tin tên tệp). */
export function laJpeg(b: Uint8Array): boolean {
  return b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
}

/** Lưu một ảnh vào kho Blob ở chế độ riêng tư. Trả về đường dẫn để ghi vào cột anh_ids. */
export async function luuAnh(duLieu: Uint8Array): Promise<string> {
  const duong = `anh/${crypto.randomUUID()}.jpg`;
  await put(duong, Buffer.from(duLieu), {
    access: "private",
    contentType: "image/jpeg",
    addRandomSuffix: false,
  });
  return duong;
}

export async function docAnh(duong: string) {
  return get(duong, { access: "private" });
}

/** Xoá ảnh khỏi kho. Lỗi thì bỏ qua: ảnh thừa không ảnh hưởng nhật ký. */
export async function xoaAnh(cacDuong: string[]): Promise<void> {
  if (cacDuong.length === 0) return;
  try {
    await del(cacDuong);
  } catch {
    // Bỏ qua.
  }
}
