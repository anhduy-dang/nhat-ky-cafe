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

export const IconLui = (p: Props) => (
  <Svg {...p} size={p.size ?? 22} d="M14.500 5C12 7.500 10 9.500 7.800 12c2 2.500 4 4.500 6.700 7" />
);
export const IconDong = (p: Props) => <Svg {...p} size={p.size ?? 22} d="M6 6.200c4 3.800 8 7.700 12 11.600M18 6c-4 4-8 8-12 12.100" />;
export const IconMayAnh = (p: Props) => (
  <Svg
    {...p}
    size={p.size ?? 26}
    d="M4 8.500c0-1 .6-1.600 1.600-1.600h2.600L9.800 5h4.500l1.600 1.900h2.600c1 0 1.600.6 1.600 1.600V17c0 1-.6 1.600-1.600 1.600H5.600C4.600 18.600 4 18 4 17ZM12 9.600c1.900 0 3 1.300 3 3s-1.300 2.900-3 2.900-3-1.200-3-2.900 1.200-3 3-3Z"
  />
);

/** Một hạt cafe dùng để chấm điểm. phan: 1 đầy, 0.5 nửa, 0 trống. */
export function HatDiem({ phan, size = 28 }: { phan: 0 | 0.5 | 1; size?: number }) {
  const vien = "M3 12C3 5 10 2 16 4S25 13 20 19 3 20 3 12ZM5 16C9 10 14 15 21 8";
  return (
    <svg viewBox="0 0 26 24" aria-hidden="true" width={size} height={(size * 24) / 26} style={{ display: "block", flex: "none" }}>
      <path d="M3 12C3 5 10 2 16 4S25 13 20 19 3 20 3 12Z" fill={phan === 1 ? "#886828" : "#DCCFAB"} />
      {phan === 0.5 ? <path d="M3 12C3 5 8 2.500 12.500 3.500L12.500 20.800C7 21 3 18 3 12Z" fill="#886828" /> : null}
      <path d={vien} fill="none" stroke="#33270F" strokeWidth={1.6} strokeLinecap="round" />
    </svg>
  );
}
