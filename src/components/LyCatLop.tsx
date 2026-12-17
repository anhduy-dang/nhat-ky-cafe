import type { Lop } from "@/lib/ly-cat-lop";

// Ly cắt lớp vẽ bằng SVG: thành ly hơi nghiêng như vẽ tay, các lớp cao theo tỷ lệ khối lượng.
const MAU: Record<Lop["loai"], string> = { da: "#97783A", cafe: "#4A340D", sua: "#F3E8C9" };

// Khung ly (toạ độ trong viewBox 0 0 300 240).
const TREN = 30;
const DAY = 226;
const MAT_NUOC = 58;
const xTrai = (y: number) => 62 + ((y - TREN) / (DAY - TREN)) * 14;
const xPhai = (y: number) => 172 - ((y - TREN) / (DAY - TREN)) * 14;

function DaVien({ x, y, xoay }: { x: number; y: number; xoay: number }) {
  return (
    <rect
      x={x - 14}
      y={y - 14}
      width={28}
      height={28}
      rx={3}
      transform={`rotate(${xoay} ${x} ${y})`}
      fill="#DCCFAB"
      stroke="#FFFFF4"
      strokeWidth={2.4}
      strokeLinejoin="round"
    />
  );
}

export function LyCatLop({ lop, nho }: { lop: Lop[]; nho?: boolean }) {
  // Xếp từ đáy lên.
  const day = DAY - 6;
  const cao = day - MAT_NUOC;
  const khoi = lop.map((l, i) => {
    const duoi = day - lop.slice(0, i).reduce((s, x) => s + x.ty * cao, 0);
    return { ...l, tren: duoi - l.ty * cao, duoi };
  });
  const moTa = lop.map((l) => `${l.nhan} ${l.luong}`).join(", ");

  // Vị trí chữ chú thích: gần giữa lớp, nhưng giãn ra để không đè lên nhau.
  const KHOANG = 54;
  const TREN_CHU = TREN + 18;
  const DUOI_CHU = DAY - 16;
  const tuTren = khoi.map((k, i) => ({ i, giua: (k.tren + k.duoi) / 2 })).sort((a, b) => a.giua - b.giua);
  const yChu: number[] = [];
  tuTren.forEach((x, j) => {
    yChu[j] = Math.max(x.giua, j === 0 ? TREN_CHU : yChu[j - 1] + KHOANG);
  });
  const lo = yChu.length ? yChu[yChu.length - 1] - DUOI_CHU : 0;
  if (lo > 0) for (let j = 0; j < yChu.length; j++) yChu[j] -= lo;
  const yChuCua = new Map(tuTren.map((x, j) => [x.i, yChu[j]]));

  return (
    <svg
      viewBox="0 0 300 240"
      role="img"
      aria-label={`Hình ly cắt lớp: ${moTa}`}
      className={nho ? "ly-cat-lop ly-cat-lop-nho" : "ly-cat-lop"}
    >
      {/* Thân ly trong suốt */}
      <path d={`M${xTrai(TREN)} ${TREN}L${xPhai(TREN)} ${TREN}L${xPhai(DAY)} ${DAY}L${xTrai(DAY)} ${DAY}Z`} fill="#97783A" opacity={0.55} />
      {khoi.map((k) => (
        <path
          key={k.loai}
          d={`M${xTrai(k.tren) + 4} ${k.tren}Q${(xTrai(k.tren) + xPhai(k.tren)) / 2} ${k.tren + (k.loai === "da" ? 0 : 3)} ${
            xPhai(k.tren) - 4
          } ${k.tren}L${xPhai(k.duoi) - 4} ${k.duoi}L${xTrai(k.duoi) + 4} ${k.duoi}Z`}
          fill={MAU[k.loai]}
        />
      ))}
      {khoi
        .filter((k) => k.loai === "da")
        .map((k) => {
          const giua = (k.tren + k.duoi) / 2;
          return (
            <g key="da">
              <DaVien x={95} y={Math.max(k.tren + 10, giua - 6)} xoay={-12} />
              <DaVien x={135} y={Math.max(k.tren + 12, giua - 2)} xoay={14} />
              <DaVien x={113} y={Math.min(k.duoi - 8, giua + 18)} xoay={32} />
            </g>
          );
        })}
      {/* Viền ly vẽ tay */}
      <path
        d={`M${xTrai(TREN) - 3} ${TREN - 2}C${xTrai(TREN) - 1} 90 ${xTrai(DAY) - 4} 160 ${xTrai(DAY) - 1} ${DAY + 1}`}
        fill="none"
        stroke="#FFFFF4"
        strokeWidth={3.2}
        strokeLinecap="round"
      />
      <path
        d={`M${xPhai(TREN) + 3} ${TREN - 1}C${xPhai(TREN) + 1} 100 ${xPhai(DAY) + 3} 170 ${xPhai(DAY) + 1} ${DAY}`}
        fill="none"
        stroke="#FFFFF4"
        strokeWidth={3.2}
        strokeLinecap="round"
      />
      <path
        d={`M${xTrai(DAY) - 2} ${DAY + 1}C${xTrai(DAY) + 30} ${DAY + 2} ${xPhai(DAY) - 30} ${DAY - 1} ${xPhai(DAY) + 2} ${DAY}`}
        fill="none"
        stroke="#FFFFF4"
        strokeWidth={3.2}
        strokeLinecap="round"
      />
      <ellipse cx={(xTrai(TREN) + xPhai(TREN)) / 2} cy={TREN} rx={(xPhai(TREN) - xTrai(TREN)) / 2 + 3} ry={7} fill="none" stroke="#FFFFF4" strokeWidth={3} />
      {/* Chú thích từng lớp */}
      {khoi.map((k, i) => {
        const giua = (k.tren + k.duoi) / 2;
        const yChu = yChuCua.get(i) ?? giua;
        const xDiem = (xTrai(giua) + xPhai(giua)) / 2 + 22;
        return (
          <g key={`chu-${k.loai}`} className="ly-cat-lop-chu">
            <circle cx={xDiem} cy={giua} r={3} fill="#FFFFF4" />
            <path
              d={`M${xDiem} ${giua}C${xDiem + 20} ${giua - 2} ${xPhai(giua) + 4} ${yChu + 4} ${xPhai(TREN) + 14} ${yChu - 4}`}
              fill="none"
              stroke="#FFFFF4"
              strokeWidth={2}
              strokeLinecap="round"
            />
            <text x={xPhai(TREN) + 18} y={yChu - 6} fill="#FFFFF4">
              {k.nhan.length > 16 ? `${k.nhan.slice(0, 15)}…` : k.nhan}
            </text>
            <text x={xPhai(TREN) + 18} y={yChu + 18} fill="#FFFFF4">
              {k.luong}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
