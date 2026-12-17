import "server-only";
import { neon } from "@neondatabase/serverless";
import { damBaoBang, type Csdl } from "./csdl";
import { docDiaChiCsdl } from "./env";

let ketNoi: Csdl | null = null;
let daDamBao: Promise<void> | null = null;

/** Kết nối tới cơ sở dữ liệu Neon (Postgres) qua HTTP, hợp với Vercel Functions. */
export function layCsdl(): Csdl {
  if (!ketNoi) {
    const sql = neon(docDiaChiCsdl());
    ketNoi = {
      query: async <T,>(text: string, params: unknown[] = []) => (await sql.query(text, params)) as T[],
      giaoDich: async (lenh) => {
        if (lenh.length === 0) return;
        await sql.transaction(lenh.map((l) => sql.query(l.sql, l.thamSo ?? [])));
      },
    };
  }
  return ketNoi;
}

/** Tạo bảng một lần cho mỗi lần máy chủ khởi động. Lỗi thì lần sau thử lại. */
export function damBaoBangMotLan(): Promise<void> {
  if (!daDamBao) {
    daDamBao = damBaoBang(layCsdl()).catch((e) => {
      daDamBao = null;
      throw e;
    });
  }
  return daDamBao;
}
