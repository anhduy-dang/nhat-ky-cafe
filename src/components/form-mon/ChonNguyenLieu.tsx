"use client";

import { useId, useState } from "react";
import { IconTim } from "../BieuTuong";
import { HinhVeMon } from "../HinhVe";
import { taoNguyenLieuNhanh } from "@/app/mon/hanh-dong";
import { NHOM_NGUYEN_LIEU, nhanCua } from "@/lib/danh-muc";
import { chuanHoaTen, gonTen, khopTuKhoa } from "@/lib/dinh-dang";
import { hinhChoNguyenLieu } from "@/lib/hinh";

export type NguyenLieuGon = { id: string; ten: string; nhom: string; trang_thai: string };

type Goi = { kieu: "co"; nl: NguyenLieuGon } | { kieu: "tao"; ten: string };

/**
 * Ô tìm hoặc tạo nguyên liệu (FR-03). Gợi ý không phân biệt dấu; nguyên liệu đã ẩn không hiện (BR-05).
 * Chưa có thì tạo mới tại chỗ, dữ liệu khác trên biểu mẫu giữ nguyên.
 */
export function ChonNguyenLieu({
  tatCa,
  daChon,
  them,
  daThemVaoDanhMuc,
  coLoi,
  moTaLoi,
  khoa,
}: {
  tatCa: NguyenLieuGon[];
  daChon: string[];
  them: (nl: NguyenLieuGon) => void;
  daThemVaoDanhMuc: (nl: NguyenLieuGon) => void;
  coLoi?: boolean;
  moTaLoi?: string;
  khoa?: boolean;
}) {
  const ma = useId();
  const [q, setQ] = useState("");
  const [mo, setMo] = useState(false);
  const [dangChon, setDangChon] = useState(0);
  const [taoTen, setTaoTen] = useState<string | null>(null);
  const [dangTao, setDangTao] = useState(false);
  const [thongBao, setThongBao] = useState("");
  const [daCo, setDaCo] = useState<NguyenLieuGon | null>(null);

  const chuoi = q.trim();
  const goiY: Goi[] = [];
  if (chuoi) {
    const khop = tatCa
      .filter((n) => n.trang_thai === "dang_dung" && !daChon.includes(n.id) && khopTuKhoa(chuoi, n.ten))
      .slice(0, 8);
    khop.forEach((nl) => goiY.push({ kieu: "co", nl }));
    const trungHet = tatCa.some((n) => n.trang_thai === "dang_dung" && chuanHoaTen(n.ten) === chuanHoaTen(chuoi));
    if (!trungHet) goiY.push({ kieu: "tao", ten: gonTen(chuoi) });
  }
  const hienDs = mo && goiY.length > 0 && taoTen == null;

  function chonGoi(g: Goi) {
    if (g.kieu === "co") {
      them(g.nl);
      setQ("");
      setMo(false);
      setThongBao("");
    } else {
      setTaoTen(g.ten);
      setThongBao("");
      setDaCo(null);
    }
  }

  async function tao(nhom: string) {
    if (!taoTen || dangTao) return;
    setDangTao(true);
    try {
      const kq = await taoNguyenLieuNhanh(crypto.randomUUID(), taoTen, nhom);
      if (kq.ok) {
        const nl = { id: kq.nl.id, ten: kq.nl.ten, nhom: kq.nl.nhom, trang_thai: kq.nl.trang_thai };
        daThemVaoDanhMuc(nl);
        them(nl);
        setTaoTen(null);
        setQ("");
        setThongBao(`Đã tạo “${nl.ten}” trong danh mục.`);
      } else {
        setThongBao(kq.loi);
        if (kq.daCo) setDaCo({ id: kq.daCo.id, ten: kq.daCo.ten, nhom: kq.daCo.nhom, trang_thai: kq.daCo.trang_thai });
      }
    } catch {
      setThongBao("Chưa tạo được. Kiểm tra mạng rồi thử lại.");
    } finally {
      setDangTao(false);
    }
  }

  return (
    <div className="chon-nl">
      <div className={`o-tim o-tim-vien${coLoi ? " co-loi" : ""}`}>
        <IconTim />
        <input
          id="truong-thanhPhan"
          type="search"
          role="combobox"
          aria-label="Tìm hoặc tạo nguyên liệu"
          aria-expanded={hienDs}
          aria-controls={`${ma}-ds`}
          aria-autocomplete="list"
          aria-activedescendant={hienDs ? `${ma}-${dangChon}` : undefined}
          aria-invalid={coLoi || undefined}
          aria-describedby={moTaLoi}
          placeholder="Tìm hoặc tạo nguyên liệu"
          autoComplete="off"
          value={q}
          disabled={khoa}
          onChange={(e) => {
            setQ(e.target.value);
            setMo(true);
            setDangChon(0);
            setTaoTen(null);
            setDaCo(null);
          }}
          onFocus={() => setMo(true)}
          onBlur={() => setTimeout(() => setMo(false), 150)}
          onKeyDown={(e) => {
            if (!hienDs) return;
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setDangChon((i) => Math.min(i + 1, goiY.length - 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setDangChon((i) => Math.max(i - 1, 0));
            } else if (e.key === "Enter") {
              e.preventDefault();
              const g = goiY[dangChon];
              if (g) chonGoi(g);
            } else if (e.key === "Escape") {
              setMo(false);
            }
          }}
        />
      </div>
      {hienDs ? (
        <ul id={`${ma}-ds`} role="listbox" className="chon-nl-ds" aria-label="Gợi ý nguyên liệu">
          {goiY.map((g, i) => (
            <li
              key={g.kieu === "co" ? g.nl.id : "tao"}
              id={`${ma}-${i}`}
              role="option"
              aria-selected={i === dangChon}
              className="chon-nl-muc"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => chonGoi(g)}
            >
              {g.kieu === "co" ? (
                <>
                  <span className="chon-nl-hinh">
                    <HinhVeMon ten={hinhChoNguyenLieu(g.nl)} />
                  </span>
                  <span>
                    <span className="chon-nl-ten">{g.nl.ten}</span>
                    <span className="chon-nl-nhom">{nhanCua(NHOM_NGUYEN_LIEU, g.nl.nhom)}</span>
                  </span>
                </>
              ) : (
                <span className="chon-nl-tao">Tạo mới “{g.ten}”</span>
              )}
            </li>
          ))}
        </ul>
      ) : null}
      {taoTen != null ? (
        <fieldset className="chon-nl-nhom-hop">
          <legend>“{taoTen}” thuộc nhóm nào?</legend>
          <div className="hang-chip">
            {NHOM_NGUYEN_LIEU.map((n) => (
              <button key={n.ma} type="button" className="chip" disabled={dangTao} onClick={() => tao(n.ma)}>
                {n.nhan}
              </button>
            ))}
            <button type="button" className="nut-chu-gach" onClick={() => setTaoTen(null)}>
              Huỷ
            </button>
          </div>
        </fieldset>
      ) : null}
      {thongBao ? (
        <p className={daCo ? "loi-o" : "goi-y"} role="status">
          {thongBao}
          {daCo && !daChon.includes(daCo.id) ? (
            <>
              {" "}
              <button
                type="button"
                className="nut-chu-gach"
                onClick={() => {
                  daThemVaoDanhMuc(daCo);
                  them(daCo);
                  setTaoTen(null);
                  setQ("");
                  setDaCo(null);
                  setThongBao("");
                }}
              >
                Dùng “{daCo.ten}”
              </button>
            </>
          ) : null}
        </p>
      ) : null}
    </div>
  );
}
