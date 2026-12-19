// Định dạng kiểu Việt Nam và các phép tính nhỏ dùng chung cho máy chủ và trình duyệt.

/** Bỏ dấu tiếng Việt, chữ thường, gộp khoảng trắng. Dùng cho tìm kiếm không dấu. */
export function boDau(chu: string): string {
  return chu
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

/** Có khớp từ khoá không, không phân biệt dấu và hoa thường. Mọi từ đều phải có mặt. */
export function khopTuKhoa(tuKhoa: string, ...cacChu: (string | null | undefined)[]): boolean {
  const tu = boDau(tuKhoa).split(" ").filter(Boolean);
  if (tu.length === 0) return true;
  const chu = boDau(cacChu.filter(Boolean).join(" "));
  return tu.every((t) => chu.includes(t));
}

/** Chuẩn hoá tên để so trùng (BR-06): giữ dấu, bỏ hoa thường và khoảng trắng thừa. */
export function chuanHoaTen(ten: string): string {
  return ten.normalize("NFC").replace(/\s+/g, " ").trim().toLocaleLowerCase("vi");
}

/** Gọn khoảng trắng của tên trước khi lưu. */
export function gonTen(ten: string): string {
  return ten.normalize("NFC").replace(/\s+/g, " ").trim();
}

/** Số kiểu Việt Nam: 4,5; 1.600. Tối đa 1 chữ số thập phân. */
export function so(n: number, thapPhan = 1): string {
  return n.toLocaleString("vi-VN", { maximumFractionDigits: thapPhan });
}

/** Đọc số người dùng gõ: nhận cả dấu phẩy và dấu chấm thập phân. Trống hoặc sai trả về null. */
export function docSo(chu: string | null | undefined): number | null {
  if (chu == null) return null;
  const s = String(chu).trim().replace(",", ".");
  if (s === "") return null;
  if (!/^-?\d+(\.\d+)?$/.test(s)) return Number.NaN;
  return Number(s);
}

/** Đọc giá tiền: bỏ dấu chấm, dấu cách, chữ đ. */
export function docGia(chu: string | null | undefined): number | null {
  if (chu == null) return null;
  const s = String(chu).replace(/[.\s,đĐ]/g, "");
  if (s === "") return null;
  if (!/^\d+$/.test(s)) return Number.NaN;
  return Number(s);
}

export function gia(n: number): string {
  return `${n.toLocaleString("vi-VN")}đ`;
}

/**
 * Tỷ lệ pha (BR-03) = lượng nước hoặc lượng chiết ÷ lượng cafe, làm tròn 1 chữ số thập phân.
 * Thiếu một trong hai số (hoặc không dương) thì trả về null.
 */
export function tyLePha(nuocG: number | null | undefined, cafeG: number | null | undefined): number | null {
  if (nuocG == null || cafeG == null) return null;
  if (!(nuocG > 0) || !(cafeG > 0)) return null;
  return Math.round((nuocG / cafeG) * 10) / 10;
}

export function hienTyLe(tyLe: number | null): string | null {
  return tyLe == null ? null : `1:${so(tyLe)}`;
}

// ---------- Ngày ----------

const MUI_GIO = "Asia/Ho_Chi_Minh";

/** Ngày hôm nay theo giờ Việt Nam, dạng YYYY-MM-DD. */
export function homNay(bayGio: Date = new Date()): string {
  // en-CA cho ra đúng dạng YYYY-MM-DD.
  return new Intl.DateTimeFormat("en-CA", { timeZone: MUI_GIO, year: "numeric", month: "2-digit", day: "2-digit" }).format(
    bayGio,
  );
}

/** Ngày hợp lệ dạng YYYY-MM-DD. */
export function laNgay(chu: unknown): chu is string {
  if (typeof chu !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(chu)) return false;
  const [y, m, d] = chu.split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1, d));
  return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d;
}

/** BR-08: ngày của món không sau hôm nay (giờ Việt Nam). */
export function sauHomNay(ngay: string, bayGio: Date = new Date()): boolean {
  return ngay > homNay(bayGio);
}

function tachNgay(ngay: string) {
  const [y, m, d] = ngay.slice(0, 10).split("-");
  return { y, m, d };
}

/** 17/12/2026 */
export function ngayDayDu(ngay: string): string {
  const { y, m, d } = tachNgay(ngay);
  return `${d}/${m}/${y}`;
}

/** 17/12 */
export function ngayNgan(ngay: string): string {
  const { m, d } = tachNgay(ngay);
  return `${d}/${m}`;
}

const THU = ["chủ nhật", "thứ hai", "thứ ba", "thứ tư", "thứ năm", "thứ sáu", "thứ bảy"];

/** thứ năm 17/12/2026 */
export function ngayCoThu(ngay: string): string {
  const { y, m, d } = tachNgay(ngay);
  const thu = new Date(Date.UTC(Number(y), Number(m) - 1, Number(d))).getUTCDay();
  return `${THU[thu]} ${d}/${m}/${y}`;
}

/** Cộng số ngày vào một ngày YYYY-MM-DD. */
export function congNgay(ngay: string, soNgay: number): string {
  const { y, m, d } = tachNgay(ngay);
  const t = new Date(Date.UTC(Number(y), Number(m) - 1, Number(d) + soNgay));
  return t.toISOString().slice(0, 10);
}

/** Số ngày từ a đến b (YYYY-MM-DD). b sau a thì dương. */
export function cachNgay(a: string, b: string): number {
  const t = (x: string) => {
    const { y, m, d } = tachNgay(x);
    return Date.UTC(Number(y), Number(m) - 1, Number(d));
  };
  return Math.round((t(b) - t(a)) / 86_400_000);
}

// ---------- Thời gian pha ----------

/**
 * Đọc thời gian pha người dùng gõ: "5:00" (phút:giây), "1:05:00" (giờ:phút:giây), hoặc "5" (phút).
 * Trống trả về null, sai trả về NaN.
 */
export function docThoiGian(chu: string | null | undefined): number | null {
  if (chu == null) return null;
  const s = String(chu).trim();
  if (s === "") return null;
  if (/^\d+([.,]\d+)?$/.test(s)) return Math.round(Number(s.replace(",", ".")) * 60);
  const m = /^(\d+):(\d{1,2})(?::(\d{1,2}))?$/.exec(s);
  if (!m) return Number.NaN;
  const [a, b, c] = [m[1], m[2], m[3]].map((x) => (x == null ? null : Number(x)));
  if (c == null) {
    if (b! >= 60) return Number.NaN;
    return a! * 60 + b!;
  }
  if (b! >= 60 || c >= 60) return Number.NaN;
  return a! * 3600 + b! * 60 + c;
}

/** Ngược lại với docThoiGian: 300 → "5:00", 3900 → "1:05:00". */
export function thoiGianNhap(giay: number | null | undefined): string {
  if (giay == null) return "";
  const h = Math.floor(giay / 3600);
  const p = Math.floor((giay % 3600) / 60);
  const g = giay % 60;
  const hai = (n: number) => String(n).padStart(2, "0");
  return h > 0 ? `${h}:${hai(p)}:${hai(g)}` : `${p}:${hai(g)}`;
}

/** 300 → "5 phút", 270 → "4 phút 30 giây", 64800 → "18 giờ". */
export function thoiGianDoc(giay: number): string {
  const h = Math.floor(giay / 3600);
  const p = Math.floor((giay % 3600) / 60);
  const g = giay % 60;
  const phan = [h ? `${h} giờ` : "", p ? `${p} phút` : "", g ? `${g} giây` : ""].filter(Boolean);
  return phan.length ? phan.join(" ") : "0 giây";
}
