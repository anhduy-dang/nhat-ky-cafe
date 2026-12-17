import { redirect } from "next/navigation";
import { Ke } from "@/components/BieuTuong";
import { HinhVe } from "@/components/HinhVe";
import { bienConThieu } from "@/lib/env";

export const dynamic = "force-dynamic";

export default function ChuaCauHinhPage() {
  const thieu = bienConThieu();
  if (thieu.length === 0) redirect("/");
  return (
    <main className="giua">
      <div className="giua-hinh">
        <HinhVe ten="ly-trong" />
        <Ke />
      </div>
      <h1>Chưa cấu hình xong</h1>
      <p className="mo-ta">
        Website còn thiếu {thieu.length} mục dưới đây. Làm xong trên Vercel thì vào Deployments và bấm Redeploy.
      </p>
      <ul className="ds-bien">
        {thieu.map((b) => (
          <li key={b.ten}>
            <code>{b.ten}</code>
            <span className="ds-bien-mo-ta">{b.huongDan}</span>
          </li>
        ))}
      </ul>
    </main>
  );
}
