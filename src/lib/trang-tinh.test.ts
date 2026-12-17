import { describe, expect, it } from "vitest";
import { taoGoogleApi } from "./google-api";
import { CAU_TRUC_SHEET, chuCot, damBaoTrangTinh, lapKeHoach } from "./trang-tinh";

// ---------- File Google Sheet giả, giữ dữ liệu trong bộ nhớ ----------
type Trang = { sheetId: number; soCot: number; o: string[][] };

function taoSheetGia(ban_dau: Record<string, { soCot?: number; o?: string[][] }> = {}) {
  const trang = new Map<string, Trang>();
  let idTiep = 100;
  for (const [ten, t] of Object.entries(ban_dau)) {
    trang.set(ten, { sheetId: idTiep++, soCot: t.soCot ?? 26, o: t.o ?? [] });
  }
  const nhatKy: string[] = [];

  function docVung(a1: string) {
    const m = /^'((?:[^']|'')+)'!(.+)$/.exec(a1);
    if (!m) throw new Error(`Vùng lạ: ${a1}`);
    return { ten: m[1].replace(/''/g, "'"), vung: m[2] };
  }
  function chiSoCot(chu: string) {
    return [...chu].reduce((n, c) => n * 26 + (c.charCodeAt(0) - 64), 0) - 1;
  }

  const fetchFn = async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(String(input));
    const method = init?.method ?? "GET";
    nhatKy.push(`${method} ${url.pathname}`);
    const json = (b: unknown) => new Response(JSON.stringify(b), { status: 200 });

    if (method === "GET" && url.pathname.endsWith("/values:batchGet")) {
      const valueRanges = url.searchParams.getAll("ranges").map((r) => {
        const { ten } = docVung(r);
        const dong = trang.get(ten)?.o[0];
        return dong && dong.length ? { range: r, values: [dong] } : { range: r };
      });
      return json({ valueRanges });
    }
    if (method === "GET") {
      return json({
        sheets: [...trang.entries()].map(([title, t]) => ({
          properties: { title, sheetId: t.sheetId, gridProperties: { columnCount: t.soCot } },
        })),
      });
    }
    const body = JSON.parse(String(init?.body));
    if (url.pathname.endsWith(":batchUpdate") && !url.pathname.includes("/values")) {
      for (const r of body.requests) {
        if (r.addSheet) {
          const p = r.addSheet.properties;
          if (trang.has(p.title)) throw new Error("Trang đã tồn tại");
          trang.set(p.title, { sheetId: idTiep++, soCot: p.gridProperties.columnCount, o: [] });
        }
        if (r.appendDimension) {
          const t = [...trang.values()].find((x) => x.sheetId === r.appendDimension.sheetId)!;
          t.soCot += r.appendDimension.length;
        }
      }
      return json({});
    }
    if (url.pathname.endsWith("/values:batchUpdate")) {
      expect(body.valueInputOption).toBe("RAW");
      for (const d of body.data) {
        const { ten, vung } = docVung(d.range);
        const t = trang.get(ten)!;
        const m = /^([A-Z]+)1:([A-Z]+)1$/.exec(vung)!;
        const dau = chiSoCot(m[1]);
        const cuoi = chiSoCot(m[2]);
        if (cuoi >= t.soCot) return new Response("{}", { status: 400 });
        t.o[0] = t.o[0] ?? [];
        d.values[0].forEach((v: string, i: number) => {
          if (t.o[0][dau + i]) throw new Error(`Ghi đè ô ${ten}!${chuCot(dau + i)}1`);
          t.o[0][dau + i] = v;
        });
      }
      return json({});
    }
    throw new Error(`Không hỗ trợ ${method} ${url}`);
  };

  return { trang, nhatKy, api: taoGoogleApi("tok", { fetchFn: fetchFn as typeof fetch, ngu: async () => {} }) };
}

// ---------- Test ----------
describe("chuCot", () => {
  it("đổi chỉ số sang chữ cột", () => {
    expect(chuCot(0)).toBe("A");
    expect(chuCot(20)).toBe("U");
    expect(chuCot(25)).toBe("Z");
    expect(chuCot(26)).toBe("AA");
    expect(chuCot(51)).toBe("AZ");
    expect(chuCot(52)).toBe("BA");
  });
});

