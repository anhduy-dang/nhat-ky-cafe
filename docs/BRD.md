# BRD Nhật ký Cafe

Xuất từ BRD v0.3, ngày 17/12/2026

Website cá nhân để ghi lại mọi món cafe đã pha và đã uống, kèm nguyên liệu và định lượng, để tìm lại và pha lại đúng món mình thích.

## 0. Thông tin tài liệu

| Mục | Nội dung |
| --- | --- |
| Mã tài liệu | BRD-CAFE-NHATKY-v0.5 |
| Dự án | Website Nhật ký Cafe (phục vụ sở thích cá nhân) |
| Người viết, người duyệt | Chủ website |
| Người dựng mockup | Claude |
| Trạng thái | Draft |

| Phiên bản | Ngày | Người sửa | Nội dung thay đổi |
| --- | --- | --- | --- |
| v0.1 | 17/12/2026 | Claude soạn nháp | Bản đầu tiên, dựng từ ý tưởng của chủ website. Chỗ ghi \[GIẢ ĐỊNH\] cần chủ website xác nhận. |
| v0.2 | 17/12/2026 | Claude cập nhật | Chốt Q-01, Q-02, Q-03; thêm Q-09; gắn mockup vào mục 14.1. |
| v0.3 | 17/12/2026 | Claude cập nhật | Chốt Q-08, Q-09; thêm FR-13, BR-09, UAT-09, màn hình M0 và cấu trúc file Sheet ở mục 7.6. |
| v0.4 | 17/12/2026 | Claude cập nhật theo yêu cầu chủ website | FR-09: bỏ kiểm tra email chủ website (`OWNER_EMAIL`) và màn hình từ chối. Vẫn bắt đăng nhập Google; dữ liệu chỉ mở được với tài khoản có quyền trên folder ảnh và file Sheet. |
| v0.5 | 17/12/2026 | Claude cập nhật theo yêu cầu chủ website | Bỏ Google cho đơn giản. Đổi Q-02, Q-08, Q-09: đăng nhập bằng một mật khẩu; dữ liệu ở cơ sở dữ liệu Neon, ảnh ở Vercel Blob. Viết lại FR-09, FR-13, mục 1.5, 7.6, UAT-09, M0. |

## 1. Tổng quan

### 1.1 Vấn đề

Chủ website pha và uống nhiều món cafe nhưng chưa có một nơi chung để lưu món, nguyên liệu và định lượng. \[GIẢ ĐỊNH\] Thông tin hiện nằm rải rác trong trí nhớ, ảnh điện thoại và ghi chú, nên khó pha lại đúng ly đã ưng ý.

### 1.2 Mục tiêu

| Mã | Mục tiêu | Hiện tại | Đích |
| --- | --- | --- | --- |
| BO-01 | Lưu các món đã pha và đã uống vào một nơi | 0 món | 30 món sau 30 ngày dùng \[GIẢ ĐỊNH\] |
| BO-02 | Biết rõ món tự pha gồm những gì để pha lại | 0% món có định lượng | 100% món tự pha có nguyên liệu kèm định lượng |
| BO-03 | Tìm lại một món cũ | Chưa đo | Không quá 30 giây từ lúc mở website \[GIẢ ĐỊNH\] |

### 1.3 Phạm vi bản đầu tiên

| Trong phạm vi | Ngoài phạm vi |
| --- | --- |
| Ghi món tự pha và món uống ngoài | Bán hàng, đặt món, thanh toán |
| Danh mục nguyên liệu, định lượng từng món | Quản lý tồn kho, tính giá vốn |
| Ảnh, điểm, cảm nhận hương vị | Bình luận, theo dõi, mạng xã hội |
| Tìm kiếm, lọc, pha lại từ món cũ | Nhiều người cùng ghi nhật ký, phân quyền nhiều vai trò |
| Thống kê cá nhân, xuất dữ liệu | Ứng dụng cài từ App Store, Google Play |

### 1.4 Giả định và ràng buộc

- Bản đầu chỉ chủ website được xem và ghi dữ liệu. Phân quyền cho người khác làm ở bản sau.
- &#91;GIẢ ĐỊNH\] Phần lớn món được ghi bằng điện thoại, ngay sau khi pha hoặc uống.
- Giao diện tiếng Việt, đơn vị đo là g, ml và °C.
- Mockup phải được duyệt trước khi dựng bản chạy thật.

### 1.5 Phụ thuộc

