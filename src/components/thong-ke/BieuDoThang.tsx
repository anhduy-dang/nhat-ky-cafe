import type { CotThang } from "@/lib/thong-ke";

// Biểu đồ cột "Số món theo tháng", nét hơi run như vẽ tay. Vẽ 2 bản: máy tính (rộng) và điện thoại (cao),
// để chữ trên biểu đồ luôn đủ lớn. Bấm vào một cột để xem tháng đó.

type KichThuoc = {
  rong: number;
  day: number;
  caoToiDa: number;
  coSo: number;
  coThang: number;
  yThang: number;
};

const PC: KichThuoc = { rong: 1150, day: 170, caoToiDa: 140, coSo: 19, coThang: 17, yThang: 198 };
const DT: KichThuoc = { rong: 640, day: 260, caoToiDa: 232, coSo: 26, coThang: 24, yThang: 294 };

// Độ lệch nhỏ, cố định theo vị trí, để cột trông như vẽ tay mà không đổi giữa các lần mở.
const lech = (i: number, k: number) => ((((i + 1) * 37 + k * 17) % 7) - 3) * 0.45;

function Ve({ cot, kt, lop, nhanThang }: { cot: CotThang[]; kt: KichThuoc; lop: string; nhanThang: (c: CotThang) => string }) {
  const lonNhat = Math.max(1, ...cot.map((c) => c.so));
  const o = kt.rong / cot.length;
  const rongCot = Math.min(o * 0.6, 130);
  return (
    <svg viewBox={`0 -8 ${kt.rong} ${kt.yThang + 16}`} className={`bd-thang ${lop}`} role="group" aria-label="Số món theo tháng">
      {cot.map((c, i) => {
        const giua = o * i + o / 2;
        const x0 = giua - rongCot / 2;
        const x1 = giua + rongCot / 2;
        const cao = c.so === 0 ? 0 : Math.max(6, (c.so / lonNhat) * kt.caoToiDa);
        const tren = kt.day - cao;
        const d =
          `M${(x0 + lech(i, 1)).toFixed(1)} ${kt.day}L${(x0 + lech(i, 2)).toFixed(1)} ${(tren + lech(i, 3)).toFixed(1)}` +
          `L${giua.toFixed(1)} ${(tren + lech(i, 4)).toFixed(1)}L${(x1 + lech(i, 5)).toFixed(1)} ${(tren + lech(i, 6)).toFixed(1)}` +
          `L${(x1 + lech(i, 7)).toFixed(1)} ${kt.day}`;
        return (
          <a key={c.khoa} href={`/thong-ke?xem=${c.khoa}`} aria-label={`${nhanThang(c)}: ${c.so} món`} className="bd-cot">
            {/* Vùng bấm phủ cả cột, kể cả cột thấp. */}
            <rect x={o * i} y={-8} width={o} height={kt.yThang + 16} fill="transparent" />
            {cao > 0 ? (
              <>
                <path d={`${d}Z`} fill={c.dam ? "#886828" : "#DCCFAB"} transform="translate(3 2)" />
                <path d={d} fill="none" stroke="#33270F" strokeWidth={2.2} strokeLinejoin="round" strokeLinecap="round" />
              </>
            ) : null}
            <text
              x={giua}
              y={tren - 9}
              textAnchor="middle"
              fontWeight={700}
              fontSize={kt.coSo}
              fill="#33270F"
              className="bd-chu"
            >
              {c.so}
            </text>
            <text
              x={giua}
              y={kt.yThang}
              textAnchor="middle"
              fontSize={kt.coThang}
              fill={c.dam ? "#33270F" : "#625955"}
              fontWeight={c.dam ? 700 : 400}
              className="bd-chu"
            >
              {c.nhan}
            </text>
          </a>
        );
      })}
      <path
        d={`M0 ${kt.day}C${kt.rong * 0.25} ${kt.day - 2} ${kt.rong * 0.66} ${kt.day + 2} ${kt.rong} ${kt.day}`}
        stroke="#7C726E"
        strokeWidth={5}
        fill="none"
      />
    </svg>
  );
}

export function BieuDoThang({ cot }: { cot: CotThang[] }) {
  const nhanThang = (c: CotThang) => `Tháng ${Number(c.khoa.slice(5, 7))}/${c.khoa.slice(0, 4)}`;
  return (
    <>
      <Ve cot={cot} kt={PC} lop="chi-pc" nhanThang={nhanThang} />
      <Ve cot={cot} kt={DT} lop="chi-dt" nhanThang={nhanThang} />
    </>
  );
}