describe("lapKeHoach", () => {
  it("file trống: tạo đủ 3 trang tính và dòng tiêu đề", () => {
    const kh = lapKeHoach([{ ten: "Sheet1", sheetId: 0, soCot: 26 }], {});
    expect(kh.taoTrang.map((t) => t.ten)).toEqual(["Mon", "ThanhPhan", "NguyenLieu"]);
    expect(kh.ghiTieuDe).toEqual([
      { ten: "Mon", cotBatDau: 0, giaTri: [...CAU_TRUC_SHEET.Mon] },
      { ten: "ThanhPhan", cotBatDau: 0, giaTri: [...CAU_TRUC_SHEET.ThanhPhan] },
      { ten: "NguyenLieu", cotBatDau: 0, giaTri: [...CAU_TRUC_SHEET.NguyenLieu] },
    ]);
    expect(kh.themCot).toEqual([]);
  });

  it("đã đủ: không làm gì", () => {
    const kh = lapKeHoach(
      [
        { ten: "Mon", sheetId: 1, soCot: 26 },
        { ten: "ThanhPhan", sheetId: 2, soCot: 26 },
        { ten: "NguyenLieu", sheetId: 3, soCot: 26 },
      ],
      {
        Mon: [...CAU_TRUC_SHEET.Mon],
        ThanhPhan: [...CAU_TRUC_SHEET.ThanhPhan],
        NguyenLieu: [...CAU_TRUC_SHEET.NguyenLieu],
      },
    );
    expect(kh).toEqual({ taoTrang: [], themCot: [], ghiTieuDe: [] });
  });

  it("thiếu cột: chỉ ghi cột thiếu vào sau ô cuối đã có chữ, không ghi đè", () => {
    const kh = lapKeHoach(
      [
        { ten: "Mon", sheetId: 1, soCot: 26 },
        { ten: "ThanhPhan", sheetId: 2, soCot: 26 },
        { ten: "NguyenLieu", sheetId: 3, soCot: 26 },
      ],
      {
        Mon: [...CAU_TRUC_SHEET.Mon],
        ThanhPhan: ["id", "mon_id", "", "ghi_chu_rieng", "", ""],
        NguyenLieu: [...CAU_TRUC_SHEET.NguyenLieu],
      },
    );
    expect(kh.taoTrang).toEqual([]);
    expect(kh.ghiTieuDe).toEqual([
      { ten: "ThanhPhan", cotBatDau: 4, giaTri: ["nguyen_lieu_id", "so_luong", "don_vi", "thu_tu"] },
    ]);
  });

  it("thêm cột lưới khi trang tính hẹp hơn số cột cần ghi", () => {
    const kh = lapKeHoach([{ ten: "Mon", sheetId: 7, soCot: 10 }], { Mon: ["id", "ten"] });
    expect(kh.themCot).toEqual([{ sheetId: 7, soCotThem: 21 - 10 }]);
  });
});

describe("damBaoTrangTinh", () => {
  it("file mới: tạo 3 trang tính với đúng tên cột", async () => {
    const gia = taoSheetGia({ Sheet1: {} });
    await damBaoTrangTinh(gia.api, "sheet-id");
    expect(gia.trang.get("Mon")?.o[0]).toEqual([...CAU_TRUC_SHEET.Mon]);
    expect(gia.trang.get("ThanhPhan")?.o[0]).toEqual([...CAU_TRUC_SHEET.ThanhPhan]);
    expect(gia.trang.get("NguyenLieu")?.o[0]).toEqual([...CAU_TRUC_SHEET.NguyenLieu]);
    expect(gia.trang.has("Sheet1")).toBe(true);
  });

  it("chạy lần hai không thay đổi gì", async () => {
    const gia = taoSheetGia({ Sheet1: {} });
    await damBaoTrangTinh(gia.api, "sheet-id");
    gia.nhatKy.length = 0;
    const kh = await damBaoTrangTinh(gia.api, "sheet-id");
    expect(kh).toEqual({ taoTrang: [], themCot: [], ghiTieuDe: [] });
    expect(gia.nhatKy.every((d) => d.startsWith("GET"))).toBe(true);
  });

  it("giữ nguyên dữ liệu đã có và chỉ thêm phần thiếu", async () => {
    const dongDuLieu = ["abc", "Hạt Cầu Đất", "hat_cafe"];
    const gia = taoSheetGia({
      NguyenLieu: { soCot: 5, o: [["id", "ten", "nhom", "ghi_chu"], dongDuLieu] },
    });
    await damBaoTrangTinh(gia.api, "sheet-id");
    const nl = gia.trang.get("NguyenLieu")!;
    expect(nl.o[0].slice(0, 4)).toEqual(["id", "ten", "nhom", "ghi_chu"]);
    expect(nl.o[0].slice(4)).toEqual([
      "thuong_hieu", "vung_trong", "giong_hat", "muc_rang", "ngay_rang", "trang_thai", "tao_luc", "sua_luc",
    ]);
    expect(nl.o[1]).toEqual(dongDuLieu);
    expect(nl.soCot).toBeGreaterThanOrEqual(12);
    expect(gia.trang.get("Mon")?.o[0]).toEqual([...CAU_TRUC_SHEET.Mon]);
  });
});
