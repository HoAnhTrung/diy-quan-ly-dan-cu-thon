# Hướng dẫn cài đặt DIY Quản lý Dân cư Thôn

Thời gian khoảng 20–30 phút. Chỉ cần một máy tính có trình duyệt Chrome và một tài khoản Gmail.

> **Nên dùng Gmail của cơ quan** (VD: Gmail của UBND xã, phường hoặc của người được giao quản trị hệ thống), không dùng Gmail cá nhân. Toàn bộ dữ liệu của người dân sẽ nằm trong Google Drive của Gmail này.

---

## Phần 1. Cài máy chủ (Google Apps Script)

### Bước 1. Tạo dự án
1. Đăng nhập Gmail của đơn vị trên Chrome.
2. Mở trang **https://script.google.com** và bấm **Dự án mới** (New project).
3. Bấm vào tên "Dự án không có tiêu đề" ở góc trên và đặt tên, VD: `DIY Quan ly Dan cu`.

### Bước 2. Dán mã nguồn
1. Mở tệp [`apps-script/Code.gs`](apps-script/Code.gs) trên GitHub, bấm nút **Copy raw file** (biểu tượng 2 tờ giấy) để chép toàn bộ.
2. Quay lại Apps Script, xóa hết đoạn mã mẫu trong tệp `Mã.gs` (Ctrl + A rồi Delete) và dán mã vừa chép vào (Ctrl + V).
3. Bấm biểu tượng **💾 Lưu** (hoặc Ctrl + S).

### Bước 3. Chạy hàm cài đặt và lấy MÃ CÀI ĐẶT
1. Ở thanh công cụ phía trên, chọn hàm **`batDauCaiDat`** trong ô danh sách hàm, rồi bấm **▶ Chạy**.
2. Google sẽ hỏi cấp quyền:
   - Bấm **Xem xét quyền** và chọn đúng Gmail của đơn vị.
   - Nếu hiện "Google chưa xác minh ứng dụng này", bấm **Nâng cao**, rồi **Đi tới DIY Quan ly Dan cu (không an toàn)**. Đây là dự án của chính anh/chị nên an toàn.
   - Bấm **Cho phép**.
3. Xem **Nhật ký thực thi** ở phía dưới. Ghi lại dòng **MÃ CÀI ĐẶT (dùng 1 lần)**, gồm 8 ký tự chữ và số.

> Quên mã? Chọn hàm `xemMaCaiDat` rồi bấm **▶ Chạy** để xem lại.

### Bước 4. Triển khai thành ứng dụng web
1. Bấm nút **Triển khai** (Deploy) ở góc trên bên phải, chọn **Tùy chọn triển khai mới** (New deployment).
2. Bấm biểu tượng ⚙️ cạnh "Chọn loại", chọn **Ứng dụng web**.
3. Điền như sau:
   - **Mô tả:** Bản 1.0
   - **Thực thi với tư cách:** **Tôi** (Gmail của đơn vị)
   - **Người có quyền truy cập:** **Bất kỳ ai**
4. Bấm **Triển khai**, cấp quyền nếu được hỏi.
5. Chép **URL ứng dụng web**. Đây là **link máy chủ**, kết thúc bằng `/exec`.

> "Bất kỳ ai" là để trang web gọi được máy chủ. Dữ liệu vẫn được bảo vệ bằng Gmail, mã PIN và mã xác nhận gửi vào Gmail. Không ai mở được file Google Sheet của đơn vị.

---

## Phần 2. Mở trang web

**Cách 1 – Dùng trang web chung (nhanh nhất).** Mở trang web của phần mềm tại **https://hoanhtrung.github.io/diy-quan-ly-dan-cu-thon/**. Lần đầu mở, trang hỏi **Link máy chủ**: dán link `/exec` ở Bước 4 vào và bấm **Kết nối**.

- Link máy chủ chỉ lưu trên máy đang dùng.
- Phần mềm tự gắn link máy chủ vào các đường link gửi cho trưởng thôn và người dân, nên người nhận không phải nhập lại.

