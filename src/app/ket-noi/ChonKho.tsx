"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type ReactNode } from "react";
import { IconDaChon } from "@/components/BieuTuong";
import type { TrangThaiMuc } from "@/lib/kho";
import { dangNhapTaiKhoanKhac } from "../actions";
import { hoanTatKetNoi, layTokenPicker } from "./actions";

/* eslint-disable @typescript-eslint/no-explicit-any */
declare global {
  interface Window {
    gapi?: any;
    google?: any;
  }
}

type Loai = "folder" | "sheet";

let napPickerPromise: Promise<void> | null = null;

/** Nạp thư viện Google Picker một lần. */
function napPicker(): Promise<void> {
  if (napPickerPromise) return napPickerPromise;
  napPickerPromise = new Promise<void>((resolve, reject) => {
    const xong = () => window.gapi.load("picker", { callback: () => resolve(), onerror: reject });
    if (window.gapi) return xong();
    const s = document.createElement("script");
    s.src = "https://apis.google.com/js/api.js";
    s.async = true;
    s.onload = xong;
    s.onerror = () => {
      napPickerPromise = null;
      reject(new Error("Không tải được Google Picker"));
    };
    document.head.appendChild(s);
  });
  return napPickerPromise;
}

const MIME_FOLDER = "application/vnd.google-apps.folder";
const MIME_SHEET = "application/vnd.google-apps.spreadsheet";

type Props = {
  folder: TrangThaiMuc;
  sheet: TrangThaiMuc;
  folderId: string;
  sheetId: string;
  apiKey: string;
  projectNumber: string;
  thieuQuyenDrive: boolean;
  hinhFolder: ReactNode;
  hinhSheet: ReactNode;
};

export function ChonKho(p: Props) {
  const router = useRouter();
  const [loi, setLoi] = useState<string | null>(null);
  const [dangMo, setDangMo] = useState<Loai | null>(null);
  const [dangLuu, batDauLuu] = useTransition();

  const duHaiMuc = p.folder === "da-chon" && p.sheet === "da-chon";

  async function moPicker(loai: Loai) {
    setLoi(null);
    setDangMo(loai);
    try {
      const [token] = await Promise.all([layTokenPicker(), napPicker()]);
      const g = window.google.picker;
      const idCanChon = loai === "folder" ? p.folderId : p.sheetId;
      const view = new g.DocsView(loai === "folder" ? g.ViewId.FOLDERS : g.ViewId.SPREADSHEETS)
        .setMimeTypes(loai === "folder" ? MIME_FOLDER : MIME_SHEET)
        .setMode(g.DocsViewMode.LIST);
      if (loai === "folder") view.setIncludeFolders(true).setSelectFolderEnabled(true);
      // Chỉ hiện đúng mục cần chọn.
      if (typeof view.setFileIds === "function") view.setFileIds(idCanChon);

      const picker = new g.PickerBuilder()
        .addView(view)
        .setOAuthToken(token)
        .setDeveloperKey(p.apiKey)
        .setAppId(p.projectNumber)
        .setLocale("vi")
        .setTitle(loai === "folder" ? "Chọn folder ảnh" : "Chọn file Google Sheet")
        .setCallback((data: any) => {
          if (data.action === g.Action.CANCEL) setDangMo(null);
          if (data.action !== g.Action.PICKED) return;
          setDangMo(null);
          const idDaChon = data.docs?.[0]?.id;
          if (idDaChon !== idCanChon) {
            setLoi(
              loai === "folder"
                ? `Bạn vừa chọn nhầm folder. Hãy chọn đúng folder ảnh có ID ${p.folderId}.`
                : `Bạn vừa chọn nhầm file. Hãy chọn đúng file Google Sheet có ID ${p.sheetId}.`,
            );
            return;
          }
          // Máy chủ gọi thử API để xác nhận "Đã chọn".
          router.refresh();
        })
        .build();
      picker.setVisible(true);
    } catch {
      setDangMo(null);
      setLoi("Chưa mở được khung chọn của Google. Tải lại trang rồi thử lại.");
    }
  }

  function hoanTat() {
    setLoi(null);
    batDauLuu(async () => {
      const kq = await hoanTatKetNoi();
      if (kq?.loi) setLoi(kq.loi);
    });
  }

  return (
    <>
      {p.thieuQuyenDrive ? (
        <div className="kn-cuoi" style={{ marginTop: 0 }}>
          <p className="thong-bao-loi" role="alert">
            Lúc đăng nhập, website chưa được cho phép dùng Google Drive. Đăng nhập lại và tích ô cho phép xem, sửa
            các tệp mà website dùng.
          </p>
          <form action={dangNhapTaiKhoanKhac}>
            <button type="submit" className="nut nut-vien">
              Đăng nhập lại
            </button>
          </form>
        </div>
      ) : null}
      <div>
        <MucKho
          ten="Folder ảnh"
          moTa="Chứa ảnh món bạn tải lên"
          hinh={p.hinhFolder}
          trangThai={p.folder}
          dangMo={dangMo === "folder"}
          onChon={() => moPicker("folder")}
          tenLoai="folder"
        />
        <MucKho
          ten="File Google Sheet"
          moTa="Chứa món, thành phần, nguyên liệu"
          hinh={p.hinhSheet}
          trangThai={p.sheet}
          dangMo={dangMo === "sheet"}
          onChon={() => moPicker("sheet")}
          tenLoai="file Google Sheet"
        />
      </div>
      <div className="kn-cuoi">
        {loi ? (
          <p className="thong-bao-loi" role="alert">
            {loi}
          </p>
        ) : null}
        {duHaiMuc ? (
          <button type="button" className="nut nut-chinh nut-rong" onClick={hoanTat} disabled={dangLuu}>
            {dangLuu ? "Đang chuẩn bị file Sheet…" : "Tiếp tục"}
          </button>
        ) : (
          <button type="button" className="nut nut-khoa" disabled>
            Chọn đủ hai mục để tiếp tục
          </button>
        )}
      </div>
    </>
  );
}

function MucKho(props: {
  ten: string;
  moTa: string;
  hinh: ReactNode;
  trangThai: TrangThaiMuc;
  dangMo: boolean;
  onChon: () => void;
  tenLoai: string;
}) {
  const ghiChu =
    props.trangThai === "sai-loai"
      ? `ID này không phải ${props.tenLoai}. Kiểm tra lại biến môi trường.`
      : props.trangThai === "loi"
        ? "Chưa kiểm tra được với Google. Tải lại trang để thử lại."
        : null;
  return (
    <div className="kn-muc">
      <span className="kn-muc-hinh">{props.hinh}</span>
      <span className="kn-muc-chu">
        <span className="kn-muc-ten">{props.ten}</span>
        <span className="kn-muc-mo-ta">{props.moTa}</span>
        {ghiChu ? <span className="kn-loi-muc">{ghiChu}</span> : null}
      </span>
      {props.trangThai === "da-chon" ? (
        <span className="kn-da-chon">
          <IconDaChon />
          Đã chọn
        </span>
      ) : (
        <button type="button" className="nut nut-vien" onClick={props.onChon} disabled={props.dangMo}>
          {props.dangMo ? "Đang mở…" : "Chọn"}
        </button>
      )}
    </div>
  );
}
