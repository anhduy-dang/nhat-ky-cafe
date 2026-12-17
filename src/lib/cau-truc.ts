// Cấu trúc kho dữ liệu (docs/KY-THUAT.md). Không đổi tên bảng hoặc tên cột.

export const CAU_TRUC_BANG = {
  nguyen_lieu: [
    "id", "ten", "nhom", "thuong_hieu", "vung_trong", "giong_hat", "muc_rang", "ngay_rang",
    "trang_thai", "tao_luc", "sua_luc",
  ],
  mon: [
    "id", "ten", "loai", "ngay", "nong_lanh", "diem", "huong_vi", "cam_nhan", "anh_ids",
    "cach_pha", "nuoc_g", "nhiet_do_c", "thoi_gian_giay", "co_xay", "cac_buoc", "ten_quan",
    "gia", "trang_thai", "xoa_luc", "tao_luc", "sua_luc",
  ],
  thanh_phan: ["id", "mon_id", "nguyen_lieu_id", "so_luong", "don_vi", "thu_tu"],
} as const;

export type TenBang = keyof typeof CAU_TRUC_BANG;

/**
 * Lệnh tạo bảng. Chỉ tạo khi chưa có (IF NOT EXISTS), nên chạy nhiều lần vẫn an toàn
 * và không đụng tới dữ liệu đã có.
 */
export const LENH_TAO_BANG: string[] = [
  `CREATE TABLE IF NOT EXISTS nguyen_lieu (
    id uuid PRIMARY KEY,
    ten text NOT NULL CHECK (char_length(ten) BETWEEN 1 AND 60),
    nhom text NOT NULL,
    thuong_hieu text,
    vung_trong text,
    giong_hat text,
    muc_rang text,
    ngay_rang date,
    trang_thai text NOT NULL DEFAULT 'dang_dung' CHECK (trang_thai IN ('dang_dung', 'da_an')),
    tao_luc timestamptz NOT NULL DEFAULT now(),
    sua_luc timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE TABLE IF NOT EXISTS mon (
    id uuid PRIMARY KEY,
    ten text NOT NULL CHECK (char_length(ten) BETWEEN 1 AND 80),
    loai text NOT NULL CHECK (loai IN ('tu_pha', 'uong_ngoai')),
    ngay date NOT NULL,
    nong_lanh text,
    diem numeric(2, 1) CHECK (diem BETWEEN 1 AND 5),
    huong_vi text[] NOT NULL DEFAULT '{}',
    cam_nhan text,
    anh_ids text[] NOT NULL DEFAULT '{}',
    cach_pha text,
    nuoc_g numeric,
    nhiet_do_c numeric,
    thoi_gian_giay integer,
    co_xay text,
    cac_buoc text,
    ten_quan text,
    gia integer,
    trang_thai text NOT NULL DEFAULT 'dang_luu' CHECK (trang_thai IN ('dang_luu', 'thung_rac')),
    xoa_luc timestamptz,
    tao_luc timestamptz NOT NULL DEFAULT now(),
    sua_luc timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE TABLE IF NOT EXISTS thanh_phan (
    id uuid PRIMARY KEY,
    mon_id uuid NOT NULL REFERENCES mon (id) ON DELETE CASCADE,
    nguyen_lieu_id uuid NOT NULL REFERENCES nguyen_lieu (id),
    so_luong numeric CHECK (so_luong > 0),
    don_vi text,
    thu_tu integer NOT NULL DEFAULT 0
  )`,
  `CREATE INDEX IF NOT EXISTS thanh_phan_mon_id ON thanh_phan (mon_id)`,
  `CREATE INDEX IF NOT EXISTS thanh_phan_nguyen_lieu_id ON thanh_phan (nguyen_lieu_id)`,
  // BR-06: tên nguyên liệu không trùng trong cùng nhóm (không phân biệt hoa thường, khoảng trắng thừa).
  `CREATE UNIQUE INDEX IF NOT EXISTS nguyen_lieu_nhom_ten ON nguyen_lieu (nhom, lower(regexp_replace(btrim(ten), '\\s+', ' ', 'g')))`,
  // Ghi lại lần nhập sai mật khẩu để tạm khoá khi bị dò mật khẩu.
  `CREATE TABLE IF NOT EXISTS lan_nhap_sai (
    khoa text NOT NULL,
    luc timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE INDEX IF NOT EXISTS lan_nhap_sai_khoa_luc ON lan_nhap_sai (khoa, luc)`,
];