**Cách 2 – Trang web riêng của đơn vị (Cloudflare Pages, miễn phí).**
1. Tải thư mục `web` về máy.
2. Mở tệp `config.js` bằng Notepad, dán link `/exec` vào giữa hai dấu nháy của `API_URL`, rồi lưu.
3. Vào **dash.cloudflare.com**, chọn **Workers & Pages**, rồi **Create**, **Pages**, **Upload assets**.
4. Đặt tên dự án và kéo thả thư mục `web` vào, bấm **Deploy**.
5. Trang web có địa chỉ dạng `ten-du-an.pages.dev`. Tệp `_headers` tự bật các lớp bảo mật.

---

## Phần 3. Thiết lập ban đầu

Lần đầu mở trang web sau khi kết nối máy chủ, màn hình **Thiết lập ban đầu** hiện ra:

| Mục | Ghi chú |
|---|---|
| Mã cài đặt | 8 ký tự lấy ở Bước 3 |
| Tên ứng dụng, cấp và tên đơn vị, tỉnh/thành phố | Hiện trên giao diện, văn bản, giấy mời. VD: cấp **xã**, tên **Quế Sơn**, tỉnh **thành phố Đà Nẵng** |
| Số điện thoại, người hỗ trợ | Hiện ở chân trang và trong thư gửi mã đăng nhập |
| Logo | Ảnh vuông, phần mềm tự thu nhỏ |
| Gmail quản trị | Người quản lý toàn đơn vị. Nhiều Gmail thì cách nhau dấu phẩy |
| Khóa Gemini API | Không bắt buộc. Dùng cho các nút AI và Trợ lý hỏi đáp. Lấy miễn phí tại aistudio.google.com. Mẫu mặc định gemini-3.6-flash, tự chuyển mẫu khác khi mẫu cũ ngừng. Khóa miễn phí chưa dùng được nút tìm trên mạng |
| Danh sách thôn / tổ dân phố | Mỗi dòng 1 thôn. Có thể ghi thêm khu vực sau dấu `\|`. Dán thẳng từ cột Excel được |
| Kinh tuyến trục VN2000, tâm bản đồ | Để đổi tọa độ GPS sang VN2000. Có thể để sau |
| Căn cứ GĐVH của tỉnh | Các văn bản của tỉnh về Gia đình văn hóa, mỗi dòng 1 văn bản. Có thể để sau |

Bấm **Bắt đầu cài đặt**. Mỗi thôn mất vài giây để tạo dữ liệu; nhiều thôn thì phần mềm tự chạy tiếp, **không đóng trang**.

Khi xong, màn hình hiện **mã PIN quản trị** và **mã PIN từng thôn**. Hãy in hoặc lưu bảng này. Mã PIN cũng nằm trong file cấu hình trên Drive.

---

## Phần 4. Sau khi cài đặt

1. **Mở file cấu hình** `00_CAU HINH - DIY Quan ly Dan cu` trong Google Drive (thư mục `DIY Quan ly Dan cu`):
   - Sheet **THON**, cột D: điền Gmail của trưởng thôn, cách nhau dấu phẩy nếu nhiều người. Có thể đổi mã PIN ở cột E.
   - Sheet **QUAN_TRI**: Gmail và PIN quản trị, khóa Gemini, Gmail cán bộ **chỉ xem**.
   - Sheet **DON_VI**: thông tin đơn vị. Quản trị cũng sửa được ngay trên trang web bằng nút ⚙️.
   - Mọi chỉnh sửa trong file này được tự động cập nhật vào hệ thống.
2. **Gửi cho mỗi trưởng thôn:** link trang web, mã PIN của thôn. Họ đăng nhập bằng Gmail đã điền ở cột D.
3. **Đăng nhập quản trị:** chọn thôn bất kỳ, nhập Gmail quản trị và PIN quản trị. Nút ⚙️ để sửa thông tin đơn vị, logo và tải ranh giới bản đồ.
4. **Thêm thôn sau này:** thêm dòng mới vào sheet THON (mã thôn viết hoa không dấu, tên thôn, mã PIN 6 số), rồi trong Apps Script chạy hàm `taoTatCaThon`.
5. **Sao lưu:** hệ thống tự sao lưu mọi file thôn lúc 1 giờ sáng hằng ngày vào thư mục `Backup`, giữ 30 ngày.

