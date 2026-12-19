// Tạo tệp CSV cho Xuất dữ liệu (FR-12).
// - Có BOM UTF-8 ở đầu để Excel đọc đúng dấu tiếng Việt.
// - Ô bắt đầu bằng =, +, -, @ (hoặc tab, xuống dòng) được thêm dấu ' ở đầu để Excel không chạy thành công thức.

export const BOM = "\uFEFF";

const KY_TU_CONG_THUC = /^[=+\-@\t\r]/;

export function oCsv(v: unknown): string {
  if (v == null) return "";
  let s: string;
  if (Array.isArray(v)) s = v.map((x) => String(x ?? "")).join("; ");
  else if (v instanceof Date) s = v.toISOString();
  else s = String(v);
  if (typeof v !== "number" && KY_TU_CONG_THUC.test(s)) s = `'${s}`;
  if (/[",\r\n]/.test(s)) s = `"${s.replace(/"/g, '""')}"`;
  return s;
}

/** Một tệp CSV: dòng tiêu đề là tên cột, mỗi dòng sau là một bản ghi. Xuống dòng kiểu Windows. */
export function taoCsv(cot: string[], dong: Record<string, unknown>[]): string {
  const dongChu = [cot.map(oCsv).join(","), ...dong.map((d) => cot.map((c) => oCsv(d[c])).join(","))];
  return BOM + dongChu.join("\r\n") + "\r\n";
}
