# Nhật ký Cafe

Website ghi lại món cafe đã pha, đã uống và nguyên liệu. Bắt đầu từ `CLAUDE.md` và `docs/`.

## Giai đoạn 1 đã có
- Đăng nhập bằng Google. Tài khoản Google nào cũng đăng nhập được, nhưng chỉ tài khoản có quyền trên folder ảnh và file Sheet mới mở được dữ liệu.
- Màn hình chọn folder ảnh và file Google Sheet. Website tự tạo 3 trang tính `Mon`, `ThanhPhan`, `NguyenLieu`.
- Thư viện ở trạng thái chưa có món. Nguyên liệu, Thêm món, Thống kê, Cài đặt hiện "Sắp có".

## Cài đặt lần đầu

### 1. Google Cloud (làm một lần)
Vào https://console.cloud.google.com, chọn hoặc tạo một project.

1. **APIs & Services → Library**: bật **Google Drive API**, **Google Sheets API**, **Google Picker API**.
2. **Google Auth Platform → Branding**: đặt tên ứng dụng "Nhật ký cafe", email hỗ trợ là email của bạn.
3. **Audience**: chọn **External**, rồi bấm **Publish app** để chuyển sang **In production**. Nếu để ở **Testing**, Google bắt đăng nhập lại sau mỗi 7 ngày. Vì website chỉ xin quyền `drive.file` (quyền không nhạy cảm), Google không đòi xét duyệt.
4. **Data Access → Add or remove scopes**: thêm `.../auth/drive.file`.
5. **Clients → Create client** → loại **Web application**:
   - Authorized JavaScript origins: `https://<tên-website>.vercel.app`
   - Authorized redirect URIs: `https://<tên-website>.vercel.app/api/auth/callback/google`
   - Lưu lại **Client ID** và **Client secret**.
6. **Credentials → Create credentials → API key**. Bấm vào key vừa tạo:
   - Application restrictions: **Websites**, thêm `https://<tên-website>.vercel.app/*`.
   - API restrictions: chỉ chọn **Google Picker API**.
7. Trang chủ project (**Cloud overview → Dashboard**): chép **Project number** (một dãy số).

Folder ảnh và file Sheet phải nằm trong Google Drive của tài khoản bạn dùng để đăng nhập.

### 2. Vercel
1. **Add New → Project**, chọn repo `nhat-ky-cafe`, bấm **Deploy**. Lần đầu website sẽ hiện "Chưa cấu hình xong": đó là đúng.
2. **Settings → Environment Variables**, nhập 7 biến (đừng dán khoá bí mật vào chat hay vào code):

| Tên | Lấy ở đâu |
| --- | --- |
| `AUTH_SECRET` | Một chuỗi ngẫu nhiên dài từ 32 ký tự. Có thể tạo ở https://generate-secret.vercel.app/32 |
| `AUTH_GOOGLE_ID` | Client ID ở bước 1.5 |
| `AUTH_GOOGLE_SECRET` | Client secret ở bước 1.5 |
| `NEXT_PUBLIC_GOOGLE_API_KEY` | API key ở bước 1.6 |
| `NEXT_PUBLIC_GOOGLE_PROJECT_NUMBER` | Project number ở bước 1.7 |
| `DRIVE_FOLDER_ID` | `1-4BrOPBq-_hviLYEnG2VjYBFYxbdZXPN` |
| `SHEET_ID` | `1-J7Fsv_45ORTV8aRGsBHzRbiYW4bnlCFqi_WdLca4aE` |

3. **Deployments** → bấm `⋯` ở bản mới nhất → **Redeploy**. Các biến bắt đầu bằng `NEXT_PUBLIC_` chỉ có hiệu lực sau khi deploy lại.

## Dành cho người viết code
```bash
npm install
npm run lint && npm run typecheck && npm test && npm run build
```
Chạy thử ở máy: chép `.env.example` thành `.env.local`, điền giá trị, thêm `http://localhost:3000` và `http://localhost:3000/api/auth/callback/google` vào OAuth client, rồi `npm run dev`.

Cấu trúc chính:
- `src/auth.ts`: đăng nhập Google (Auth.js), làm mới token.
- `src/lib/quyen.ts`: kiểm tra đăng nhập ở máy chủ, dùng ở mọi trang và server action.
- `src/lib/trang-tinh.ts`: tên trang tính, tên cột, tạo phần còn thiếu.
- `src/lib/kho.ts`: kiểm tra folder ảnh và file Sheet, kiểm chứng ghi ảnh.
- `src/app/ket-noi/`: màn hình chọn nơi lưu (Google Picker).
- `public/hinh/`: hình vẽ tay lấy từ mockup.
