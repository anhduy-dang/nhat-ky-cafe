import type { GoogleApi } from "./google-api";

// Cấu trúc file Google Sheet (docs/KY-THUAT.md). Không đổi tên trang tính hoặc tên cột.
export const CAU_TRUC_SHEET = {
  Mon: [
    "id", "ten", "loai", "ngay", "nong_lanh", "diem", "huong_vi", "cam_nhan", "anh_ids",
    "cach_pha", "nuoc_g", "nhiet_do_c", "thoi_gian_giay", "co_xay", "cac_buoc", "ten_quan",
    "gia", "trang_thai", "xoa_luc", "tao_luc", "sua_luc",
  ],
  ThanhPhan: ["id", "mon_id", "nguyen_lieu_id", "so_luong", "don_vi", "thu_tu"],
  NguyenLieu: [
    "id", "ten", "nhom", "thuong_hieu", "vung_trong", "giong_hat", "muc_rang", "ngay_rang",
    "trang_thai", "tao_luc", "sua_luc",
  ],
} as const satisfies Record<string, readonly string[]>;

export type TenTrang = keyof typeof CAU_TRUC_SHEET;
export const TEN_CAC_TRANG = Object.keys(CAU_TRUC_SHEET) as TenTrang[];

export type TrangCoSan = { ten: string; sheetId: number; soCot: number };

export type KeHoachTrangTinh = {
  /** Trang tính cần tạo mới, kèm số cột cần có. */
  taoTrang: { ten: TenTrang; soCot: number }[];
  /** Trang tính đã có nhưng thiếu cột lưới: cần thêm bấy nhiêu cột. */
  themCot: { sheetId: number; soCotThem: number }[];
  /** Ô tiêu đề cần ghi ở dòng 1. Chỉ ghi vào ô trống sau ô cuối cùng đã có chữ. */
  ghiTieuDe: { ten: TenTrang; cotBatDau: number; giaTri: string[] }[];
};

/** Bỏ các ô trống ở cuối dòng tiêu đề. */
function catOTrongCuoi(dong: string[]): string[] {
  let n = dong.length;
  while (n > 0 && !String(dong[n - 1] ?? "").trim()) n--;
  return dong.slice(0, n);
}

/**
 * Lập kế hoạch tạo trang tính và dòng tiêu đề còn thiếu.
 * Không bao giờ xoá hay ghi đè ô đã có chữ.
 */
export function lapKeHoach(
  trangCoSan: TrangCoSan[],
  tieuDeHienCo: Partial<Record<string, string[]>>,
): KeHoachTrangTinh {
  const keHoach: KeHoachTrangTinh = { taoTrang: [], themCot: [], ghiTieuDe: [] };
  for (const ten of TEN_CAC_TRANG) {
    const cotCanCo = CAU_TRUC_SHEET[ten];
    const trang = trangCoSan.find((t) => t.ten === ten);
    if (!trang) {
      keHoach.taoTrang.push({ ten, soCot: Math.max(26, cotCanCo.length) });
      keHoach.ghiTieuDe.push({ ten, cotBatDau: 0, giaTri: [...cotCanCo] });
      continue;
    }
    const dong = catOTrongCuoi(tieuDeHienCo[ten] ?? []);
    const daCo = new Set(dong.map((o) => String(o).trim()));
    const thieu = cotCanCo.filter((c) => !daCo.has(c));
    if (thieu.length === 0) continue;
    const cotBatDau = dong.length;
    const cotCuoi = cotBatDau + thieu.length;
    if (cotCuoi > trang.soCot) {
      keHoach.themCot.push({ sheetId: trang.sheetId, soCotThem: cotCuoi - trang.soCot });
    }
    keHoach.ghiTieuDe.push({ ten, cotBatDau, giaTri: thieu });
  }
  return keHoach;
}