Bản chạy thật đặt trên Vercel. Dữ liệu lưu ngay trên Vercel: cơ sở dữ liệu Neon (Postgres) chứa thông tin nhập liệu, kho Vercel Blob chứa ảnh. Cả hai tạo ở mục Storage của Vercel, gói miễn phí. Cấu trúc ở mục 7.6.

## 2. Vai trò người dùng

| Vai trò | Số lượng | Mục tiêu khi dùng |
| --- | --- | --- |
| Chủ website | 1 | Ghi món, quản lý nguyên liệu, tìm và pha lại món cũ |
| Khách | Chưa mở ở bản đầu | Xem món được chia sẻ, ở bản có phân quyền |

RACI: không áp dụng, vì một người vừa viết, vừa duyệt, vừa sử dụng.

## 3. Thuật ngữ

| Thuật ngữ | Định nghĩa |
| --- | --- |
| Món | Một ly cafe cụ thể đã pha hoặc đã uống vào một ngày. Hai ly Latte ở hai ngày là hai món. |
| Tự pha | Món do chủ website pha |
| Uống ngoài | Món mua hoặc gọi tại quán |
| Nguyên liệu | Một thứ dùng để pha, lưu trong danh mục chung: hạt cafe, sữa, siro, topping |
| Thành phần | Một nguyên liệu kèm định lượng trong một món, ví dụ sữa tươi 150 ml |
| Tỷ lệ pha | Lượng nước hoặc lượng chiết chia cho lượng cafe, xem BR-03 |
| Pha lại | Tạo món mới bằng cách chép thành phần và cách pha của một món cũ |
| Thư viện | Màn hình liệt kê tất cả các món đã lưu |

## 4. Quy trình

### 4.1 Hiện tại (AS-IS) \[GIẢ ĐỊNH\]

| Bước | Cách làm hiện tại | Điểm vướng |
| --- | --- | --- |
| 1. Pha hoặc uống | Chụp ảnh bằng điện thoại | Ảnh không kèm tên món, ngày pha, định lượng |
| 2. Ghi lại | Nhớ trong đầu hoặc viết ghi chú | Mỗi lần ghi một kiểu, thiếu thông tin |
| 3. Pha lại món cũ | Lục ảnh, lục ghi chú | Không tìm ra đúng định lượng |

### 4.2 Tương lai (TO-BE)

*Diagram: Hai cách ghi món cùng đổ về một thư viện (Luồng ghi món TO-BE)*

| Bước | Chủ website làm gì | Kết quả |
| --- | --- | --- |
| 1 | Bấm “Thêm món”, chọn Tự pha hoặc Uống ngoài | Mở đúng biểu mẫu của loại đó |
| 2a | Tự pha: chọn nguyên liệu, nhập định lượng và cách pha | Món có ít nhất 1 thành phần |
| 2b | Uống ngoài: nhập tên quán | Món gắn với một quán |
| 3 | Thêm ảnh, điểm, cảm nhận rồi bấm Lưu | Món ở trạng thái Đang lưu, đứng đầu thư viện |
| 4 | Mở món cũ, bấm “Pha lại” | Biểu mẫu mới đã điền sẵn thành phần và cách pha |

### 4.3 Vòng đời của một món

| Trạng thái | Chuyển sang | Điều kiện | Ai chuyển |
| --- | --- | --- | --- |
| Đang lưu | Thùng rác | Bấm Xoá và xác nhận | Chủ website |
| Thùng rác | Đang lưu | Bấm Khôi phục trong 30 ngày | Chủ website |
| Thùng rác | Xoá vĩnh viễn | Đủ 30 ngày, hoặc bấm Xoá vĩnh viễn và xác nhận | Hệ thống hoặc chủ website |

## 5. Yêu cầu chức năng

Bản đầu có 13 yêu cầu: 10 Must (bắt buộc có) và 3 Should (nên có). Vai trò thực hiện ở mọi yêu cầu là chủ website. Mã màn hình M0–M7 nằm ở mục 14.

### FR-01: Thêm món tự pha

**Must** · BO-01, BO-02 · Quy tắc BR-01, BR-04, BR-08 · Màn hình M3

Hệ thống phải cho phép ghi một món tự pha. *Là người pha, tôi muốn ghi lại ly vừa pha, để lần sau biết mình đã làm gì.*

- AC1: Given đã nhập tên món, ngày và 1 thành phần có định lượng, When bấm Lưu, Then món xuất hiện trong thư viện.
- AC2: Given chưa có thành phần nào, When bấm Lưu, Then món không được lưu và ô Thành phần hiện lỗi “Thêm ít nhất 1 nguyên liệu”.

