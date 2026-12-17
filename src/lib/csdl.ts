import { LENH_TAO_BANG } from "./cau-truc";

export type LenhSql = { sql: string; thamSo?: unknown[] };

/** Kết nối cơ sở dữ liệu tối giản, để thay bằng bản giả khi test. */
export type Csdl = {
  query: <T = Record<string, unknown>>(sql: string, thamSo?: unknown[]) => Promise<T[]>;
  /** Chạy nhiều lệnh trong một giao dịch: lỗi một lệnh thì không lệnh nào được ghi. */
  giaoDich: (lenh: LenhSql[]) => Promise<void>;
};

/** Tạo các bảng còn thiếu. Không xoá hay sửa dữ liệu đã có. */
export async function damBaoBang(csdl: Csdl): Promise<void> {
  for (const lenh of LENH_TAO_BANG) await csdl.query(lenh);
}

/** Các bảng đang có trong cơ sở dữ liệu. */
export async function cacBangDangCo(csdl: Csdl): Promise<string[]> {
  const rows = await csdl.query<{ table_name: string }>(
    "SELECT table_name FROM information_schema.tables WHERE table_schema = current_schema() ORDER BY table_name",
  );
  return rows.map((r) => r.table_name);
}
