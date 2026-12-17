"use client";

import { useRef } from "react";
import { useFormStatus } from "react-dom";

function NutGui({ nhan }: { nhan: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="nut nut-nguy" disabled={pending}>
      {pending ? "Đang xử lý…" : nhan}
    </button>
  );
}

/**
 * Nút cần hỏi lại trước khi làm (ví dụ Xoá). Bấm Huỷ thì không có gì thay đổi (FR-08 AC2).
 * hanhDong là server action nhận FormData có trường id.
 */
export function NutXacNhan({
  id,
  nhanNut,
  className,
  tieuDe,
  moTa,
  nhanXacNhan,
  hanhDong,
}: {
  id: string;
  nhanNut: string;
  className?: string;
  tieuDe: string;
  moTa?: string;
  nhanXacNhan: string;
  hanhDong: (du: FormData) => Promise<void>;
}) {
  const hop = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" className={className ?? "nut nut-chu"} onClick={() => hop.current?.showModal()}>
        {nhanNut}
      </button>
      <dialog ref={hop} className="hop-thoai" aria-labelledby={`hop-${id}-tieu-de`}>
        <form action={hanhDong} className="hop-thoai-than">
          <input type="hidden" name="id" value={id} />
          <h2 id={`hop-${id}-tieu-de`} className="tieu-de-2">
            {tieuDe}
          </h2>
          {moTa ? <p className="hop-thoai-mo-ta">{moTa}</p> : null}
          <div className="hop-thoai-nut">
            <button type="button" className="nut nut-vien" onClick={() => hop.current?.close()} autoFocus>
              Huỷ
            </button>
            <NutGui nhan={nhanXacNhan} />
          </div>
        </form>
      </dialog>
    </>
  );
}
