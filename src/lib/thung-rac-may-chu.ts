import "server-only";
import { xoaAnh } from "./anh-may-chu";
import { layCsdl } from "./csdl-may-chu";
import { homNay } from "./dinh-dang";
import { donThungRac } from "./kho";

/**
 * Mỗi lần mở website: xoá vĩnh viễn món đã ở thùng rác đủ 30 ngày, kèm ảnh của món (BR-07).
 * Lỗi thì bỏ qua để trang vẫn mở được; lần mở sau sẽ dọn lại.
 */
export async function donThungRacNgam(): Promise<void> {
  try {
    const anh = await donThungRac(layCsdl(), homNay());
    await xoaAnh(anh);
  } catch {
    // Bỏ qua.
  }
}