### FR-02: Thêm món uống ngoài

**Must** · BO-01 · Quy tắc BR-02, BR-04, BR-08 · Màn hình M3

Hệ thống phải cho phép ghi một món uống tại quán. *Là người uống, tôi muốn ghi lại món ở quán, để nhớ quán nào hợp vị.*

- AC1: Given đã nhập tên món, ngày và tên quán, When bấm Lưu, Then món được lưu dù chưa có thành phần.
- AC2: Given bỏ trống tên quán, When bấm Lưu, Then món không được lưu và hiện lỗi “Nhập tên quán”.

### FR-03: Gắn thành phần và định lượng

**Must** · BO-02 · Quy tắc BR-01, BR-03 · Màn hình M3

Hệ thống phải cho phép gắn từ 1 đến 20 thành phần vào một món, mỗi thành phần có số lượng và đơn vị. *Là người pha, tôi muốn ghi đúng định lượng, để pha lại ra cùng vị.*

- AC1: Given gõ “sữa” vào ô tìm nguyên liệu, When danh mục có “Sữa tươi”, Then “Sữa tươi” hiện trong gợi ý.
- AC2: Given nguyên liệu chưa có trong danh mục, When bấm “Tạo mới”, Then nguyên liệu được thêm vào danh mục và vào món, dữ liệu đang nhập giữ nguyên.
- AC3: Given nhập số lượng 0 hoặc số âm, When rời ô nhập, Then hiện lỗi “Số lượng phải lớn hơn 0”.

### FR-04: Quản lý danh mục nguyên liệu

**Must** · BO-02 · Quy tắc BR-05, BR-06 · Màn hình M4, M5

Hệ thống phải cho phép thêm, sửa, ẩn và xoá nguyên liệu. *Là chủ website, tôi muốn có một danh mục chung, để không gõ lại và biết mỗi nguyên liệu đã dùng ở món nào.*

- AC1: Given nguyên liệu “Arabica Cầu Đất” đã dùng trong 3 món, When mở trang nguyên liệu đó, Then thấy danh sách đúng 3 món.
- AC2: Given nguyên liệu đang dùng trong ít nhất 1 món, When mở menu của nó, Then chỉ có lựa chọn Ẩn, không có Xoá.

### FR-05: Thêm ảnh món

**Must** · BO-01 · Màn hình M2, M3

Hệ thống phải cho phép gắn tối đa 5 ảnh cho một món, chụp trực tiếp hoặc chọn từ thư viện ảnh. *Là người uống, tôi muốn có ảnh ly cafe, để nhận ra món khi lướt lại.*

- AC1: Given đã chọn 3 ảnh JPG, When lưu món, Then cả 3 ảnh hiện ở trang chi tiết, ảnh đầu tiên là ảnh bìa.
- AC2: Given chọn tệp lớn hơn 10 MB, When tải lên, Then tệp bị từ chối, hiện lỗi “Ảnh tối đa 10 MB”, phần đã nhập giữ nguyên.

### FR-06: Xem thư viện và chi tiết món

**Must** · BO-01, BO-03 · Quy tắc BR-03 · Màn hình M1, M2

Hệ thống phải hiển thị các món theo ngày, mới nhất trước, và mở được chi tiết từng món. *Là chủ website, tôi muốn lướt lại bộ sưu tập, để chọn món muốn pha.*

- AC1: Given có 3 món ở 3 ngày khác nhau, When mở thư viện, Then món có ngày gần nhất đứng đầu, mỗi thẻ có ảnh bìa, tên, loại, ngày và điểm.
- AC2: Given chưa có món nào, When mở thư viện, Then hiện lời mời “Ghi ly cafe đầu tiên” kèm nút Thêm món.

### FR-07: Tìm kiếm và lọc

**Must** · BO-03 · Màn hình M1

Hệ thống phải tìm theo tên món, tên quán, tên nguyên liệu; và lọc theo loại món, phương pháp pha, điểm, khoảng ngày. *Là chủ website, tôi muốn tìm lại một món, để không phải lướt cả thư viện.*

- AC1: Given có món “Cà phê sữa đá”, When gõ “ca phe sua” không dấu, Then món đó hiện trong kết quả.
- AC2: Given lọc Tự pha và điểm từ 4, When áp dụng, Then chỉ còn món thoả cả hai điều kiện.
- AC3: Given không có món khớp, When tìm, Then hiện “Không tìm thấy món nào” và nút Xoá bộ lọc.

