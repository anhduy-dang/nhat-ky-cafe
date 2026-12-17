// Các biến môi trường website cần. Chỉ đọc ở máy chủ.
export const BIEN_BAT_BUOC = [
  "AUTH_SECRET",
  "AUTH_GOOGLE_ID",
  "AUTH_GOOGLE_SECRET",
  "OWNER_EMAIL",
  "NEXT_PUBLIC_GOOGLE_API_KEY",
  "NEXT_PUBLIC_GOOGLE_PROJECT_NUMBER",
  "DRIVE_FOLDER_ID",
  "SHEET_ID",
] as const;

export type TenBien = (typeof BIEN_BAT_BUOC)[number];

type NguonBien = Record<string, string | undefined>;

/** Trả về tên các biến còn thiếu hoặc để trống. */
export function bienConThieu(env: NguonBien = process.env): TenBien[] {
  return BIEN_BAT_BUOC.filter((ten) => !env[ten]?.trim());
}

/** Đọc một biến đã chắc chắn có. Gọi sau khi đã kiểm tra bienConThieu(). */
export function docBien(ten: TenBien, env: NguonBien = process.env): string {
  const giaTri = env[ten]?.trim();
  if (!giaTri) throw new Error(`Thiếu biến môi trường ${ten}`);
  return giaTri;
}
