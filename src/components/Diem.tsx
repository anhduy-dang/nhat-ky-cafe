import { HatDiem } from "./BieuTuong";
import { so } from "@/lib/dinh-dang";

/** 5 hạt cafe và con số, ví dụ 4,5 (BR-04). */
export function DiemHat({ diem, size = 28 }: { diem: number; size?: number }) {
  return (
    <div className="diem-hat">
      <span role="img" aria-label={`${so(diem)} trên 5`} className="diem-hat-hang">
        {[1, 2, 3, 4, 5].map((i) => (
          <HatDiem key={i} size={size} phan={diem >= i ? 1 : diem >= i - 0.5 ? 0.5 : 0} />
        ))}
      </span>
      <span className="diem-hat-so" aria-hidden="true">
        {so(diem)}
      </span>
    </div>
  );
}

/** Điểm gọn trên thẻ món: một hạt và con số. */
export function DiemNho({ diem }: { diem: number }) {
  return (
    <span className="diem-nho" aria-label={`${so(diem)} điểm`}>
      <HatDiem phan={1} size={15} />
      {so(diem)}
    </span>
  );
}