### FR-08: Sửa, xoá, khôi phục món

**Must** · BO-01 · Quy tắc BR-07 · Màn hình M2, M3, M7

Hệ thống phải cho phép sửa mọi trường của món, xoá món vào thùng rác và khôi phục. *Là chủ website, tôi muốn sửa chỗ ghi sai, để nhật ký luôn đúng.*

- AC1: Given món đã xoá 5 ngày trước, When bấm Khôi phục, Then món trở lại thư viện với đủ ảnh và thành phần.
- AC2: Given bấm Xoá, When chọn Huỷ ở hộp xác nhận, Then món giữ nguyên.

### FR-09: Chỉ người biết mật khẩu truy cập được

**Must** · BO-01 · Màn hình M0

Hệ thống phải bắt nhập đúng mật khẩu trước khi xem và sửa dữ liệu. *Là chủ website, tôi muốn vào nhanh bằng một mật khẩu mà nhật ký vẫn riêng tư.*

- AC1: Given đã đăng nhập trong 30 ngày qua trên thiết bị này, When mở website, Then vào thẳng thư viện.
- AC2: Given chưa đăng nhập, When mở link một món, Then không thấy nội dung nào của món mà thấy màn hình nhập mật khẩu.
- AC3: Given nhập sai mật khẩu 5 lần trong 15 phút, When nhập lần thứ 6, Then bị tạm khoá 15 phút với thông báo “Bạn đã nhập sai nhiều lần. Thử lại sau 15 phút.”

### FR-10: Pha lại từ món cũ

**Should** · BO-02, BO-03 · Màn hình M2, M3

Hệ thống nên tạo món mới bằng cách chép một món tự pha. *Là người pha, tôi muốn bắt đầu từ công thức cũ, để chỉnh từng chút một.*

- AC1: Given món cũ có 4 thành phần, When bấm “Pha lại”, Then biểu mẫu mới có đủ 4 thành phần và cách pha, ngày là hôm nay, còn ảnh, điểm, cảm nhận để trống.
- AC2: Given đã sửa định lượng ở món mới, When lưu, Then món cũ không thay đổi.

### FR-11: Thống kê cá nhân

**Should** · BO-01 · Màn hình M6

Hệ thống nên hiển thị các chỉ số ở mục 9 theo tháng, năm hoặc toàn bộ thời gian. *Là chủ website, tôi muốn xem thói quen uống của mình, để hiểu gu của bản thân.*

- AC1: Given tháng 12 có 6 món tự pha và 4 món uống ngoài, When chọn tháng 12, Then tổng số là 10 và tỷ lệ tự pha là 60%.
- AC2: Given khoảng thời gian không có món, When chọn khoảng đó, Then hiện “Chưa có dữ liệu” thay cho biểu đồ.

### FR-12: Xuất dữ liệu

**Should** · BO-01 · Màn hình M7

Hệ thống nên cho phép tải toàn bộ món và nguyên liệu dưới dạng CSV. *Là chủ website, tôi muốn có bản sao lưu, để không mất nhật ký khi đổi nền tảng.*

- AC1: Given có 30 món đang lưu, When bấm Xuất dữ liệu, Then tệp món có 30 dòng dữ liệu và chữ tiếng Việt hiển thị đúng dấu.
- AC2: Given chưa có món nào, When mở Cài đặt, Then nút Xuất dữ liệu bị khoá, kèm chú thích “Chưa có dữ liệu để xuất”.

### FR-13: Kho dữ liệu trên Vercel

**Must** · BO-01 · Quy tắc BR-09 · Màn hình M0

Hệ thống phải lưu mọi dữ liệu vào cơ sở dữ liệu và kho ảnh đã nối với website trên Vercel, tự tạo cấu trúc khi chạy lần đầu. *Là chủ website, tôi muốn cài đặt ít bước nhất mà dữ liệu vẫn được lưu chắc chắn.*

- AC1: Given cơ sở dữ liệu vừa tạo còn trống, When mở website lần đầu, Then đủ 3 bảng ở mục 7.6 được tạo và website mở thư viện.
- AC2: Given lưu một món có 2 ảnh, When xem kho Blob và bảng mon, Then kho có thêm 2 ảnh và bảng mon có thêm 1 dòng.
- AC3: Given website chưa nối cơ sở dữ liệu hoặc kho ảnh, When mở website, Then hiện trang “Chưa cấu hình xong” kèm tên mục còn thiếu, không báo lỗi trắng trang.

