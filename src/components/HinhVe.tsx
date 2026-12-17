/* eslint-disable @next/next/no-img-element */
// Hình vẽ tay dạng SVG tĩnh trong public/hinh. Chỉ để trang trí.
export function HinhVe({ ten, className }: { ten: string; className?: string }) {
  return <img src={`/hinh/${ten}.svg`} alt="" aria-hidden="true" className={className ?? "hinh-ve"} width={120} height={140} />;
}
