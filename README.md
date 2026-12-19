# Nhật ký Cafe

Website ghi lại món cafe đã pha, đã uống và nguyên liệu. Bắt đầu từ `CLAUDE.md` và `docs/`.

## Đã có
- Đăng nhập bằng **một mật khẩu**. Nhập sai 5 lần thì tạm khoá 15 phút.
- Dữ liệu lưu trên Vercel: cơ sở dữ liệu **Neon** (món, nguyên liệu) và kho ảnh **Vercel Blob**. Website tự tạo các bảng khi mở lần đầu.
- Ghi món tự pha và uống ngoài, kèm nguyên liệu, định lượng, cách pha, điểm và tối đa 5 ảnh. Sửa, pha lại, xoá vào thùng rác, khôi phục.
- Thư viện có tìm không dấu và bộ lọc. Danh mục nguyên liệu: thêm, sửa, ẩn, xoá khi chưa dùng.
- Thống kê theo tháng, năm hoặc toàn bộ: tổng số món, tỷ lệ tự pha, số món theo tháng, 5 món điểm cao nhất, 5 nguyên liệu dùng nhiều nhất.
- Cài đặt: thùng rác (món đã xoá giữ 30 ngày rồi tự mất hẳn), xuất dữ liệu ra tệp .zip gồm 3 tệp CSV, đăng xuất.

## Cài đặt trên Vercel (khoảng 5 phút, miễn phí)
1. Mở project trên Vercel → thẻ **Storage**.
2. Bấm **Create Database** → chọn **Neon** (Serverless Postgres) → gói **Free** → đặt tên tuỳ ý → **Create**. Ở bước nối với project, chọn project `nhat-ky-cafe`, đánh dấu cả Production và Preview → **Connect**. Vercel tự thêm biến `DATABASE_URL`.
3. Quay lại **Storage** → **Create** → chọn **Blob** → đặt tên tuỳ ý. Nếu được hỏi chế độ truy cập, chọn **Private**. Nối với project `nhat-ky-cafe` như trên. Vercel tự thêm biến `BLOB_STORE_ID` (kho kiểu cũ thì là `BLOB_READ_WRITE_TOKEN`).
4. **Settings → Environment Variables** → thêm biến:
   - Key: `MAT_KHAU`
   - Value: mật khẩu bạn muốn dùng, nên dài từ 12 ký tự, ví dụ một câu ngắn bạn dễ nhớ.
   - Bật nút khoá 🔒 (Sensitive) → **Save**.
5. **Deployments** → bấm `⋯` ở bản mới nhất → **Redeploy**.

Mở website: thấy ô mật khẩu là xong. Nếu thấy "Chưa cấu hình xong", trang đó ghi rõ còn thiếu mục nào.

Không cần Google Cloud. Có thể xoá các biến cũ: `AUTH_SECRET`, `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`, `OWNER_EMAIL`, `NEXT_PUBLIC_GOOGLE_API_KEY`, `NEXT_PUBLIC_GOOGLE_PROJECT_NUMBER`, `DRIVE_FOLDER_ID`, `SHEET_ID`.

**Đổi mật khẩu:** sửa `MAT_KHAU` rồi Redeploy. Mọi thiết bị đang đăng nhập sẽ phải nhập mật khẩu mới.

## Dành cho người viết code
```bash
npm install
npm run lint && npm run typecheck && npm test && npm run build
```
Test cơ sở dữ liệu chạy trên Postgres trong bộ nhớ (PGlite), không cần mạng.

Chạy thử ở máy: chép `.env.example` thành `.env.local`, điền `MAT_KHAU`, `DATABASE_URL` (một cơ sở dữ liệu Neon) và `BLOB_READ_WRITE_TOKEN` (kho ảnh), rồi `npm run dev`.

Cấu trúc chính:
- `src/lib/phien.ts`: so mật khẩu, tạo và kiểm tra cookie phiên có chữ ký.
- `src/lib/chong-do.ts`: tạm khoá khi nhập sai nhiều lần.
- `src/lib/quyen.ts`: kiểm tra đăng nhập ở máy chủ, dùng ở mọi trang và server action.
- `src/lib/cau-truc.ts`: tên bảng, tên cột, lệnh tạo bảng.
- `src/lib/csdl.ts`, `src/lib/csdl-may-chu.ts`: kết nối Neon, tự tạo bảng.
- `public/hinh/`: hình vẽ tay lấy từ mockup.