## 6. Quy tắc nghiệp vụ

| Mã | Quy tắc | Ví dụ |
| --- | --- | --- |
| BR-01 | Món tự pha có ít nhất 1 thành phần, số lượng lớn hơn 0 | Espresso: cafe 18 g |
| BR-02 | Món uống ngoài bắt buộc có tên quán. Thành phần không bắt buộc, định lượng được để trống | Latte, quán A, thành phần: sữa yến mạch |
| BR-03 | Tỷ lệ pha = lượng nước hoặc lượng chiết (g) ÷ lượng cafe (g), làm tròn 1 chữ số thập phân. Thiếu một trong hai số thì không hiển thị tỷ lệ | Pour over: 240 ÷ 15 = 16, hiện 1:16. Espresso: 36 ÷ 18 = 2, hiện 1:2 |
| BR-04 | Điểm từ 1 đến 5, bước 0,5. Không bắt buộc chấm | 4,5 |
| BR-05 | Nguyên liệu đang dùng trong món thì chỉ được ẩn, không được xoá. Nguyên liệu đã ẩn không hiện trong gợi ý nhưng vẫn hiện ở món cũ | Hạt đã hết hàng |
| BR-06 | Tên nguyên liệu không trùng trong cùng một nhóm, không phân biệt hoa thường và khoảng trắng thừa | “Sữa tươi” trùng “sữa  tươi” |
| BR-07 | Món đã xoá nằm trong thùng rác 30 ngày rồi xoá vĩnh viễn | Xoá 01/12, mất hẳn 31/12 |
| BR-08 | Ngày của món không sau ngày hiện tại | Hôm nay 17/12 thì không chọn được 18/12 |
| BR-09 | Ảnh được thu nhỏ trước khi lưu: cạnh dài tối đa 1.600 px, dung lượng tối đa 2 MB. Bản gốc không được giữ trên website | Ảnh 4.032 × 3.024 px lưu thành 1.600 × 1.200 px |

Nguồn: tất cả quy tắc do bản nháp đề xuất, chờ chủ website duyệt.

## 7. Yêu cầu dữ liệu

Một món chứa nhiều thành phần, mỗi thành phần trỏ tới một nguyên liệu trong danh mục. Chủ website là người duy nhất nhập và sửa các trường dưới đây.

### 7.1 Món

| Trường | Kiểu | Bắt buộc | Quy định | Mặc định |
| --- | --- | --- | --- | --- |
| Tên món | Chữ | Có | 1–80 ký tự | Trống |
| Loại | Danh sách | Có | Tự pha, Uống ngoài | Tự pha |
| Ngày | Ngày | Có | BR-08 | Hôm nay |
| Nóng hay lạnh | Danh sách | Không | Nóng, Lạnh | Trống |
| Ảnh | Tệp | Không | Tối đa 5 ảnh JPG, PNG, WebP hoặc HEIC; 10 MB mỗi ảnh | Trống |
| Điểm | Số | Không | BR-04 | Trống |
| Hương vị | Nhiều nhãn | Không | Chọn từ danh mục, tối đa 8 nhãn | Trống |
| Cảm nhận | Chữ | Không | Tối đa 1.000 ký tự | Trống |
| Thành phần | Danh sách | Theo BR-01, BR-02 | Tối đa 20 dòng | Trống |

### 7.2 Trường riêng theo loại món

| Loại | Trường | Kiểu | Bắt buộc | Quy định |
| --- | --- | --- | --- | --- |
| Tự pha | Phương pháp pha | Danh sách | Có | Xem 7.5 |
| Tự pha | Lượng nước hoặc lượng chiết | Số (g) | Không | Lớn hơn 0, tối đa 2.000 |
| Tự pha | Nhiệt độ nước | Số (°C) | Không | 0–100 |
| Tự pha | Thời gian pha | Giờ:phút:giây | Không | Tối đa 48 giờ, đủ cho cold brew |
| Tự pha | Cỡ xay | Danh sách | Không | Mịn, Vừa mịn, Vừa, Thô |
| Tự pha | Các bước pha | Chữ | Không | Tối đa 2.000 ký tự |
| Uống ngoài | Tên quán | Chữ | Có | 1–80 ký tự, gợi ý từ quán đã nhập |
| Uống ngoài | Giá | Số (đồng) | Không | Từ 0 trở lên |

### 7.3 Thành phần

