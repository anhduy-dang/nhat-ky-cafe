import { PGlite } from "@electric-sql/pglite";
import { beforeEach, describe, expect, it } from "vitest";
import { CAU_TRUC_BANG } from "./cau-truc";
import { SO_LAN_SAI_TOI_DA, dangBiKhoa, ghiLanSai, khoaTuHeaders, xoaLanSai } from "./chong-do";
import { cacBangDangCo, damBaoBang, type Csdl } from "./csdl";

// Postgres thật chạy trong bộ nhớ (PGlite) để test đúng câu lệnh SQL.
async function taoCsdl(): Promise<Csdl> {
  const db = new PGlite();
  return { query: async <T,>(sql: string, p: unknown[] = []) => (await db.query<T>(sql, p)).rows };
}

describe("damBaoBang", () => {
  let csdl: Csdl;
  beforeEach(async () => {
    csdl = await taoCsdl();
  });

  it("kho trống: tạo đủ các bảng với đúng tên cột", async () => {
    await damBaoBang(csdl);
    expect(await cacBangDangCo(csdl)).toEqual(["lan_nhap_sai", "mon", "nguyen_lieu", "thanh_phan"]);
    for (const [bang, cot] of Object.entries(CAU_TRUC_BANG)) {
      const rows = await csdl.query<{ column_name: string }>(
        "SELECT column_name FROM information_schema.columns WHERE table_name = $1 ORDER BY ordinal_position",
        [bang],
      );
      expect(rows.map((r) => r.column_name)).toEqual([...cot]);
    }
  });

  it("chạy lại không lỗi và giữ nguyên dữ liệu đã có", async () => {
    await damBaoBang(csdl);
    await csdl.query(
      "INSERT INTO nguyen_lieu (id, ten, nhom) VALUES ('11111111-1111-4111-8111-111111111111', 'Sữa tươi', 'sua')",
    );
    await damBaoBang(csdl);
    await damBaoBang(csdl);
    const rows = await csdl.query<{ ten: string }>("SELECT ten FROM nguyen_lieu");
    expect(rows).toEqual([{ ten: "Sữa tươi" }]);
  });

  it("chặn dữ liệu sai quy tắc: điểm ngoài 1–5, số lượng không dương", async () => {
    await damBaoBang(csdl);
    await expect(
      csdl.query("INSERT INTO mon (id, ten, loai, ngay, diem) VALUES (gen_random_uuid(), 'A', 'tu_pha', '2026-12-17', 6)"),
    ).rejects.toThrow();
    await csdl.query(
      "INSERT INTO mon (id, ten, loai, ngay) VALUES ('22222222-2222-4222-8222-222222222222', 'A', 'tu_pha', '2026-12-17')",
    );
    await csdl.query(
      "INSERT INTO nguyen_lieu (id, ten, nhom) VALUES ('33333333-3333-4333-8333-333333333333', 'Hạt', 'hat_cafe')",
    );
    await expect(
      csdl.query(
        "INSERT INTO thanh_phan (id, mon_id, nguyen_lieu_id, so_luong) VALUES (gen_random_uuid(), '22222222-2222-4222-8222-222222222222', '33333333-3333-4333-8333-333333333333', 0)",
      ),
    ).rejects.toThrow();
  });
});

describe("tạm khoá khi nhập sai mật khẩu", () => {
  let csdl: Csdl;
  beforeEach(async () => {
    csdl = await taoCsdl();
    await damBaoBang(csdl);
  });

  const luc = new Date("2026-12-17T08:00:00Z");
  const sauPhut = (p: number) => new Date(luc.getTime() + p * 60_000);

  it(`khoá sau ${SO_LAN_SAI_TOI_DA} lần sai trong 15 phút`, async () => {
    for (let i = 0; i < SO_LAN_SAI_TOI_DA - 1; i++) await ghiLanSai(csdl, "ip:1", sauPhut(i));
    expect(await dangBiKhoa(csdl, "ip:1", sauPhut(5))).toBe(false);
    await ghiLanSai(csdl, "ip:1", sauPhut(5));
    expect(await dangBiKhoa(csdl, "ip:1", sauPhut(5))).toBe(true);
    // Người khác không bị ảnh hưởng.
    expect(await dangBiKhoa(csdl, "ip:2", sauPhut(5))).toBe(false);
  });

  it("tự mở khoá sau 15 phút", async () => {
    for (let i = 0; i < SO_LAN_SAI_TOI_DA; i++) await ghiLanSai(csdl, "ip:1", luc);
    expect(await dangBiKhoa(csdl, "ip:1", sauPhut(14))).toBe(true);
    expect(await dangBiKhoa(csdl, "ip:1", sauPhut(16))).toBe(false);
  });

  it("đăng nhập đúng thì xoá các lần sai", async () => {
    for (let i = 0; i < SO_LAN_SAI_TOI_DA; i++) await ghiLanSai(csdl, "ip:1", luc);
    await xoaLanSai(csdl, "ip:1");
    expect(await dangBiKhoa(csdl, "ip:1", luc)).toBe(false);
  });

  it("lấy IP đầu tiên trong x-forwarded-for", () => {
    expect(khoaTuHeaders(new Headers({ "x-forwarded-for": "1.2.3.4, 10.0.0.1" }))).toBe("ip:1.2.3.4");
    expect(khoaTuHeaders(new Headers())).toBe("ip:khong-ro");
  });
});