/** Đổi chỉ số cột (bắt đầu từ 0) sang chữ cột: 0 → A, 25 → Z, 26 → AA. */
export function chuCot(chiSo: number): string {
  let n = chiSo + 1;
  let kq = "";
  while (n > 0) {
    const du = (n - 1) % 26;
    kq = String.fromCharCode(65 + du) + kq;
    n = Math.floor((n - 1) / 26);
  }
  return kq;
}

function vungA1(ten: string, vung: string) {
  return `'${ten.replace(/'/g, "''")}'!${vung}`;
}

const SHEETS = "https://sheets.googleapis.com/v4/spreadsheets";

type ThongTinFile = {
  sheets?: { properties?: { title?: string; sheetId?: number; gridProperties?: { columnCount?: number } } }[];
};

export async function docTrangCoSan(api: GoogleApi, sheetId: string): Promise<TrangCoSan[]> {
  const url = `${SHEETS}/${encodeURIComponent(sheetId)}?fields=sheets.properties(title,sheetId,gridProperties.columnCount)`;
  const data = await api.json<ThongTinFile>(url);
  return (data.sheets ?? []).map((s) => ({
    ten: s.properties?.title ?? "",
    sheetId: s.properties?.sheetId ?? 0,
    soCot: s.properties?.gridProperties?.columnCount ?? 26,
  }));
}

/**
 * Tạo các trang tính và dòng tiêu đề còn thiếu trong file Sheet.
 * Trả về kế hoạch đã thực hiện.
 */
export async function damBaoTrangTinh(api: GoogleApi, sheetId: string): Promise<KeHoachTrangTinh> {
  const id = encodeURIComponent(sheetId);
  const trangCoSan = await docTrangCoSan(api, sheetId);

  const tenDaCo = TEN_CAC_TRANG.filter((t) => trangCoSan.some((s) => s.ten === t));
  const tieuDe: Record<string, string[]> = {};
  if (tenDaCo.length > 0) {
    const params = new URLSearchParams({ majorDimension: "ROWS", valueRenderOption: "FORMATTED_VALUE" });
    for (const ten of tenDaCo) params.append("ranges", vungA1(ten, "1:1"));
    const data = await api.json<{ valueRanges?: { values?: string[][] }[] }>(
      `${SHEETS}/${id}/values:batchGet?${params.toString()}`,
    );
    tenDaCo.forEach((ten, i) => {
      tieuDe[ten] = data.valueRanges?.[i]?.values?.[0] ?? [];
    });
  }

  const keHoach = lapKeHoach(trangCoSan, tieuDe);

  const yeuCau: unknown[] = [
    ...keHoach.taoTrang.map((t) => ({
      addSheet: {
        properties: { title: t.ten, gridProperties: { rowCount: 1000, columnCount: t.soCot, frozenRowCount: 1 } },
      },
    })),
    ...keHoach.themCot.map((c) => ({
      appendDimension: { sheetId: c.sheetId, dimension: "COLUMNS", length: c.soCotThem },
    })),
  ];
  if (yeuCau.length > 0) {
    await api.json(`${SHEETS}/${id}:batchUpdate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ requests: yeuCau }),
    });
  }

  if (keHoach.ghiTieuDe.length > 0) {
    await api.json(`${SHEETS}/${id}/values:batchUpdate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        // RAW: chữ bắt đầu bằng dấu = không bị biến thành công thức.
        valueInputOption: "RAW",
        data: keHoach.ghiTieuDe.map((g) => ({
          range: vungA1(g.ten, `${chuCot(g.cotBatDau)}1:${chuCot(g.cotBatDau + g.giaTri.length - 1)}1`),
          majorDimension: "ROWS",
          values: [g.giaTri],
        })),
      }),
    });
  }

  return keHoach;
}

/** Trang tính còn thiếu (so tên). */
export function trangConThieu(trangCoSan: { ten: string }[]): TenTrang[] {
  return TEN_CAC_TRANG.filter((t) => !trangCoSan.some((s) => s.ten === t));
}
