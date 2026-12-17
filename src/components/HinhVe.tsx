/* eslint-disable @next/next/no-img-element */
import type { TenHinh } from "@/lib/hinh";

// Hình vẽ tay dạng SVG tĩnh trong public/hinh. Chỉ để trang trí.
export function HinhVe({ ten, className }: { ten: string; className?: string }) {
  return <img src={`/hinh/${ten}.svg`} alt="" aria-hidden="true" className={className ?? "hinh-ve"} width={120} height={140} />;
}

/** Hình vẽ món hoặc nguyên liệu. nenNau: bản nét sáng để đặt trên nền nâu. */
export function HinhVeMon({ ten, nenNau, className }: { ten: TenHinh; nenNau?: boolean; className?: string }) {
  return <HinhVe ten={`ve/${ten}${nenNau ? "-nen-nau" : ""}`} className={className} />;
}
