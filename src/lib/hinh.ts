// Chọn hình vẽ tay (public/hinh/ve) cho món chưa có ảnh và cho nguyên liệu.
import { boDau } from "./dinh-dang";

export type TenHinh =
  | "bac-xiu"
  | "cam"
  | "cappuccino"
  | "cold-brew"
  | "da-vien"
  | "espresso"
  | "hat-cafe"
  | "latte"
  | "ly-trong"
  | "moka"
  | "phin"
  | "pour-over"
  | "siro"
  | "sua-dac"
  | "sua-hop"
  | "suada";

// Tên món gợi ý hình rõ hơn cách pha (ví dụ "Bạc xỉu" uống ngoài).
const THEO_TEN: [RegExp, TenHinh][] = [
  [/bac xiu/, "bac-xiu"],
  [/cappuccino|capuchino/, "cappuccino"],
  [/latte|flat white/, "latte"],
  [/cold ?brew/, "cold-brew"],
  [/sua da|nau da|ca phe da|cafe da|cf da/, "suada"],
  [/espresso|americano|ristretto/, "espresso"],
  [/moka/, "moka"],
  [/pour ?over|v60|chemex/, "pour-over"],
];

const THEO_CACH_PHA: Record<string, TenHinh> = {
  phin: "suada",
  espresso: "espresso",
  pour_over: "pour-over",
  french_press: "cold-brew",
  moka: "moka",
  cold_brew: "cold-brew",
  aeropress: "espresso",
  khac: "latte",
};

/** Món tự pha: theo tên rồi theo cách pha. Món uống ngoài: theo tên, không rõ thì ly latte. */
export function hinhChoMon(m: { ten: string; loai: string; cach_pha: string | null }): TenHinh {
  const ten = boDau(m.ten);
  for (const [re, hinh] of THEO_TEN) if (re.test(ten)) return hinh;
  if (m.loai === "tu_pha" && m.cach_pha) return THEO_CACH_PHA[m.cach_pha] ?? "latte";
  return "latte";
}

/** Hình cho nguyên liệu: theo tên trước (đá, cam, sữa đặc), rồi theo nhóm. */
export function hinhChoNguyenLieu(nl: { ten: string; nhom: string }): TenHinh {
  const ten = boDau(nl.ten);
  if (/\bda\b|da vien|nuoc da/.test(ten) && nl.nhom !== "hat_cafe") return "da-vien";
  if (/\b(cam|chanh|quat|buoi)\b/.test(ten)) return "cam";
  if (/sua dac/.test(ten)) return "sua-dac";
  switch (nl.nhom) {
    case "hat_cafe":
      return "hat-cafe";
    case "sua":
      return "sua-hop";
    case "siro_duong":
      return "siro";
    case "topping":
      return "sua-dac";
    default:
      return "ly-trong";
  }
}

/** Nguyên liệu này có phải đá không (để vẽ lớp đá trong ly cắt lớp). */
export function laDa(nl: { ten: string; nhom: string }): boolean {
  return hinhChoNguyenLieu(nl) === "da-vien";
}
