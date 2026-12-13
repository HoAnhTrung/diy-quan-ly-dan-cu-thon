# DIY Quản lý Dân cư Thôn

Phần mềm **mã nguồn mở, miễn phí** giúp trưởng thôn, tổ dân phố và cán bộ xã, phường quản lý dân cư trên máy tính và điện thoại.

- **Tác giả:** Hồ Anh Trung – Chuyên viên xã Quế Sơn, TP Đà Nẵng
- **Giấy phép:** [GNU GPL-3.0](LICENSE). Được dùng, sửa và chia sẻ tự do. Ai phát hành lại bản đã sửa cũng phải công khai mã nguồn và **giữ nguyên tên tác giả**.

**Trang web dùng chung:** https://hoanhtrung.github.io/diy-quan-ly-dan-cu-thon/
(mở trang, dán link máy chủ của đơn vị mình là dùng được)

## Tính năng

| Nhóm | Chức năng |
|---|---|
| Hộ, nhân khẩu | Sổ hộ, nhân khẩu, biến động (sinh, tử, chuyển đi, chuyển đến), ô tìm kiếm thông minh (tên không dấu, viết tắt, số điện thoại, năm sinh, gõ sai chính tả) |
| Nhập liệu | Nhập tay, nhập file Excel, bổ sung thông tin hàng loạt có tự khớp tên, nhập nhanh bằng AI (Gemini) |
| Dân tự khai | Gửi 1 link cho cả thôn: người dân tự khai hoặc bổ sung hồ sơ, gửi nguyện vọng; trưởng thôn duyệt; chặn trùng số CCCD |
| Bảo mật | Đăng nhập bằng Gmail + mã PIN + mã xác nhận gửi qua Gmail; số CCCD luôn che giữa, có hình mờ chống chụp màn hình; quản trị cấp mã xem CCCD có thời hạn; tài khoản cán bộ chỉ xem |
| Lao động, chính sách | Cung – cầu lao động, đối tượng chính sách, hộ nghèo, cận nghèo |
| Bản đồ | Vị trí từng hộ, hộ tự gửi tọa độ, chỉ đường, ranh giới xã/thôn (tải lên GeoJSON), tọa độ VN2000 |
| Cộng đồng | Hộ khó khăn đột xuất, đám tang, báo sự cố (cháy rừng, tai nạn…), thông báo khẩn, nhóm Zalo, chăn nuôi |
| Văn bản | Soạn văn bản thôn theo Nghị định 30/2020/NĐ-CP: báo cáo tháng/năm, báo cáo nhanh, thông báo, giấy mời, biên bản, tờ trình, điếu văn; AI viết lại; xuất Word, in |
| Gia đình văn hóa | Bình xét theo năm: in phiếu tự chấm, nhập điểm hộ tự chấm và họp chấm, tự xét Đạt và 3 năm liền, danh sách Excel theo tổ, biên bản, đề nghị |
| Bầu cử | Danh sách cử tri theo mẫu |
| Trợ lý Trưởng thôn | Nút nổi ở góc màn hình, bấm vào mới mở. Hỏi đáp theo tài liệu đơn vị tự nạp (PDF, Word, link, dán chữ), trả lời có ghi nguồn; hỏi bằng giọng nói; bảng tin chạy chữ; kho văn bản mẫu (biên bản, giấy mời…) để tìm và tải file gốc. Quản trị nạp tri thức ngay trong khung Trợ lý; cần khóa Gemini của đơn vị |

## Cách hoạt động

```
Trang web (index.html)  ──►  Máy chủ Google Apps Script  ──►  Google Sheet (mỗi thôn 1 file)
GitHub Pages / Cloudflare     chạy trên Gmail của đơn vị        nằm trong Google Drive của đơn vị
```

- **Dữ liệu thuộc về đơn vị sử dụng:** toàn bộ nằm trong Google Drive của Gmail mà đơn vị dùng để cài máy chủ. Tác giả và người khác không truy cập được.
- **Không cần máy chủ riêng, không tốn phí:** chỉ cần một tài khoản Gmail.

## Cài đặt

Xem **[HUONG-DAN-CAI-DAT.md](HUONG-DAN-CAI-DAT.md)**. Gồm 3 phần, khoảng 20–30 phút:

1. Dán `apps-script/Code.gs` vào Google Apps Script, chạy hàm `batDauCaiDat` để lấy **mã cài đặt**, rồi triển khai thành ứng dụng web.
2. Mở trang web và dán link máy chủ.
3. Điền màn hình **Thiết lập ban đầu**: tên đơn vị, logo, danh sách thôn, Gmail quản trị. Hệ thống tự tạo dữ liệu.

## Cấu trúc thư mục

| Thư mục / tệp | Nội dung |
|---|---|
| `apps-script/Code.gs` | Máy chủ (dán vào Google Apps Script) |
| `apps-script/appsscript.json` | Tệp cấu hình dự án (dùng khi cài bằng clasp) |
| `web/index.html` | Toàn bộ giao diện, 1 tệp duy nhất |
| `web/config.js` | Có thể ghi cố định link máy chủ của đơn vị |
| `web/_headers` | Tiêu đề bảo mật khi đưa lên Cloudflare Pages |

## Trách nhiệm về dữ liệu cá nhân

Phần mềm lưu thông tin cá nhân của người dân (họ tên, ngày sinh, số CCCD, hoàn cảnh gia đình…). Đơn vị cài đặt là **bên kiểm soát và xử lý dữ liệu**, phải tuân thủ Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15 và các văn bản hướng dẫn. Cụ thể:

- Dùng Gmail của cơ quan, không dùng Gmail cá nhân.
- Không chia sẻ mã PIN.
- Chỉ cấp quyền cho đúng người cần dùng.

Phần mềm được cung cấp "nguyên trạng", không kèm bảo đảm (xem LICENSE).

## Góp ý, báo lỗi

Mở mục **Issues** trên GitHub để báo lỗi hoặc đề xuất tính năng. Mọi đóng góp mã nguồn đều được hoan nghênh và sẽ theo cùng giấy phép GPL-3.0.
