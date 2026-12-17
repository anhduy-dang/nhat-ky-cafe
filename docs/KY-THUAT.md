# Thiết kế kỹ thuật

## Công nghệ
- Next.js (App Router), TypeScript, chạy trên Vercel với Node.js runtime.
- Auth.js cho đăng nhập Google. Phiên lưu trong cookie mã hoá, không cần cơ sở dữ liệu.
- Google Drive API cho ảnh, Google Sheets API cho dữ liệu, Google Picker để chọn folder và file.
- Dùng phiên bản ổn định mới nhất của các thư viện; đọc tài liệu chính thức trước khi viết phần Google.

## Biến môi trường
| Tên | Nội dung | Bí mật |
| --- | --- | --- |
| AUTH_SECRET | Chuỗi ngẫu nhiên từ 32 ký tự, mã hoá cookie | Có |
| AUTH_GOOGLE_ID | OAuth Client ID | Không |
| AUTH_GOOGLE_SECRET | OAuth Client Secret | Có |
| NEXT_PUBLIC_GOOGLE_API_KEY | API key cho Picker, đã giới hạn theo tên miền | Không |
| NEXT_PUBLIC_GOOGLE_PROJECT_NUMBER | Project number, dùng cho `setAppId` | Không |
| DRIVE_FOLDER_ID | `1-4BrOPBq-_hviLYEnG2VjYBFYxbdZXPN` | Không |
| SHEET_ID | `1-J7Fsv_45ORTV8aRGsBHzRbiYW4bnlCFqi_WdLca4aE` | Không |

Tạo `.env.example` chỉ có tên biến. Thiếu biến nào thì website hiện trang "Chưa cấu hình xong" kèm tên biến còn thiếu, không báo lỗi trắng trang và build vẫn phải chạy được.

## Đăng nhập
- Scope: `openid email profile https://www.googleapis.com/auth/drive.file`. Không xin scope rộng hơn. `drive.file` là scope không nhạy cảm, chỉ cho website mở những mục được chọn qua Picker hoặc do chính nó tạo.
- Xin `access_type=offline` và `prompt=consent` để có refresh token. Tự làm mới access token khi hết hạn. Nếu refresh token bị từ chối thì đưa về màn hình đăng nhập.
- Tài khoản Google nào cũng đăng nhập được (quyết định ngày 17/12/2026, bỏ biến `OWNER_EMAIL` và màn hình `M0-TuChoi`). Dữ liệu vẫn được Google bảo vệ: chỉ tài khoản có quyền trên folder ảnh và file Sheet mới chọn và mở được hai mục đó.
- Kiểm tra quyền ở phía máy chủ cho MỌI trang, route và server action. Không chỉ dựa vào middleware.
- Không gửi refresh token xuống trình duyệt. Riêng màn hình Picker được nhận access token ngắn hạn, sau khi đã kiểm tra đăng nhập.
- Nút đăng nhập theo đúng quy định nhận diện nút "Sign in with Google" của Google.

## Kết nối kho (màn hình M0-KetNoi)
- Vì dùng `drive.file`, lần đầu chủ website phải chọn folder và file Sheet qua Picker, dù đã biết ID. Hai mục phải được chọn trong cùng Google Cloud project với OAuth client.
- Picker: gọi `setAppId` bằng project number, `setOAuthToken`, `setDeveloperKey`. Giới hạn khung chọn vào đúng `DRIVE_FOLDER_ID` (bật chọn folder) và `SHEET_ID`. Nếu chọn mục có ID khác thì từ chối và nói rõ cần chọn mục nào.
- Trạng thái "Đã chọn" xác định bằng cách gọi thử API ở máy chủ, không lưu cờ riêng.
- KIỂM CHỨNG SỚM: thử tạo một ảnh nhỏ trong folder vừa chọn rồi xoá ảnh thử đó. Nếu Google từ chối việc ghi vào folder được chọn, dừng lại và báo chủ dự án; phương án dự phòng là để website tự tạo một folder ảnh mới. Không tự chuyển sang scope `drive`.
- Sau khi chọn xong: tạo các trang tính và dòng tiêu đề còn thiếu. Không xoá hay ghi đè nội dung đã có trong file.

