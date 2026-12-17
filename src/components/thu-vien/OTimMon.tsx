"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { IconTim } from "../BieuTuong";

/** Ô tìm món, quán, nguyên liệu. Gõ tới đâu lọc tới đó; từ khoá nằm trên địa chỉ trang. */
export function OTimMon({ vien, nhan = "Tìm món, quán, nguyên liệu" }: { vien?: boolean; nhan?: string }) {
  const router = useRouter();
  const duong = usePathname();
  const sp = useSearchParams();
  const [chu, setChu] = useState(sp.get("q") ?? "");
  const hen = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Đồng bộ khi bấm Xoá bộ lọc hoặc Quay lại.
  const qTrenDiaChi = sp.get("q") ?? "";
  const [qCu, setQCu] = useState(qTrenDiaChi);
  if (qTrenDiaChi !== qCu) {
    setQCu(qTrenDiaChi);
    setChu(qTrenDiaChi);
  }

  useEffect(() => () => {
    if (hen.current) clearTimeout(hen.current);
  }, []);

  function doi(v: string) {
    setChu(v);
    if (hen.current) clearTimeout(hen.current);
    hen.current = setTimeout(() => {
      const p = new URLSearchParams(sp.toString());
      if (v.trim()) p.set("q", v.trim());
      else p.delete("q");
      p.delete("xem");
      p.delete("da_xoa");
      const s = p.toString();
      router.replace(s ? `${duong}?${s}` : duong, { scroll: false });
    }, 300);
  }

  return (
    <form role="search" className={vien ? "o-tim o-tim-vien" : "o-tim"} onSubmit={(e) => e.preventDefault()}>
      <IconTim />
      <input
        type="search"
        name="q"
        aria-label={nhan}
        placeholder={nhan}
        value={chu}
        onChange={(e) => doi(e.target.value)}
        autoComplete="off"
        enterKeyHint="search"
      />
    </form>
  );
}
