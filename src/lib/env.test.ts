import { describe, expect, it } from "vitest";
import { bienConThieu, docMatKhau } from "./env";

const ten = (env: Record<string, string>) => bienConThieu(env).map((b) => b.ten);

describe("bienConThieu", () => {
  it("liệt kê đủ 3 biến khi chưa có gì", () => {
    expect(ten({})).toEqual(["MAT_KHAU", "DATABASE_URL", "BLOB_STORE_ID"]);
  });

  it("chấp nhận POSTGRES_URL thay cho DATABASE_URL", () => {
    expect(ten({ MAT_KHAU: "x", POSTGRES_URL: "postgres://", BLOB_READ_WRITE_TOKEN: "t" })).toEqual([]);
  });

  it("chấp nhận BLOB_STORE_ID của kho Blob kiểu mới", () => {
    expect(ten({ MAT_KHAU: "x", DATABASE_URL: "postgres://", BLOB_STORE_ID: "store_abc" })).toEqual([]);
  });

  it("coi biến chỉ có khoảng trắng là thiếu", () => {
    expect(ten({ MAT_KHAU: "   ", DATABASE_URL: "postgres://", BLOB_READ_WRITE_TOKEN: "t" })).toEqual(["MAT_KHAU"]);
  });
});

describe("docMatKhau", () => {
  it("bỏ khoảng trắng thừa hai đầu", () => {
    expect(docMatKhau({ MAT_KHAU: "  ly cafe sang  " })).toBe("ly cafe sang");
  });
});