| Trường | Kiểu | Bắt buộc | Quy định |
| --- | --- | --- | --- |
| Nguyên liệu | Chọn từ danh mục | Có | Tạo mới được ngay tại chỗ |
| Số lượng | Số | Có với món tự pha | Lớn hơn 0, tối đa 1 chữ số thập phân |
| Đơn vị | Danh sách | Có khi có số lượng | g, ml, viên, muỗng |

### 7.4 Nguyên liệu

| Trường | Kiểu | Bắt buộc | Quy định |
| --- | --- | --- | --- |
| Tên | Chữ | Có | 1–60 ký tự, BR-06 |
| Nhóm | Danh sách | Có | Xem 7.5 |
| Thương hiệu hoặc nơi rang | Chữ | Không | Tối đa 60 ký tự |
| Vùng trồng, giống hạt, mức rang, ngày rang | Chữ, danh sách, ngày | Không | Chỉ hiện khi nhóm là Hạt cafe |
| Trạng thái | Danh sách | Có | Đang dùng, Đã ẩn |

### 7.5 Danh mục có sẵn

- Nhóm nguyên liệu: Hạt cafe, Sữa, Siro và đường, Topping, Khác.
- Phương pháp pha: Phin, Espresso, Pour over, French press, Moka, Cold brew, Aeropress, Khác.
- Hương vị: Trái cây, Hoa, Hạt, Chocolate, Caramel, Gia vị, Chua, Đắng, Ngọt.

### 7.6 Tích hợp và dữ liệu cũ

Website đọc và ghi cơ sở dữ liệu Neon ngay khi chủ website thao tác. Website tự tạo 3 bảng dưới đây; đổi tên bảng hoặc tên cột sẽ làm website không đọc được.

| Bảng | Mỗi dòng là | Các cột |
| --- | --- | --- |
| mon | Một món | id, ten, loai, ngay, nong\_lanh, diem, huong\_vi, cam\_nhan, anh\_ids, cach\_pha, nuoc\_g, nhiet\_do\_c, thoi\_gian\_giay, co\_xay, cac\_buoc, ten\_quan, gia, trang\_thai, xoa\_luc, tao\_luc, sua\_luc |
| thanh\_phan | Một nguyên liệu trong một món | id, mon\_id, nguyen\_lieu\_id, so\_luong, don\_vi, thu\_tu |
| nguyen\_lieu | Một nguyên liệu trong danh mục | id, ten, nhom, thuong\_hieu, vung\_trong, giong\_hat, muc\_rang, ngay\_rang, trang\_thai, tao\_luc, sua\_luc |

Kho Vercel Blob chỉ chứa ảnh, ở chế độ riêng tư. Cột anh\_ids giữ mã các ảnh của món, ảnh đầu tiên là ảnh bìa. Bản sao lưu lấy bằng Xuất dữ liệu (FR-12).

Việc chuyển dữ liệu cũ phụ thuộc câu hỏi Q-04.

## 8. Phân quyền

| Chức năng | Chủ website | Người khác |
| --- | --- | --- |
| Món: xem, tạo, sửa, xoá, khôi phục | Có | Không |
| Nguyên liệu: xem, tạo, sửa, ẩn, xoá | Có | Không |
| Thống kê: xem | Có | Không |
| Dữ liệu: xuất CSV | Có | Không |

## 9. Thống kê và thông báo

| Chỉ số | Cách tính | Hiển thị |
| --- | --- | --- |
| Tổng số món | Đếm món Đang lưu trong khoảng thời gian chọn | Con số |
| Tỷ lệ tự pha | Số món tự pha ÷ tổng số món | Phần trăm |
| Số món theo tháng | Đếm theo tháng của trường Ngày | Biểu đồ cột |
| 5 nguyên liệu dùng nhiều nhất | Đếm số món có nguyên liệu đó | Danh sách xếp hạng |
| 5 món điểm cao nhất | Xếp theo điểm, bằng điểm thì món mới hơn đứng trước | Thẻ món |

Thông báo qua email hoặc điện thoại: không áp dụng, vì chỉ có một người dùng và không có bước chờ duyệt.

## 10. Yêu cầu phi chức năng

