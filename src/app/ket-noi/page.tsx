import { HinhVe } from "@/components/HinhVe";
import { docBien } from "@/lib/env";
import { docKhoCuaChu, layQuyenChu } from "@/lib/quyen";
import { ChonKho } from "./ChonKho";

export const dynamic = "force-dynamic";

export default async function KetNoiPage() {
  const quyen = await layQuyenChu();
  const folderId = docBien("DRIVE_FOLDER_ID");
  const sheetId = docBien("SHEET_ID");
  const kho = await docKhoCuaChu(quyen);

  return (
    <div className="khung">
      <header className="dau">
        <div className="vung kn-dau">
          <h1 className="tieu-de">Chọn nơi lưu nhật ký</h1>
          <p>Chỉ làm một lần. Website chỉ mở được đúng hai mục bạn chọn và những gì nó tự tạo.</p>
        </div>
      </header>
      <main className="vung kn-than">
        <ChonKho
          folder={kho.folder}
          sheet={kho.sheet}
          folderId={folderId}
          sheetId={sheetId}
          apiKey={docBien("NEXT_PUBLIC_GOOGLE_API_KEY")}
          projectNumber={docBien("NEXT_PUBLIC_GOOGLE_PROJECT_NUMBER")}
          thieuQuyenDrive={quyen.thieuQuyenDrive}
          hinhFolder={<HinhVe ten="tui-hat" />}
          hinhSheet={<HinhVe ten="hop-sheet" />}
        />
      </main>
    </div>
  );
}
