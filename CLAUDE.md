# Nhật ký Cafe

Website cá nhân, một người dùng: ghi món cafe đã pha và đã uống, kèm nguyên liệu và định lượng.
Chủ dự án không phải lập trình viên. Trả lời bằng tiếng Việt, câu ngắn, giải thích thuật ngữ khi dùng lần đầu.

## Đọc trước khi viết code
- `docs/BRD.md`: yêu cầu, quy tắc, dữ liệu. Là nguồn đúng khi có mâu thuẫn về hành vi.
- `docs/KY-THUAT.md`: cách kết nối Google, cấu trúc Sheet, biến môi trường, bảo mật.
- `docs/mockup-anh/`: ảnh từng màn hình. Là nguồn đúng khi có mâu thuẫn về giao diện. Tên có `-PC` là máy tính, còn lại là điện thoại.
- `docs/mockup-html/`: HTML tĩnh của các ảnh đó, để lấy đúng khoảng cách, cỡ chữ, màu.
- `docs/hinh-ve/`: hình vẽ tay SVG. Tên có `-nen-nau` dùng trên nền nâu.

## Quy tắc
- Làm đúng giai đoạn được giao, không làm trước giai đoạn sau.
- Món, quán, con số trong mockup là dữ liệu mẫu. Không đưa vào website.
- Không ghi khoá bí mật vào code, log hay tệp trong repo. Chỉ đọc từ biến môi trường.
- Không yêu cầu chủ dự án dán khoá bí mật vào chat. Hướng dẫn họ nhập ở Vercel.
- Không đổi tên trang tính hoặc tên cột trong Google Sheet.
- Trước khi mở Pull Request: chạy lint, typecheck, test và build; sửa hết lỗi.
- Mô tả Pull Request gồm: đã làm gì, cách chủ dự án tự kiểm tra từng bước, và điều gì chưa kiểm tra được.