| Mã | Nhóm | Yêu cầu đo được |
| --- | --- | --- |
| NFR-01 | Tốc độ | Thư viện 500 món hiện xong phần nhìn thấy đầu tiên trong 3 giây trên mạng 4G |
| NFR-02 | Tìm kiếm | Kết quả hiện trong 1 giây với 500 món |
| NFR-03 | Thiết bị | Dùng được ở bề rộng 360–1.440 px, không phải cuộn ngang |
| NFR-04 | Trình duyệt | Chrome và Safari, 2 phiên bản chính gần nhất |
| NFR-05 | Thao tác ghi | Ghi món tự pha có 3 thành phần trong 60 giây trên điện thoại |
| NFR-06 | Dễ đọc | Chữ nội dung từ 16 px, tương phản tối thiểu 4,5:1 |
| NFR-07 | Bảo mật | Dữ liệu truyền qua HTTPS; không lưu mật khẩu hay mã khôi phục trong nội dung website |
| NFR-08 | Lưu trữ | Món Đang lưu được giữ không thời hạn |

Audit log: không áp dụng, vì chỉ một người sửa dữ liệu.

## 11. Ngoại lệ

| Tình huống | Hệ thống xử lý | Thông báo |
| --- | --- | --- |
| Mất mạng khi bấm Lưu | Giữ nguyên dữ liệu trên biểu mẫu, cho bấm lại | “Chưa lưu được. Kiểm tra mạng rồi thử lại.” |
| Thoát khi biểu mẫu có dữ liệu chưa lưu | Hỏi trước khi thoát | “Bỏ món đang ghi?” |
| Bấm Lưu hai lần liên tiếp | Chỉ tạo 1 món | Không hiện |
| Một ảnh tải lỗi | Giữ các ảnh còn lại, cho tải lại ảnh lỗi | “Ảnh này chưa tải lên được” |
| Tạo nguyên liệu trùng tên | Không tạo, đề xuất dùng nguyên liệu đã có | “Đã có nguyên liệu này” |
| Nhập ngày tương lai | Không cho lưu | “Ngày không được sau hôm nay” |
| Đổi loại món khi đã nhập trường riêng | Hỏi trước khi bỏ các trường riêng của loại cũ | “Đổi loại sẽ xoá thông tin cách pha (hoặc quán)” |
| Sửa tên nguyên liệu | Tên mới áp dụng cho mọi món đang dùng | “Đã đổi tên ở N món” |

Người duyệt vắng mặt, quá hạn SLA, mất kết nối tích hợp: không áp dụng, vì không có bước duyệt và không có hệ thống ngoài.

## 12. Nghiệm thu

Chủ website là người nghiệm thu, chạy các kịch bản dưới đây trên điện thoại và máy tính.

| Mã | Kịch bản | Kết quả đạt |
| --- | --- | --- |
| UAT-01 | Ghi món tự pha có 3 thành phần và 2 ảnh | Món đứng đầu thư viện, đủ thành phần, hiện tỷ lệ pha |
| UAT-02 | Ghi món uống ngoài, bỏ trống tên quán, rồi sửa | Lần đầu báo lỗi, lần sau lưu được |
| UAT-03 | Tìm không dấu rồi lọc theo điểm | Chỉ còn món thoả điều kiện, mất không quá 30 giây |
| UAT-04 | Pha lại một món cũ, đổi định lượng | Có món mới, món cũ giữ nguyên |
| UAT-05 | Xoá rồi khôi phục một món | Món trở lại đủ ảnh và thành phần |
| UAT-06 | Ẩn một nguyên liệu đang dùng | Món cũ vẫn hiện nguyên liệu đó |
| UAT-07 | Mở link một món khi chưa đăng nhập | Không thấy nội dung |
| UAT-08 | Mở thống kê, xuất CSV | Số món ở hai nơi bằng nhau khi chọn toàn bộ thời gian |
| UAT-09 | Nhập mật khẩu, lưu một món có ảnh, đăng xuất rồi mở lại link món | Ảnh nằm trong kho Blob, thông tin nằm trong bảng mon; sau đăng xuất không thấy nội dung |

Điều kiện đưa lên production: 10 yêu cầu Must đạt toàn bộ AC; UAT-01 đến UAT-07 và UAT-09 đều đạt.

## 13. Câu hỏi cần chốt

Q-01, Q-02, Q-03, Q-08 và Q-09 đã chốt ngày 17/12/2026. Bốn câu còn lại đang theo cột giả định; sửa ở cột cuối nếu khác ý bạn.

