"use client";

import { HatDiem } from "../BieuTuong";
import { so } from "@/lib/dinh-dang";

/**
 * Chấm điểm bằng 5 hạt cafe (BR-04). Chạm hạt thứ n được n điểm; chạm lại hạt vừa chọn lấy nửa điểm.
 */
export function ChamDiem({ diem, datDiem }: { diem: number | null; datDiem: (d: number | null) => void }) {
  function cham(i: number) {
    if (diem === i) datDiem(i - 0.5 >= 1 ? i - 0.5 : i);
    else datDiem(i);
  }
  return (
    <div className="cham-diem">
      <div className="cham-diem-hang">
        <div role="group" aria-label="Điểm" className="cham-diem-hat">
          {[1, 2, 3, 4, 5].map((i) => (
            <button
              key={i}
              type="button"
              className="cham-diem-nut"
              aria-label={`${i} điểm${diem === i ? ", chạm lại để lấy nửa điểm" : ""}`}
              aria-pressed={diem != null && diem >= i - 0.5}
              onClick={() => cham(i)}
            >
              <HatDiem size={34} phan={diem == null ? 0 : diem >= i ? 1 : diem >= i - 0.5 ? 0.5 : 0} />
            </button>
          ))}
        </div>
        {diem != null ? (
          <>
            <span className="cham-diem-so" aria-live="polite">
              {so(diem)}
            </span>
            <button type="button" className="nut-chu-gach cham-diem-bo" onClick={() => datDiem(null)}>
              Bỏ điểm
            </button>
          </>
        ) : null}
      </div>
      <p className="goi-y">Chạm lại vào hạt vừa chọn để lấy nửa điểm.</p>
    </div>
  );
}
