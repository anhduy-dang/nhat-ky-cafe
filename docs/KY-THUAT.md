# Thiết kế kỹ thuật

> Bản 17/12/2026 (BRD v0.5): bỏ Google. Đăng nhập bằng một mật khẩu; dữ liệu lưu trong cơ sở dữ liệu Neon (Postgres) và kho ảnh Vercel Blob, cả hai tạo ở mục Storage của Vercel.

## Công nghệ
- Next.js (App Router), TypeScript, chạy trên Vercel với Node.js runtime.
- Dữ liệu: Neon Postgres qua `@neondatabase/serverless` (gọi bằng HTTP, hợp với Vercel Functions).
- Ảnh: Vercel Blob qua `@vercel/blob`, chế độ **private** (không có đường dẫn công khai).
- Dùng phiên bản ổn định mới nhất của các thư viện; đọc tài liệu chính thức trước khi viết phần lưu trữ.

## Biến môi trường
| Tên | Nội dung | Ai tạo | Bí mật |
| --- | --- | --- | --- |
| MAT_KHAU | Mật khẩu vào nhật ký, nên dài từ 12 ký tự | Chủ website tự nhập | Có |
| DATABASE_URL | Chuỗi kết nối Neon (chấp nhận cả `POSTGRES_URL`) | Vercel tự thêm khi tạo cơ sở dữ liệu Neon | Có |
| BLOB_STORE_ID (hoặc BLOB_READ_WRITE_TOKEN) | Mã kho ảnh. Kho kiểu mới dùng BLOB_STORE_ID và đăng nhập bằng OIDC của Vercel, không cần khoá; kho kiểu cũ dùng khoá BLOB_READ_WRITE_TOKEN | Vercel tự thêm khi nối kho Blob với project | Có, một trong hai |

Tạo `.env.example` chỉ có tên biến. Thiếu biến nào thì website hiện trang "Chưa cấu hình xong" kèm tên biến còn thiếu và cách tạo, không báo lỗi trắng trang và build vẫn phải chạy được.

## Đăng nhập
- Một ô mật khẩu. So với `MAT_KHAU` bằng phép so không lộ thời gian (băm SHA-256 rồi `timingSafeEqual`).
- Đúng mật khẩu: đặt cookie `nkc_phien` dạng `hạn.chữ_ký`, chữ ký HMAC-SHA256 với khoá lấy từ mật khẩu. Cookie `HttpOnly`, `Secure` trên Vercel, `SameSite=Lax`, hạn 30 ngày. Đổi `MAT_KHAU` thì mọi phiên cũ tự hết hiệu lực.
- Chống dò mật khẩu: sai 5 lần trong 15 phút từ cùng một IP thì tạm khoá IP đó 15 phút (bảng `lan_nhap_sai`). Đăng nhập đúng thì xoá các lần sai.
- Kiểm tra đăng nhập ở phía máy chủ cho MỌI trang, route và server action. Không chỉ dựa vào middleware.
- Không ghi mật khẩu hay giá trị cookie vào log.

## Kho dữ liệu
- Lần đầu mở website, máy chủ tự tạo các bảng còn thiếu bằng `CREATE TABLE IF NOT EXISTS`. Không xoá hay sửa dữ liệu đã có.
- Không cần màn hình chọn nơi lưu: kho được nối sẵn qua biến môi trường.

## Dữ liệu
Ba bảng, giữ đúng tên cột như bản trước để dễ đối chiếu và xuất CSV:
- **mon**: id, ten, loai, ngay, nong_lanh, diem, huong_vi, cam_nhan, anh_ids, cach_pha, nuoc_g, nhiet_do_c, thoi_gian_giay, co_xay, cac_buoc, ten_quan, gia, trang_thai, xoa_luc, tao_luc, sua_luc
- **thanh_phan**: id, mon_id, nguyen_lieu_id, so_luong, don_vi, thu_tu
- **nguyen_lieu**: id, ten, nhom, thuong_hieu, vung_trong, giong_hat, muc_rang, ngay_rang, trang_thai, tao_luc, sua_luc

