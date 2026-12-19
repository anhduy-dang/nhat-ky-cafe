"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { IconDong } from "../BieuTuong";
import { HinhVeMon } from "../HinhVe";
import { LyCatLop } from "../LyCatLop";
import { ChamDiem } from "./ChamDiem";
import { ChonAnh, type AnhDangChon } from "./ChonAnh";
import { ChonNguyenLieu, type NguyenLieuGon } from "./ChonNguyenLieu";
import { luuMon } from "@/app/mon/hanh-dong";
import { CACH_PHA, CO_XAY, DON_VI, GIOI_HAN, HUONG_VI, NONG_LANH, SO_HUONG_VI_TOI_DA } from "@/lib/danh-muc";
import { docGia, docSo } from "@/lib/dinh-dang";
import { hinhChoNguyenLieu } from "@/lib/hinh";
import { tinhLop } from "@/lib/ly-cat-lop";
import { kiemTraMon, loiSoLuong, type LoiMon, type MonNhap } from "@/lib/mon";

const MAT_MANG = "Chưa lưu được. Kiểm tra mạng rồi thử lại.";
const BO_MON = "Bỏ món đang ghi?";

// Thứ tự ô để đưa con trỏ tới lỗi đầu tiên.
const THU_TU_LOI = ["chung", "anh", "ten", "ngay", "nongLanh", "tenQuan", "gia", "thanhPhan", "cachPha", "nuocG", "nhietDoC", "thoiGian", "coXay", "cacBuoc", "diem", "huongVi", "camNhan"];