## Dữ liệu trong Google Sheet
- **Mon**: id, ten, loai, ngay, nong_lanh, diem, huong_vi, cam_nhan, anh_ids, cach_pha, nuoc_g, nhiet_do_c, thoi_gian_giay, co_xay, cac_buoc, ten_quan, gia, trang_thai, xoa_luc, tao_luc, sua_luc
- **ThanhPhan**: id, mon_id, nguyen_lieu_id, so_luong, don_vi, thu_tu
- **NguyenLieu**: id, ten, nhom, thuong_hieu, vung_trong, giong_hat, muc_rang, ngay_rang, trang_thai, tao_luc, sua_luc

Quy ước:
- `id` là UUID. `ngay`, `ngay_rang` dạng `YYYY-MM-DD` theo múi giờ Asia/Ho_Chi_Minh. Các cột `_luc` là ISO 8601 UTC.
- Số lưu dạng số, dấu thập phân xử lý ở website; hiển thị kiểu Việt Nam (4,5).
- `huong_vi`, `anh_ids` là danh sách cách nhau bằng dấu phẩy.
- `loai`: `tu_pha` | `uong_ngoai`. `trang_thai` của món: `dang_luu` | `thung_rac`; của nguyên liệu: `dang_dung` | `da_an`.
- Ghi bằng `valueInputOption=RAW` để chữ bắt đầu bằng dấu `=` không thành công thức.
- Tìm cột theo tên ở dòng tiêu đề, tìm dòng theo `id`. Không dựa vào số thứ tự dòng đã nhớ từ trước.
- Ghi món và thành phần trong một lần gọi batch. Bấm Lưu hai lần chỉ tạo 1 món: trình duyệt tạo `id` trước, máy chủ bỏ qua `id` đã có.
- Gặp lỗi 429 hoặc 5xx thì thử lại có giãn cách, tối đa 3 lần.
- Đọc cả ba trang tính một lần rồi tìm và lọc trong bộ nhớ, đủ cho 500 món.

## Ảnh
- Thu nhỏ trong trình duyệt trước khi gửi: cạnh dài tối đa 1.600 px, JPEG, tối đa 2 MB, giữ đúng chiều xoay và bỏ dữ liệu vị trí. Vercel Functions mặc định chặn request trên 4,5 MB.
- Nhận JPG, PNG, WebP, HEIC. Trình duyệt không đọc được HEIC thì chuyển đổi; không được thì báo "Ảnh này chưa tải lên được".
- Gửi từng ảnh một để một ảnh lỗi không làm hỏng ảnh khác. Máy chủ kiểm tra lại loại tệp và dung lượng.
- Không bật chia sẻ công khai cho ảnh. Trình duyệt xem ảnh qua một route của website, route này kiểm tra đăng nhập, kiểm tra ảnh thuộc một món trong Sheet, rồi mới lấy từ Drive. Dùng cache riêng tư.
- Món chưa có ảnh thì hiện hình vẽ: theo `cach_pha` với món tự pha, ly latte với món uống ngoài.

## Thùng rác
- Xoá món: đổi `trang_thai` và ghi `xoa_luc`. Mỗi lần mở website, dọn món đã ở thùng rác đủ 30 ngày.
- Xoá vĩnh viễn: xoá dòng trong Mon và ThanhPhan, chuyển ảnh của món vào thùng rác của Google Drive.

## Giao diện
- Màu: nâu vàng `#886828`, xám ấm `#7C726E`, trắng ngà `#FFFFF4`, chữ `#33270F`, nâu đậm `#5E4718`, nền nhạt `#F3EEDC`, viền nhạt `#DCCFAB`, lỗi `#A3341F`.
- Font: Be Vietnam Pro cho giao diện; Patrick Hand chỉ cho cảm nhận của chủ website và chú thích trên hình vẽ. Nạp bằng `next/font` với bộ chữ tiếng Việt.
- Hình ly cắt lớp ở trang chi tiết: bản đầu dùng 3 lớp đá, cafe, sữa/khác, chiều cao theo tỷ lệ khối lượng, có chiều cao tối thiểu để đọc được chữ.