### Ranh giới bản đồ
Quản trị bấm ⚙️ ở mục **Ranh giới bản đồ** và tải lên:
- **Ranh giới xã/phường:** tệp GeoJSON có vùng ranh giới. Có thể xuất từ QGIS: chuột phải lớp, **Export**, **Save Features As**, định dạng GeoJSON, hệ tọa độ **EPSG:4326**.
- **Ranh giới thôn:** tệp GeoJSON, mỗi thôn là 1 vùng, có thuộc tính tên (`ten`, `name` hoặc `TEN_THON`). Tên thôn sẽ hiện ở giữa vùng.

---

## Cập nhật phiên bản mới

1. Chép `apps-script/Code.gs` mới, dán đè vào Apps Script và **Lưu**.
2. Bấm **Triển khai**, chọn **Quản lý các tùy chọn triển khai**, bấm biểu tượng ✏️, chọn **Phiên bản: Phiên bản mới**, rồi **Triển khai**.
   - Làm đúng cách này thì link `/exec` giữ nguyên.
   - **Không** tạo "Tùy chọn triển khai mới", vì như vậy link sẽ đổi.
3. Nếu dùng trang web riêng (Cách 2), tải lại `web/index.html` mới lên.

Dữ liệu không bị ảnh hưởng khi cập nhật.

---

## Lỗi thường gặp

| Hiện tượng | Cách xử lý |
|---|---|
| "Không kết nối được máy chủ" | Kiểm tra link phải kết thúc bằng `/exec`, không phải `/dev`. Ở Bước 4 phải chọn **Bất kỳ ai** |
| "Mã cài đặt không đúng" | Chạy lại hàm `xemMaCaiDat` để xem mã |
| Không nhận được mã đăng nhập | Xem thư mục Spam/Quảng cáo trong Gmail. Gmail thường gửi tối đa khoảng 100 thư mỗi ngày |
| Sửa mã xong mà trang web không đổi | Phải triển khai **Phiên bản mới** như mục Cập nhật |
| Mở link bị lỗi khi đăng nhập nhiều Gmail | Mở bằng tab ẩn danh, hoặc xóa đoạn `/u/0/`, `/u/1/` trong link |
| Các nút AI báo chưa cấu hình | Điền khóa Gemini vào sheet QUAN_TRI, ô B4 |
| Trợ lý trả lời "chưa có trong tài liệu" | Quản trị đăng nhập, bấm nút 🤖 ở góc màn hình, mục Nạp tri thức, tải lên kế hoạch, văn bản của đơn vị |
| Muốn cho trưởng thôn tải văn bản mẫu | Khi nạp, chọn loại "Văn bản mẫu, biểu mẫu" và đánh dấu "Lưu cả file gốc". File gốc nằm trong thư mục Tai lieu Tro ly trên Drive của tài khoản quản trị (không chia sẻ ra ngoài) |
| Muốn đổi biểu tượng phần mềm | Thay các tệp trong thư mục web: icon.svg, icon-192.png, icon-512.png, apple-touch-icon.png (biểu tượng app, nút Trợ lý) và logo-tro-ly.svg (huy hiệu trong khung Trợ lý); sửa tên trong manifest.webmanifest |
| Đã cài bản cũ, muốn có Trợ lý | Dán Code.gs mới vào Apps Script, Triển khai > Quản lý > sửa > Phiên bản mới; đưa lại thư mục web (gồm web/lib) lên Cloudflare Pages |

---

Tác giả: **Hồ Anh Trung – Chuyên viên xã Quế Sơn, TP Đà Nẵng**. Phần mềm phát hành theo giấy phép GNU GPL-3.0.
