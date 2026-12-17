// Chỉ dùng trong test: Postgres thật chạy trong bộ nhớ (PGlite) để test đúng câu lệnh SQL.
import { PGlite } from "@electric-sql/pglite";
import type { Csdl } from "./csdl";

export async function taoCsdlThu(): Promise<Csdl> {
  const db = new PGlite();
  return {
    query: async <T,>(sql: string, p: unknown[] = []) => (await db.query<T>(sql, p)).rows,
    giaoDich: async (lenh) => {
      await db.transaction(async (tx) => {
        for (const l of lenh) await tx.query(l.sql, l.thamSo ?? []);
      });
    },
  };
}
