// Biến môi trường website cần. Chỉ đọc ở máy chủ.

type NguonBien = Record<string, string | undefined>;

export type BienCanCo = {
  /** Tên hiển thị cho chủ website. */
  ten: string;
  /** Các tên biến được chấp nhận; có một trong số đó là đủ. */
  tenChapNhan: string[];
  /** Hướng dẫn ngắn khi thiếu. */
  huongDan: string;
};

export const BIEN_BAT_BUOC: BienCanCo[] = [
  {
    ten: "MAT_KHAU",
    tenChapNhan: ["MAT_KHAU"],
    huongDan: "Mật khẩu vào nhật ký. Bạn tự đặt, nên dài từ 12 ký tự.",
  },
  {
    ten: "DATABASE_URL",
    tenChapNhan: ["DATABASE_URL", "POSTGRES_URL"],
    huongDan: "Tự có khi tạo cơ sở dữ liệu Neon ở mục Storage của Vercel.",
  },
  {
    ten: "BLOB_STORE_ID",
    // Kho Blob kiểu mới chỉ thêm BLOB_STORE_ID (đăng nhập bằng OIDC của Vercel);
    // kho kiểu cũ thêm BLOB_READ_WRITE_TOKEN. Có một trong hai là đủ.
    tenChapNhan: ["BLOB_STORE_ID", "BLOB_READ_WRITE_TOKEN"],
    huongDan: "Tự có khi nối kho ảnh Blob với project (Storage → Connect Project).",
  },
];

function doc(env: NguonBien, cacTen: string[]): string | undefined {
  for (const t of cacTen) {
    const v = env[t]?.trim();
    if (v) return v;
  }
  return undefined;
}

/** Các biến còn thiếu hoặc để trống. */
export function bienConThieu(env: NguonBien = process.env): BienCanCo[] {
  return BIEN_BAT_BUOC.filter((b) => !doc(env, b.tenChapNhan));
}

export function docMatKhau(env: NguonBien = process.env): string {
  const v = env.MAT_KHAU;
  if (!v?.trim()) throw new Error("Thiếu biến môi trường MAT_KHAU");
  // Giữ nguyên mật khẩu, chỉ bỏ khoảng trắng thừa hai đầu do dán nhầm.
  return v.trim();
}

export function docDiaChiCsdl(env: NguonBien = process.env): string {
  const v = doc(env, ["DATABASE_URL", "POSTGRES_URL"]);
  if (!v) throw new Error("Thiếu biến môi trường DATABASE_URL");
  return v;
}
