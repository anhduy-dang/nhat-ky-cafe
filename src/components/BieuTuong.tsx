// Biểu tượng vẽ tay lấy từ mockup (docs/mockup-html).
type Props = { className?: string; size?: number };

function Svg({ d, size = 24, rong = 2, className }: { d: string; size?: number; rong?: number; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" width={size} height={size} className={className}>
      <path d={d} fill="none" stroke="currentColor" strokeWidth={rong} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export const IconThuVien = (p: Props) => (
  <Svg {...p} d="M4 20.200c5-.4 11 .3 16-.1M6 17c-.4-4-.2-6-.6-9 2-.3 3 .2 5-.1-.3 3 0 6-.5 9.200M14 17c-1-3-1-4-.7-6 2 .2 4-.2 6 0 0 3-.3 4-1 6" />
);
export const IconNguyenLieu = (p: Props) => (
  <Svg {...p} d="M5 13C4 7 9 4 13 5s7 6 4 11-11 3-12-3ZM7 17c2-5 6-3 9-10" />
);
export const IconThem = (p: Props) => <Svg {...p} d="M12 5c.3 4-.2 9 .1 14M5 12.100c5-.3 9 .2 14-.1" />;
export const IconThongKe = (p: Props) => (
  <Svg {...p} d="M4 20c5-.3 11 .2 16 0M7 16.500c-.2-2 .1-3 0-5M12 16.500c.2-4-.2-6 0-10M17 16.500c-.2-3 .2-5 0-7" />
);
export const IconCaiDat = (p: Props) => (
  <Svg
    {...p}
    d="M4 7h9M17 7h3M4 17h3M11 17h9M15 4.500c1.500.2 2.200 1.200 2 2.600s-1.500 2.300-2.700 1.900-1.700-1.400-1.500-2.600 1-2 2.200-1.900ZM9 14.500c1.500.2 2.200 1.200 2 2.600s-1.500 2.300-2.700 1.900-1.700-1.400-1.500-2.600 1-2 2.200-1.900Z"
  />
);
export const IconTim = (p: Props) => (
  <Svg {...p} size={p.size ?? 22} d="M10.500 4c4 0 6.300 3 6 6.500s-3 6-6.500 5.800-6-3-5.800-6.300S7 4 10.500 4ZM15 15.200c2 1.700 3 3 5 4.800" />
);

/** Mặt kệ vẽ tay, kéo giãn theo chiều ngang. */
export function Ke({ mau = "#7C726E" }: { mau?: string }) {
  return (
    <svg viewBox="0 0 200 12" preserveAspectRatio="none" aria-hidden="true" className="ke">
      <path d="M0 1L200 1L200 10.0L180 10.2L160 9.6L140 10.3L120 10.5L100 10.7L80 9.2L60 9.1L40 10.9L20 10.9L0 10.0Z" fill={mau} />
    </svg>
  );
}