| Mã | Câu hỏi | Bản nháp đang giả định | Quyết định |
| --- | --- | --- | --- |
| Q-01 | Nhật ký để riêng tư, hay cho người khác xem? | Riêng tư, chỉ chủ website | Bản đầu chỉ có một tài khoản chủ. Phân quyền cho người khác làm ở bản sau. |
| Q-02 | Bản chạy thật đặt ở đâu: Artifact của Claude, hay GitHub và Vercel? Artifact có sẵn chỗ lưu dữ liệu và ảnh. Vercel cho địa chỉ web riêng nhưng phải nối thêm nơi lưu dữ liệu và ảnh. | Artifact | Vercel. Từ v0.5, dữ liệu và ảnh cũng lưu trên Vercel, chi tiết ở Q-09. |
| Q-03 | Phong cách hình ảnh: tông màu, website hoặc quán bạn thích, ảnh hay minh hoạ? | Chưa giả định | Hiện đại, pha hình vẽ tay. Màu nâu vàng #886828, xám ấm #7C726E, trắng ngà #FFFFF4. |
| Q-04 | Hiện bạn ghi lại món ở đâu? Có ảnh hoặc ghi chú cũ cần đưa vào không? | Rải rác, không chuyển dữ liệu cũ |  |
| Q-05 | Chỉ cafe, hay cả trà, matcha, cacao? | Chỉ cafe |  |
| Q-06 | Bạn hay ghi trên điện thoại hay máy tính? | Điện thoại |  |
| Q-07 | Các con số đích ở 1.2 (30 món trong 30 ngày, tìm trong 30 giây) đã hợp với bạn chưa? | Giữ như bản nháp |  |
| Q-08 | Chủ website đăng nhập bằng tài khoản Google hay mật khẩu riêng? | Tài khoản Google, vì dùng chung với Drive | Mật khẩu riêng (đổi ở v0.5; trước đó là tài khoản Google). |
| Q-09 | Danh sách món và nguyên liệu lưu ở đâu? Drive hợp để chứa ảnh, nhưng là kho tệp nên không tìm và lọc món như cơ sở dữ liệu. | Ảnh ở Drive, danh sách món ở một cơ sở dữ liệu nhỏ nối với Vercel | Cả hai trên Vercel (đổi ở v0.5): thông tin nhập liệu ở cơ sở dữ liệu Neon, ảnh ở Vercel Blob. Trước đó là Google Drive và Google Sheet. |

## 14. Phụ lục

### 14.1 Màn hình cần dựng mockup

Mỗi màn hình dựng ở hai cỡ: điện thoại 390 px và máy tính 1.440 px.

Bản vẽ: [Mockup Nhật ký Cafe](https://claude.ai/artifact/AEVG957DvZkPbricZvorYN). Món chưa có ảnh hiện bằng hình ly vẽ tay trên kệ. Trang chi tiết vẽ ly cắt lớp, ghi tên và lượng từng thành phần.

| Mã | Màn hình | Nội dung chính | Trạng thái cần vẽ |
| --- | --- | --- | --- |
| M1 | Thư viện | Thẻ món, ô tìm kiếm, bộ lọc, nút Thêm món | Có món, chưa có món, không tìm thấy |
| M2 | Chi tiết món | Ảnh, điểm, thành phần, tỷ lệ pha, cách pha, nút Pha lại, Sửa, Xoá | Tự pha, uống ngoài |
| M3 | Thêm và sửa món | Chọn loại, thành phần, ảnh, điểm, cảm nhận | Tự pha, uống ngoài, báo lỗi |
| M4 | Danh mục nguyên liệu | Danh sách theo nhóm, tìm, thêm | Có dữ liệu, chưa có dữ liệu |
| M5 | Chi tiết nguyên liệu | Thông tin, các món đã dùng | Hạt cafe, nhóm khác |
| M6 | Thống kê | 5 chỉ số ở mục 9, chọn khoảng thời gian | Có dữ liệu, chưa có dữ liệu |
| M7 | Cài đặt | Thùng rác, xuất dữ liệu | Thùng rác có món, trống |
| M0 | Đăng nhập | Ô mật khẩu, nút Vào nhật ký (từ v0.5 thay cho nút Google và màn hình chọn nơi lưu) | Chưa đăng nhập, sai mật khẩu, tạm khoá |

### 14.2 Bảng truy vết

| Mục tiêu | Yêu cầu | Kịch bản nghiệm thu |
| --- | --- | --- |
| BO-01 | FR-01, FR-02, FR-05, FR-06, FR-08, FR-09, FR-11, FR-12, FR-13 | UAT-01, UAT-02, UAT-05, UAT-07, UAT-08, UAT-09 |
| BO-02 | FR-01, FR-03, FR-04, FR-10 | UAT-01, UAT-04, UAT-06 |
| BO-03 | FR-06, FR-07, FR-10 | UAT-03, UAT-04 |