Quy ước:
- `id` là UUID. `ngay`, `ngay_rang` kiểu `date` theo múi giờ Asia/Ho_Chi_Minh. Các cột `_luc` là `timestamptz`.
- Số lưu dạng số; hiển thị kiểu Việt Nam (4,5).
- `huong_vi`, `anh_ids` là mảng `text[]`. `anh_ids` giữ pathname của ảnh trong Blob, ảnh đầu tiên là ảnh bìa.
- `loai`: `tu_pha` | `uong_ngoai`. `trang_thai` của món: `dang_luu` | `thung_rac`; của nguyên liệu: `dang_dung` | `da_an`.
- Luôn dùng câu lệnh có tham số (`$1`, `$2`), không ghép chuỗi SQL.
- Ghi món và thành phần trong một giao dịch. Bấm Lưu hai lần chỉ tạo 1 món: trình duyệt tạo `id` trước, máy chủ dùng `ON CONFLICT (id) DO NOTHING`.
- `thanh_phan.mon_id` xoá theo món (`ON DELETE CASCADE`).

## Ảnh
- Thu nhỏ trong trình duyệt trước khi gửi: cạnh dài tối đa 1.600 px, JPEG, tối đa 2 MB, giữ đúng chiều xoay và bỏ dữ liệu vị trí. Vercel Functions mặc định chặn request trên 4,5 MB.
- Nhận JPG, PNG, WebP, HEIC. Trình duyệt không đọc được HEIC thì chuyển đổi; không được thì báo "Ảnh này chưa tải lên được".
- Gửi từng ảnh một để một ảnh lỗi không làm hỏng ảnh khác. Máy chủ kiểm tra lại loại tệp và dung lượng rồi lưu vào Blob với `access: 'private'`.
- Trình duyệt xem ảnh qua một route của website, route này kiểm tra đăng nhập, kiểm tra ảnh thuộc một món, rồi mới lấy từ Blob. Dùng cache riêng tư.
- Món chưa có ảnh thì hiện hình vẽ: theo `cach_pha` với món tự pha, ly latte với món uống ngoài.

## Thùng rác
- Xoá món: đổi `trang_thai` và ghi `xoa_luc`. Mỗi lần mở website, dọn món đã ở thùng rác đủ 30 ngày.
- Xoá vĩnh viễn: xoá dòng trong `mon` (thành phần tự xoá theo), xoá ảnh của món trong Blob.
- Đủ 30 ngày tính theo ngày giờ Việt Nam: xoá ngày 01/12 thì ngày 31/12 mất hẳn. Việc dọn chạy khi mở Thư viện hoặc Cài đặt.

## Xuất dữ liệu
- Nút Xuất dữ liệu ở Cài đặt tải về `nhat-ky-cafe-YYYY-MM-DD.zip` gồm `mon.csv`, `thanh_phan.csv`, `nguyen_lieu.csv`.
- Chỉ xuất món Đang lưu (không xuất món trong thùng rác), nên số dòng của `mon.csv` bằng tổng số món ở Thống kê khi chọn Tất cả.
- Tên cột giữ đúng tên cột trong bảng. `mon.csv` có thêm cột `thanh_phan` dễ đọc, ví dụ "Robusta 20 g; Sữa đặc 25 g".
- Mỗi tệp có BOM UTF-8 để Excel đọc đúng dấu. Ô bắt đầu bằng `=`, `+`, `-`, `@` được thêm dấu `'` ở đầu để không chạy thành công thức.
- Ảnh không nằm trong tệp xuất; cột `anh_ids` giữ đường dẫn ảnh trong kho Blob.

## Giao diện
- Màu: nâu vàng `#886828`, xám ấm `#7C726E`, trắng ngà `#FFFFF4`, chữ `#33270F`, nâu đậm `#5E4718`, nền nhạt `#F3EEDC`, viền nhạt `#DCCFAB`, lỗi `#A3341F`.
- Font: Be Vietnam Pro cho giao diện; Patrick Hand chỉ cho cảm nhận của chủ website và chú thích trên hình vẽ. Nạp bằng `next/font` với bộ chữ tiếng Việt.
- Hình ly cắt lớp ở trang chi tiết: bản đầu dùng 3 lớp đá, cafe, sữa/khác, chiều cao theo tỷ lệ khối lượng, có chiều cao tối thiểu để đọc được chữ.
