"use client";

export default function LoiTrang({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="giua">
      <h1>Chưa mở được nhật ký</h1>
      <p className="mo-ta">Website chưa kết nối được kho dữ liệu. Kiểm tra mạng rồi thử lại.</p>
      <button type="button" className="nut nut-chinh" onClick={() => reset()}>
        Thử lại
      </button>
    </main>
  );
}