function Chip({ chon, onClick, children, disabled }: { chon: boolean; onClick: () => void; children: React.ReactNode; disabled?: boolean }) {
  return (
    <button type="button" className="chip" aria-pressed={chon} onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
}

function Loi({ id, loi }: { id: string; loi?: string }) {
  if (!loi) return null;
  return (
    <p id={`loi-${id}`} className="loi-o">
      {loi}
    </p>
  );
}

/** Thuộc tính chung cho ô nhập có thể báo lỗi. */
const oLoi = (id: string, loi: LoiMon) => ({
  id: `truong-${id}`,
  "aria-invalid": loi[id] ? true : undefined,
  "aria-describedby": loi[id] ? `loi-${id}` : undefined,
});

export type FormMonProps = {
  cheDo: "tao" | "sua";
  banDau: MonNhap;
  anhCu: string[];
  nguyenLieu: NguyenLieuGon[];
  tenQuan: string[];
  homNay: string;
};

/** Biểu mẫu thêm, sửa, pha lại món (M3). */
export function FormMon({ cheDo, banDau, anhCu, nguyenLieu, tenQuan, homNay }: FormMonProps) {
  const router = useRouter();
  const [m, setM] = useState<MonNhap>(banDau);
  const [dsNl, setDsNl] = useState<NguyenLieuGon[]>(nguyenLieu);
  const [anh, setAnh] = useState<AnhDangChon[]>(() =>
    anhCu.map((duong) => ({ khoa: duong, trangThai: "xong", duong, xemTruoc: `/${duong}`, tep: null })),
  );
  const [loiAnh, setLoiAnh] = useState("");
  const [loi, setLoi] = useState<LoiMon>({});
  const [daBamLuu, setDaBamLuu] = useState(false);
  const [dangLuu, batDauLuu] = useTransition();
  const daLuu = useRef(false);
  const daGiuLui = useRef(false);

  const nlTheoId = useMemo(() => new Map(dsNl.map((n) => [n.id, n])), [dsNl]);
  const tuPha = m.loai === "tu_pha";

  // Có thay đổi chưa lưu không (để hỏi trước khi thoát, BRD mục 11).
  const [banDauJson] = useState(() => JSON.stringify({ ...banDau, anhIds: anhCu }));
  const hienTai = { ...m, anhIds: anh.map((a) => a.duong ?? a.khoa) };
  const coThayDoi = JSON.stringify(hienTai) !== banDauJson;
  const coThayDoiRef = useRef(coThayDoi);
  useEffect(() => {
    coThayDoiRef.current = coThayDoi;
  });

  useEffect(() => {
    const truocKhiDong = (e: BeforeUnloadEvent) => {
      if (coThayDoiRef.current && !daLuu.current) {
        e.preventDefault();
        e.returnValue = BO_MON;
      }
    };
    // Bấm một liên kết trong website khi đang ghi dở.
    const bamLienKet = (e: MouseEvent) => {
      if (!coThayDoiRef.current || daLuu.current || e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      if (url.pathname === location.pathname && url.search === location.search) return;
      if (!window.confirm(BO_MON)) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    // Bấm nút Lùi của trình duyệt hoặc vuốt lùi trên điện thoại: đã có một mục lịch sử chặn sẵn (xem dưới),
    // nên lùi chỉ về lại chính trang này. Hỏi trước, đồng ý thì lùi tiếp thật.
    const khiLui = () => {
      if (!daGiuLui.current || daLuu.current) return;
      if (!coThayDoiRef.current || window.confirm(BO_MON)) {
        daGiuLui.current = false;
        history.back();
      } else {
        history.pushState(history.state, "", location.href);
      }
    };
    window.addEventListener("beforeunload", truocKhiDong);
    document.addEventListener("click", bamLienKet, true);
    window.addEventListener("popstate", khiLui);
    return () => {
      window.removeEventListener("beforeunload", truocKhiDong);
      document.removeEventListener("click", bamLienKet, true);
      window.removeEventListener("popstate", khiLui);
    };
  }, []);

  // Lần đầu có thay đổi: thêm một mục lịch sử trùng địa chỉ, để nút Lùi không rời trang ngay.
  useEffect(() => {
    if (coThayDoi && !daGiuLui.current) {
      daGiuLui.current = true;
      history.pushState(history.state, "", location.href);
    }
  }, [coThayDoi]);

  function dat<K extends keyof MonNhap>(k: K, v: MonNhap[K]) {
    setM((cu) => ({ ...cu, [k]: v }));
    if (daBamLuu) setLoi((cu) => ({ ...cu, [k]: "" }));
  }

  // Đổi loại món: hỏi trước khi bỏ các trường riêng của loại cũ.
  function doiLoai(loai: MonNhap["loai"]) {
    if (loai === m.loai) return;
    const coTruongRieng = tuPha
      ? Boolean(m.cachPha || m.nuocG || m.nhietDoC || m.thoiGian || m.coXay || m.cacBuoc)
      : Boolean(m.tenQuan || m.gia);
    if (coTruongRieng && !window.confirm(tuPha ? "Đổi loại sẽ xoá thông tin cách pha. Đổi chứ?" : "Đổi loại sẽ xoá thông tin quán. Đổi chứ?"))
      return;
    setM((cu) =>
      tuPha
        ? { ...cu, loai, cachPha: "", nuocG: "", nhietDoC: "", thoiGian: "", coXay: "", cacBuoc: "" }
        : { ...cu, loai, tenQuan: "", gia: "" },
    );
    setLoi({});
  }

  function themTp(nl: NguyenLieuGon) {
    setM((cu) => {
      if (cu.thanhPhan.some((t) => t.nguyenLieuId === nl.id) || cu.thanhPhan.length >= GIOI_HAN.thanhPhan) return cu;
      return { ...cu, thanhPhan: [...cu.thanhPhan, { id: crypto.randomUUID(), nguyenLieuId: nl.id, soLuong: "", donVi: "g" }] };
    });
    setLoi((cu) => ({ ...cu, thanhPhan: "" }));
  }

  function suaTp(id: string, moi: Partial<MonNhap["thanhPhan"][number]>) {
    setM((cu) => ({ ...cu, thanhPhan: cu.thanhPhan.map((t) => (t.id === id ? { ...t, ...moi } : t)) }));
  }

  // Hình ly xem trước trên máy tính, đổi theo thành phần đang nhập.
  const lop = tuPha
    ? tinhLop(
        m.thanhPhan.map((t) => {
          const nl = nlTheoId.get(t.nguyenLieuId);
          const n = docSo(t.soLuong);
          return { ten: nl?.ten ?? "", nhom: nl?.nhom ?? "khac", so_luong: n != null && n > 0 ? n : null, don_vi: t.donVi };
        }),
        (() => {
          const n = docSo(m.nuocG);
          return n != null && n > 0 ? n : null;
        })(),
      )
    : [];

  function luu() {
    setDaBamLuu(true);
    const vao: MonNhap = { ...m, anhIds: anh.filter((a) => a.trangThai === "xong" && a.duong).map((a) => a.duong!) };
    const { loi: l } = kiemTraMon(vao, new Date());
    if (anh.some((a) => a.trangThai === "dang_tai")) l.anh = "Đợi ảnh tải lên xong rồi bấm Lưu.";
    else if (anh.some((a) => a.trangThai === "loi")) l.anh = "Còn ảnh chưa tải lên được: bấm Thử lại hoặc bỏ ảnh đó.";
    setLoi(l);
    const dau = THU_TU_LOI.find((k) => l[k]) ?? Object.keys(l).find((k) => l[k]);
    if (dau) {
      const o = document.getElementById(dau.startsWith("tp:") ? `so-luong-${dau.slice(3)}` : `truong-${dau}`);
      o?.scrollIntoView({ behavior: "smooth", block: "center" });
      (o as HTMLElement | null)?.focus?.({ preventScroll: true });
      return;
    }
    batDauLuu(async () => {
      try {
        const kq = await luuMon(vao, cheDo);
        if (kq.ok) {
          daLuu.current = true;
          router.push(`/mon/${kq.id}`);
          router.refresh();
        } else {
          setLoi(kq.loi);
        }
      } catch {
        setLoi({ chung: MAT_MANG });
      }
    });
  }

  const tenQuanGoiY = `${banDau.id}-quan`;

  return (
    <form
      className="form-mon"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (!dangLuu) luu();
      }}
    >
      <div className="form-mon-loai" role="group" aria-label="Loại món">
        <button type="button" aria-pressed={tuPha} onClick={() => doiLoai("tu_pha")}>
          Tự pha
        </button>
        <button type="button" aria-pressed={!tuPha} onClick={() => doiLoai("uong_ngoai")}>
          Uống ngoài
        </button>
      </div>

      <aside className="form-mon-ben">
        <div className="form-mon-xem-truoc" aria-hidden="true">
          <div className="form-mon-xem-hinh">{lop.length ? <LyCatLop lop={lop} nho /> : <HinhVeMon ten={tuPha ? "suada" : "latte"} nenNau />}</div>
        </div>
        <p className="goi-y form-mon-xem-chu">Hình ly đổi theo thành phần bạn nhập. Món chưa có ảnh sẽ dùng hình này trên kệ.</p>
        <ChonAnh ds={anh} datDs={setAnh} loi={loi.anh || loiAnh} datLoi={setLoiAnh} />
      </aside>

      <div className="form-mon-chinh">
        {loi.chung ? (
          <p className="thong-bao-khung" role="alert" id="truong-chung" tabIndex={-1}>
            {loi.chung}
          </p>
        ) : null}

        <div className="o-truong">
          <label htmlFor="truong-ten">Tên món</label>
          <input
            {...oLoi("ten", loi)}
            className="o-nhap"
            type="text"
            value={m.ten}
            maxLength={GIOI_HAN.tenMon + 10}
            placeholder="Ví dụ: Cà phê sữa đá"
            autoComplete="off"
            onChange={(e) => dat("ten", e.target.value)}
          />
          <Loi id="ten" loi={loi.ten} />
        </div>

        <div className="o-truong">
          <label htmlFor="truong-ngay">Ngày</label>
          <input {...oLoi("ngay", loi)} className="o-nhap" type="date" value={m.ngay} max={homNay} onChange={(e) => dat("ngay", e.target.value)} />
          <Loi id="ngay" loi={loi.ngay} />
        </div>

        <fieldset className="nhom-chon" id="truong-nongLanh">
          <legend>Nóng hay lạnh</legend>
          <div className="hang-chip">
            {NONG_LANH.map((n) => (
              <Chip key={n.ma} chon={m.nongLanh === n.ma} onClick={() => dat("nongLanh", m.nongLanh === n.ma ? "" : n.ma)}>
                {n.nhan}
              </Chip>
            ))}
          </div>
        </fieldset>

        {!tuPha ? (
          <section className="khoi-form">
            <h2 className="tieu-de-2">Ở quán nào</h2>
            <div className="o-truong">
              <label htmlFor="truong-tenQuan">Tên quán</label>
              <input
                {...oLoi("tenQuan", loi)}
                className="o-nhap"
                type="text"
                list={tenQuanGoiY}
                value={m.tenQuan}
                autoComplete="off"
                onChange={(e) => dat("tenQuan", e.target.value)}
              />
              <datalist id={tenQuanGoiY}>
                {tenQuan.map((q) => (
                  <option key={q} value={q} />
                ))}
              </datalist>
              <Loi id="tenQuan" loi={loi.tenQuan} />
            </div>
            <div className="o-truong">
              <label htmlFor="truong-gia">
                Giá <span className="nhan-phu">(đồng, không bắt buộc)</span>
              </label>
              <input
                {...oLoi("gia", loi)}
                className="o-nhap"
                type="text"
                inputMode="numeric"
                value={m.gia}
                onChange={(e) => dat("gia", e.target.value)}
                onBlur={() => {
                  const g = docGia(m.gia);
                  if (g != null && Number.isFinite(g)) dat("gia", g.toLocaleString("vi-VN"));
                }}
              />
              <Loi id="gia" loi={loi.gia} />
            </div>
          </section>
        ) : null}

        <section className="khoi-form">
          <h2 className="tieu-de-2">Thành phần</h2>
          {!tuPha ? <p className="goi-y goi-y-to">Không bắt buộc. Ghi những gì bạn nếm ra.</p> : null}
          {m.thanhPhan.length > 0 ? (
            <ul className="ds-tp-nhap" role="list">
              {m.thanhPhan.map((t) => {
                const nl = nlTheoId.get(t.nguyenLieuId);
                const ten = nl?.ten ?? "Nguyên liệu";
                const loiTp = loi[`tp:${t.id}`];
                return (
                  <li key={t.id} className="dong-tp-nhap">
                    <span className="dong-tp-nhap-hinh">{nl ? <HinhVeMon ten={hinhChoNguyenLieu(nl)} /> : null}</span>
                    <span className="dong-tp-nhap-ten">
                      {ten}
                      {nl?.trang_thai === "da_an" ? <span className="nhan-phu"> (đã ẩn)</span> : null}
                    </span>
                    <input
                      id={`so-luong-${t.id}`}
                      className="o-so"
                      aria-label={`Số lượng ${ten}`}
                      inputMode="decimal"
                      value={t.soLuong}
                      placeholder={tuPha ? "" : "–"}
                      aria-invalid={loiTp ? true : undefined}
                      aria-describedby={loiTp ? `loi-tp-${t.id}` : undefined}
                      onChange={(e) => {
                        suaTp(t.id, { soLuong: e.target.value });
                        if (loiTp) setLoi((cu) => ({ ...cu, [`tp:${t.id}`]: "" }));
                      }}
                      onBlur={(e) => {
                        // FR-03 AC3: báo ngay khi rời ô.
                        const l = loiSoLuong(e.target.value, tuPha && daBamLuu);
                        const coSo = e.target.value.trim() !== "";
                        setLoi((cu) => ({ ...cu, [`tp:${t.id}`]: coSo || daBamLuu ? (l ?? "") : "" }));
                      }}
                    />
                    <select
                      className="o-don-vi"
                      aria-label={`Đơn vị ${ten}`}
                      value={t.donVi}
                      onChange={(e) => suaTp(t.id, { donVi: e.target.value })}
                    >
                      {DON_VI.map((d) => (
                        <option key={d.ma} value={d.ma}>
                          {d.nhan}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      className="nut-icon"
                      aria-label={`Bỏ ${ten}`}
                      onClick={() => setM((cu) => ({ ...cu, thanhPhan: cu.thanhPhan.filter((x) => x.id !== t.id) }))}
                    >
                      <IconDong />
                    </button>
                    {loiTp ? (
                      <p id={`loi-tp-${t.id}`} className="loi-o dong-tp-nhap-loi">
                        {loiTp}
                      </p>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          ) : null}
          {m.thanhPhan.length < GIOI_HAN.thanhPhan ? (
            <ChonNguyenLieu
              tatCa={dsNl}
              daChon={m.thanhPhan.map((t) => t.nguyenLieuId)}
              them={themTp}
              daThemVaoDanhMuc={(nl) => setDsNl((cu) => (cu.some((x) => x.id === nl.id) ? cu : [...cu, nl]))}
              coLoi={Boolean(loi.thanhPhan)}
              moTaLoi={loi.thanhPhan ? "loi-thanhPhan" : undefined}
            />
          ) : (
            <p className="goi-y">Đã đủ {GIOI_HAN.thanhPhan} nguyên liệu.</p>
          )}
          <Loi id="thanhPhan" loi={loi.thanhPhan} />
        </section>

        {tuPha ? (
          <section className="khoi-form">
            <h2 className="tieu-de-2">Pha thế nào</h2>
            <fieldset className="nhom-chon" id="truong-cachPha" tabIndex={-1} aria-describedby={loi.cachPha ? "loi-cachPha" : undefined}>
              <legend>Cách pha</legend>
              <div className="hang-chip">
                {CACH_PHA.map((c) => (
                  <Chip key={c.ma} chon={m.cachPha === c.ma} onClick={() => dat("cachPha", c.ma)}>
                    {c.nhan}
                  </Chip>
                ))}
              </div>
              <Loi id="cachPha" loi={loi.cachPha} />
            </fieldset>
            <div className="hai-cot">
              <div className="o-truong">
                <label htmlFor="truong-nuocG">
                  Nước hoặc lượng chiết <span className="nhan-phu">(g)</span>
                </label>
                <input {...oLoi("nuocG", loi)} className="o-nhap" inputMode="decimal" value={m.nuocG} onChange={(e) => dat("nuocG", e.target.value)} />
                <Loi id="nuocG" loi={loi.nuocG} />
              </div>
              <div className="o-truong">
                <label htmlFor="truong-nhietDoC">
                  Nhiệt độ nước <span className="nhan-phu">(°C)</span>
                </label>
                <input {...oLoi("nhietDoC", loi)} className="o-nhap" inputMode="decimal" value={m.nhietDoC} onChange={(e) => dat("nhietDoC", e.target.value)} />
                <Loi id="nhietDoC" loi={loi.nhietDoC} />
              </div>
              <div className="o-truong">
                <label htmlFor="truong-thoiGian">Thời gian pha</label>
                <input
                  {...oLoi("thoiGian", loi)}
                  className="o-nhap"
                  inputMode="numeric"
                  placeholder="phút:giây"
                  value={m.thoiGian}
                  onChange={(e) => dat("thoiGian", e.target.value)}
                />
                <Loi id="thoiGian" loi={loi.thoiGian} />
              </div>
              <div className="o-truong">
                <label htmlFor="truong-coXay">Cỡ xay</label>
                <select {...oLoi("coXay", loi)} className="o-nhap" value={m.coXay} onChange={(e) => dat("coXay", e.target.value)}>
                  <option value="">Chưa chọn</option>
                  {CO_XAY.map((c) => (
                    <option key={c.ma} value={c.ma}>
                      {c.nhan}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="o-truong">
              <label htmlFor="truong-cacBuoc">Các bước</label>
              <textarea
                {...oLoi("cacBuoc", loi)}
                className="o-nhap o-dai"
                rows={4}
                placeholder="Ghi từng bước để lần sau pha lại"
                value={m.cacBuoc}
                onChange={(e) => dat("cacBuoc", e.target.value)}
              />
              <Loi id="cacBuoc" loi={loi.cacBuoc} />
            </div>
          </section>
        ) : null}

        <section className="khoi-form">
          <h2 className="tieu-de-2">Ngon không</h2>
          <ChamDiem diem={m.diem} datDiem={(d) => dat("diem", d)} />
          <fieldset className="nhom-chon" id="truong-huongVi">
            <legend className="an-chu">Hương vị</legend>
            <div className="hang-chip">
              {HUONG_VI.map((h) => {
                const chon = m.huongVi.includes(h.ma);
                return (
                  <Chip
                    key={h.ma}
                    chon={chon}
                    disabled={!chon && m.huongVi.length >= SO_HUONG_VI_TOI_DA}
                    onClick={() => dat("huongVi", chon ? m.huongVi.filter((x) => x !== h.ma) : [...m.huongVi, h.ma])}
                  >
                    {h.nhan}
                  </Chip>
                );
              })}
            </div>
            <Loi id="huongVi" loi={loi.huongVi} />
          </fieldset>
          <div className="o-truong">
            <label htmlFor="truong-camNhan">Cảm nhận</label>
            <textarea
              {...oLoi("camNhan", loi)}
              className="o-nhap o-dai"
              rows={4}
              placeholder="Viết như đang kể cho mình nghe"
              value={m.camNhan}
              onChange={(e) => dat("camNhan", e.target.value)}
            />
            <Loi id="camNhan" loi={loi.camNhan} />
          </div>
        </section>

        <div className="form-mon-nut">
          <button type="submit" className="nut nut-chinh form-mon-luu" disabled={dangLuu} aria-disabled={dangLuu}>
            {dangLuu ? "Đang lưu…" : "Lưu món"}
          </button>
          <button
            type="button"
            className="nut nut-chu chi-pc-inline"
            onClick={() => {
              if (coThayDoi && !window.confirm(BO_MON)) return;
              daLuu.current = true;
              if (window.history.length > 1) router.back();
              else router.push("/");
            }}
          >
            Huỷ
          </button>
        </div>
        {Object.values(loi).some(Boolean) && !loi.chung ? (
          <p className="loi-o" role="alert">
            Còn ô chưa đúng, xem chữ đỏ ở trên.
          </p>
        ) : null}
      </div>
    </form>
  );
}
