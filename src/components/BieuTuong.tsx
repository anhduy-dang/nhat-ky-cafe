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
export const IconDaChon = (p: Props) => (
  <Svg {...p} size={p.size ?? 22} rong={2.4} d="M5 12.500c2 1.500 3.500 3 5 5C12 12 15 8.500 19.500 6" />
);

/** Logo chữ G của Google, đúng màu theo quy định nhận diện. */
export function LogoGoogle({ size = 20 }: { size?: number }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

/** Mặt kệ vẽ tay, kéo giãn theo chiều ngang. */
export function Ke({ mau = "#7C726E" }: { mau?: string }) {
  return (
    <svg viewBox="0 0 200 12" preserveAspectRatio="none" aria-hidden="true" className="ke">
      <path d="M0 1L200 1L200 10.0L180 10.2L160 9.6L140 10.3L120 10.5L100 10.7L80 9.2L60 9.1L40 10.9L20 10.9L0 10.0Z" fill={mau} />
    </svg>
  );
}
