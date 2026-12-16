/**
 * DIY QUẢN LÝ DÂN CƯ THÔN – bản mã nguồn mở (bản trắng, tự cấu hình)
 * Tác giả: Hồ Anh Trung – Chuyên viên xã Quế Sơn, TP Đà Nẵng
 * Giấy phép: GNU GPL-3.0 – xem tệp LICENSE. Giữ nguyên dòng tác giả khi phân phối lại.
 *
 * Mô hình: 1 mã nguồn Apps Script + 1 file Google Sheet riêng cho mỗi thôn/tổ dân phố
 * + 1 file CẤU HÌNH chung, tất cả nằm trong thư mục Drive "DIY Quan ly Dan cu"
 * của chính Gmail triển khai (dữ liệu thuộc về đơn vị sử dụng).
 *
 * CÀI ĐẶT (xem HUONG-DAN-CAI-DAT.md):
 *   1. Dán mã này vào dự án Apps Script mới → chạy hàm batDauCaiDat → cấp quyền → xem MÃ CÀI ĐẶT trong Nhật ký.
 *   2. Triển khai → Ứng dụng web: Thực thi với tư cách "Tôi", Ai có quyền truy cập "Bất kỳ ai" → chép link /exec.
 *   3. Mở trang web, dán link /exec, nhập MÃ CÀI ĐẶT và điền thông tin đơn vị → hệ thống tự tạo dữ liệu.
 */

const APP_NAME_MAC_DINH = 'DIY Quản lý Dân cư Thôn';
const TZ = 'Asia/Ho_Chi_Minh';
const TEN_THU_MUC = 'DIY Quan ly Dan cu';
const TAC_GIA = 'Hồ Anh Trung – Chuyên viên xã Quế Sơn, TP Đà Nẵng';

/** Thông tin đơn vị (đọc từ file cấu hình, sheet DON_VI). */
function dv_() {
  let c = {};
  try { c = cauHinh_().dv || {}; } catch (e) {}
  return Object.assign({ tenApp: APP_NAME_MAC_DINH, loai: 'xã', ten: '', tinh: '', hotline: '', nguoiHoTro: '' }, c);
}
function tenDV_() { const d = dv_(); return d.ten ? d.loai + ' ' + d.ten : 'đơn vị'; }
function lienHe_() { const d = dv_(); return d.hotline ? ' Liên hệ hỗ trợ: ' + d.hotline + '.' : ' Liên hệ quản trị hệ thống.'; }

const COT = {
  HO_GIA_DINH: ['MaHo', 'ChuHo', 'ToXom', 'DiaChi', 'DienThoai', 'DienHo', 'GhiChu', 'NgayTao', 'NgayCapNhat', 'ToaDo', 'NhomHo'],
  NHAN_KHAU: ['MaNK', 'MaHo', 'HoTen', 'NgaySinh', 'GioiTinh', 'QuanHe', 'DanToc', 'TonGiao', 'NgheNghiep',
              'DienThoai', 'DangVien', 'HoiDoanThe', 'TinhTrang', 'GhiChu', 'NgayCapNhat', 'CCCD',
              'DoiTuongCS', 'HuongTroCap',
              'LD_TinhTrang', 'LD_TrinhDoPT', 'LD_CMKT', 'LD_ChuyenNganh', 'LD_ViThe', 'LD_CongViec',
              'LD_NoiLam', 'LD_BHXH', 'LD_NhuCau', 'LD_NgayDieuTra', 'Zalo',
              'DangHoc', 'TruongHoc', 'NoiOHienTai', 'NangKhieu', 'NoNH', 'HoTenCha', 'HoTenMe', 'NopNoiKhac', 'DongHoiPhi'],
  BIEN_DONG: ['MaBD', 'Ngay', 'Loai', 'MaNK', 'HoTen', 'MaHo', 'NoiDung', 'ThoiGianNhap'],
  CAU_LAO_DONG: ['MaCau', 'DonVi', 'NganhNghe', 'SoLuong', 'YeuCau', 'MucLuong', 'NoiLam', 'LienHe', 'Ngay', 'TinhTrang'],
  NHAT_KY: ['ThoiGian', 'NguoiDung', 'HanhDong', 'ChiTiet'],
  CHAN_NUOI: ['MaCN', 'MaHo', 'VatNuoi', 'SoLuong', 'QuyMo', 'TiemPhong', 'NgayTiem', 'ChuongTrai', 'GhiChu', 'NgayCapNhat', 'DVN', 'MucDich', 'NgayBatDau', 'DuKienXuat', 'SoXuat', 'SanLuongXuat'],
  QUA_TANG: ['MaQT', 'Nam', 'Dot', 'MaHo', 'ChuHo', 'ToXom', 'Nhom', 'HinhThuc', 'GiaTri', 'DonViTang', 'DaTrao', 'NgayTrao', 'NguoiNhan', 'GhiChu', 'NgayCapNhat'],
  DAT_5: ['MaHD', 'MaHo', 'ChuHo', 'SoHD', 'ViTri', 'DienTich', 'DonGia', 'SoTienNam', 'GiaTriHD', 'TuNgay', 'DenNgay', 'CachNop', 'TrangThai', 'GhiChu', 'NgayCapNhat', 'DonViGia'],
  NOP_DAT: ['MaND', 'MaHD', 'MaHo', 'Nam', 'SoTien', 'NgayNop', 'NguoiNop', 'NguoiThu', 'GhiChu', 'NgayTao'],
  HO_TRO: ['MaHT', 'MaHo', 'NguoiHuong', 'TenDuAn', 'NoiDung', 'CoQuan', 'GiaTri', 'TuNgay', 'DenNgay', 'GhiChu', 'NgayCapNhat'],
  GDVH: ['MaGD', 'Nam', 'MaHo', 'ChuHo', 'ToXom', 'TuCham', 'DiemHop', 'KhongXet', 'LyDo', 'KetQua', 'Dat3Nam', 'DeNghiGK', 'BieuQuyet', 'GhiChu', 'NgayCapNhat'],
  KHOAN_THU: ['MaKT', 'Nam', 'Ten', 'Loai', 'CachTinh', 'MucThu', 'TuoiTu', 'TuoiDen', 'TuoiDenNu', 'MienGiam', 'TyLeThon', 'NopVe', 'HanThu', 'GhiChu', 'TrangThai', 'NgayCapNhat', 'DoiTuong', 'GiamCho', 'TyLeGiam', 'DieuKien', 'MaChung'],
  BO_THU: ['MaBT', 'MaKT', 'MaHo', 'ChuHo', 'ToXom', 'SoNguoi', 'SoMien', 'DieuChinh', 'PhaiThu', 'ChiTiet', 'GhiChu', 'Tay', 'NgayLap'],
  PHIEU_THU: ['MaPT', 'SoPhieu', 'Ngay', 'MaKT', 'TenKT', 'MaHo', 'ChuHo', 'ToXom', 'SoTien', 'HinhThuc', 'NguoiNop', 'NguoiThu', 'GhiChu', 'TrangThai', 'NgayTao', 'NguoiGhi'],
  NOP_TREN: ['MaNT', 'Ngay', 'MaKT', 'TenKT', 'SoTienThu', 'TrichThon', 'NopXa', 'NguoiNop', 'NguoiNhan', 'ChungTu', 'GhiChu', 'TrangThai', 'NgayTao'],
  KHO_KHAN: ['MaKK', 'MaThon', 'Thon', 'MaHo', 'ChuHo', 'ToaDo', 'DienThoai', 'Loai', 'MucDo', 'NoiDung', 'CanHoTro',
             'NguoiBao', 'NgayBao', 'TrangThai', 'XuLy', 'NguoiXuLy', 'NgayXuLy'],
  CAN_BO_THON: ['MaThon', 'Thon', 'ChucDanh', 'HoTen', 'DienThoai', 'GhiChu', 'NgayCapNhat'],
  TO_DAN_CU: ['MaThon', 'Thon', 'TenTo', 'ToTruong', 'DienThoai', 'GhiChu', 'NgayCapNhat'],
  SU_KIEN: ['MaSK', 'MaThon', 'Thon', 'Loai', 'MaHo', 'ChuHo', 'ToaDo', 'NoiDung', 'ThoiGian', 'HetHien', 'NguoiBao', 'NgayBao'],
  CHO_DUYET: ['MaCD', 'NgayGui', 'ChuHo', 'ToXom', 'DiaChi', 'DienThoai', 'SoTV', 'DuLieu', 'TrangThai', 'LyDo', 'NguoiDuyet', 'NgayDuyet', 'Loai', 'MaHo', 'NguyenVong']
};
const TIEU_DE = {
  HO_GIA_DINH: ['Mã hộ', 'Chủ hộ', 'Tổ/Xóm', 'Địa chỉ', 'Điện thoại', 'Diện hộ', 'Ghi chú', 'Ngày tạo', 'Cập nhật', 'Tọa độ (vĩ độ, kinh độ)', 'Nhóm hộ (thăm, tặng quà)'],
  NHAN_KHAU: ['Mã NK', 'Mã hộ', 'Họ và tên', 'Ngày sinh', 'Giới tính', 'Quan hệ với chủ hộ', 'Dân tộc', 'Tôn giáo',
              'Nghề nghiệp', 'Điện thoại', 'Đảng viên', 'Hội đoàn thể', 'Tình trạng', 'Ghi chú', 'Cập nhật', 'Số CCCD',
              'Đối tượng chính sách', 'Hưởng trợ cấp',
              'LĐ – Tình trạng hoạt động', 'LĐ – Trình độ phổ thông', 'LĐ – Trình độ CMKT', 'LĐ – Chuyên ngành',
              'LĐ – Vị thế việc làm', 'LĐ – Công việc cụ thể', 'LĐ – Nơi làm việc', 'LĐ – BHXH', 'LĐ – Nhu cầu',
              'LĐ – Ngày điều tra', 'Zalo',
              'Đang học (cấp/bậc)', 'Trường đang học', 'Đang ở đâu, làm gì', 'Năng khiếu', 'Nợ ngân hàng', 'Họ tên cha', 'Họ tên mẹ', 'Đã nộp tại cơ quan, đơn vị', 'Đóng hội phí tại (người ở nhiều hội)'],
  BIEN_DONG: ['Mã BĐ', 'Ngày', 'Loại biến động', 'Mã NK', 'Họ và tên', 'Mã hộ', 'Nội dung', 'Thời gian nhập'],
  CAU_LAO_DONG: ['Mã', 'Đơn vị / hộ cần tuyển', 'Ngành nghề', 'Số lượng', 'Yêu cầu', 'Mức lương', 'Nơi làm việc',
                 'Liên hệ', 'Ngày ghi', 'Tình trạng'],
  NHAT_KY: ['Thời gian', 'Người dùng', 'Hành động', 'Chi tiết'],
  CHAN_NUOI: ['Mã', 'Mã hộ', 'Vật nuôi', 'Số lượng', 'Quy mô (của hộ)', 'Đã tiêm phòng', 'Ngày tiêm gần nhất', 'Chuồng trại', 'Ghi chú', 'Cập nhật', 'Đơn vị vật nuôi (ĐVN)', 'Mục đích nuôi', 'Bắt đầu nuôi', 'Dự kiến xuất', 'Số con xuất trong kỳ', 'Sản lượng xuất (kg)'],
  QUA_TANG: ['Mã', 'Năm', 'Đợt', 'Mã hộ', 'Chủ hộ', 'Tổ', 'Nhóm hộ', 'Hình thức', 'Giá trị (đ)', 'Đơn vị tặng', 'Đã trao', 'Ngày trao', 'Người nhận', 'Ghi chú', 'Cập nhật'],
  DAT_5: ['Mã HĐ', 'Mã hộ', 'Chủ hộ', 'Số hợp đồng', 'Vị trí, xứ đồng', 'Diện tích (m²)', 'Đơn giá (đ/m²/năm)', 'Tiền mỗi năm (đ)', 'Giá trị hợp đồng (đ)', 'Từ ngày', 'Đến ngày', 'Cách nộp', 'Trạng thái', 'Ghi chú', 'Cập nhật', 'Cách tính giá'],
  NOP_DAT: ['Mã', 'Mã HĐ', 'Mã hộ', 'Năm', 'Số tiền (đ)', 'Ngày nộp', 'Người nộp', 'Người thu', 'Ghi chú', 'Ngày ghi'],
  HO_TRO: ['Mã', 'Mã hộ', 'Người hưởng', 'Tên dự án, chương trình', 'Nội dung hỗ trợ', 'Cơ quan, nguồn', 'Giá trị (đ)', 'Từ ngày', 'Đến ngày', 'Ghi chú', 'Cập nhật'],
  GDVH: ['Mã', 'Năm', 'Mã hộ', 'Chủ hộ', 'Tổ', 'Hộ tự chấm', 'Họp thôn chấm', 'Không xét', 'Lý do', 'Kết quả', 'Đạt 3 năm liền', 'Đề nghị giấy khen', 'Biểu quyết (%)', 'Ghi chú', 'Cập nhật'],
  KHOAN_THU: ['Mã', 'Năm', 'Tên khoản thu', 'Loại', 'Cách tính', 'Mức thu (đ)', 'Tuổi từ', 'Tuổi đến (nam)', 'Tuổi đến (nữ)', 'Miễn cho', 'Trích lại thôn (%)', 'Nộp về', 'Hạn thu', 'Ghi chú, căn cứ', 'Trạng thái', 'Cập nhật', 'Hội, đoàn thể', 'Giảm cho', 'Giảm (%)', 'Điều kiện tự đặt', 'Mã khoản chung xã'],
  BO_THU: ['Mã', 'Mã khoản thu', 'Mã hộ', 'Chủ hộ', 'Tổ', 'Số người tính', 'Số người miễn', 'Điều chỉnh (đ)', 'Phải thu (đ)', 'Chi tiết', 'Ghi chú', 'Sửa tay', 'Ngày lập'],
  PHIEU_THU: ['Mã', 'Số phiếu', 'Ngày thu', 'Mã khoản thu', 'Khoản thu', 'Mã hộ', 'Chủ hộ', 'Tổ', 'Số tiền (đ)', 'Hình thức', 'Người nộp', 'Người thu', 'Ghi chú', 'Trạng thái', 'Ngày ghi', 'Tài khoản ghi'],
  NOP_TREN: ['Mã', 'Ngày nộp', 'Mã khoản thu', 'Khoản thu', 'Số đã thu (đ)', 'Trích lại thôn (đ)', 'Số nộp (đ)', 'Người nộp', 'Người nhận', 'Chứng từ', 'Ghi chú', 'Trạng thái', 'Ngày ghi'],
  KHO_KHAN: ['Mã', 'Mã thôn', 'Thôn', 'Mã hộ', 'Chủ hộ', 'Tọa độ', 'Điện thoại', 'Loại khó khăn', 'Mức độ', 'Nội dung',
             'Cần hỗ trợ', 'Người báo', 'Ngày báo', 'Trạng thái', 'Xử lý / hỗ trợ', 'Người xử lý', 'Ngày xử lý'],
  CAN_BO_THON: ['Mã thôn', 'Thôn', 'Chức danh', 'Họ và tên', 'Điện thoại', 'Ghi chú', 'Cập nhật'],
  TO_DAN_CU: ['Mã thôn', 'Thôn', 'Tên tổ dân cư', 'Tổ trưởng', 'Điện thoại', 'Ghi chú', 'Cập nhật'],
  SU_KIEN: ['Mã', 'Mã thôn', 'Thôn', 'Loại', 'Mã hộ', 'Chủ hộ', 'Tọa độ', 'Nội dung', 'Thời gian (lễ tang, an táng…)', 'Hiện đến ngày', 'Người báo', 'Ngày báo'],
  CHO_DUYET: ['Mã', 'Ngày gửi', 'Chủ hộ', 'Tổ/Xóm', 'Địa chỉ', 'Điện thoại', 'Số người', 'Dữ liệu (JSON)', 'Trạng thái', 'Lý do', 'Người duyệt', 'Ngày duyệt', 'Loại', 'Mã hộ', 'Nguyện vọng gửi BND thôn']
};

const DANH_MUC = {
  GioiTinh: ['Nam', 'Nữ'],
  QuanHe: ['Chủ hộ', 'Vợ', 'Chồng', 'Con', 'Cha', 'Mẹ', 'Ông', 'Bà', 'Cháu', 'Anh', 'Chị', 'Em', 'Con dâu', 'Con rể', 'Khác'],
  DanToc: ['Kinh', 'Cơ Tu', 'Khác'],
  TonGiao: ['Không', 'Phật giáo', 'Công giáo', 'Tin lành', 'Cao Đài', 'Khác'],
  DienHo: ['Bình thường', 'Hộ nghèo', 'Hộ cận nghèo', 'Gia đình chính sách', 'Hộ khó khăn'],
  HoiDoanThe: ['Nông dân', 'Phụ nữ', 'Cựu chiến binh', 'Đoàn thanh niên', 'Người cao tuổi'],
  TinhTrang: ['Thường trú', 'Tạm trú', 'Tạm vắng', 'Đã chuyển đi', 'Đã mất'],
  LoaiBienDong: ['Sinh', 'Chuyển đến', 'Chuyển đi', 'Tạm trú', 'Tạm vắng', 'Trở về', 'Mất', 'Khác'],
  // Đối tượng chính sách (chọn nhiều)
  DoiTuongCS: ['Thương binh', 'Bệnh binh', 'Người hưởng chính sách như thương binh', 'Thân nhân liệt sĩ',
    'Bà mẹ Việt Nam anh hùng', 'Người HĐKC bị nhiễm chất độc hóa học', 'Người hoạt động kháng chiến',
    'Người có công giúp đỡ cách mạng', 'Con đẻ người HĐKC bị nhiễm CĐHH', 'Người cao tuổi hưởng trợ cấp xã hội',
    'Người khuyết tật nhẹ', 'Người khuyết tật nặng', 'Người khuyết tật đặc biệt nặng',
    'Trẻ em mồ côi / hoàn cảnh đặc biệt', 'Người đơn thân nghèo nuôi con', 'Đối tượng bảo trợ xã hội khác'],
  HuongTroCap: ['Không', 'Trợ cấp ưu đãi người có công', 'Trợ cấp xã hội hằng tháng', 'Cả hai loại'],
  // Cung lao động (người từ 15 tuổi trở lên)
  LD_TinhTrang: ['Có việc làm', 'Thất nghiệp', 'Đang đi học', 'Nghỉ hưu / già yếu', 'Nội trợ',
    'Mất khả năng lao động', 'Không tham gia hoạt động kinh tế khác'],
  LD_TrinhDoPT: ['Chưa đi học', 'Tiểu học', 'THCS', 'THPT'],
  DangHoc: ['Mầm non', 'Tiểu học', 'THCS', 'THPT', 'Trung cấp, học nghề', 'Cao đẳng', 'Đại học', 'Sau đại học'],
  NangKhieu: ['Bóng đá', 'Bóng chuyền', 'Điền kinh', 'Cầu lông', 'Bóng bàn', 'Võ thuật', 'Bơi lội', 'Cờ vua, cờ tướng', 'Hát', 'Múa',
    'Nhạc cụ', 'Vẽ, mỹ thuật', 'Tin học', 'Ngoại ngữ', 'Dẫn chương trình (MC)'],
  NopNoiKhac: ['Quỹ phòng chống thiên tai', 'Quỹ vì người nghèo', 'Quỹ đền ơn đáp nghĩa', 'Quỹ chữ thập đỏ', 'Quỹ bảo trợ trẻ em', 'Quỹ người cao tuổi'],
  NoNH: ['NH Chính sách xã hội', 'NH Nông nghiệp (Agribank)', 'Ngân hàng khác', 'Quỹ tín dụng, tổ chức khác'],
  LD_CMKT: ['Chưa qua đào tạo', 'Đào tạo dưới 3 tháng', 'Sơ cấp', 'Trung cấp', 'Cao đẳng', 'Đại học', 'Trên đại học'],
  LD_ViThe: ['Tự làm nông nghiệp', 'Tự làm phi nông nghiệp', 'Làm công ăn lương', 'Chủ cơ sở SXKD',
    'Lao động gia đình', 'Xã viên HTX'],
  LD_NoiLam: ['Trong xã', 'Ngoài xã, trong tỉnh/thành phố', 'Tỉnh/TP khác', 'Nước ngoài'],
  LD_BHXH: ['Không', 'BHXH bắt buộc', 'BHXH tự nguyện'],
  LD_NhuCau: ['Tìm việc làm', 'Học nghề', 'Đi làm việc ở nước ngoài', 'Vay vốn tạo việc làm', 'Chuyển đổi nghề'],
  CauTinhTrang: ['Đang tuyển', 'Đã tuyển đủ'],
  Zalo: ['Chưa kiểm tra', 'Có Zalo', 'Không có Zalo', 'Đã vào nhóm'],
  // Chăn nuôi
  // Loại vật nuôi theo hệ số đơn vị vật nuôi (Phụ lục IV Thông tư 94/2025/TT-BNNMT, hiệu lực 01/01/2026)
  VatNuoi: ['Trâu', 'Nghé (dưới 6 tháng)', 'Bò thịt (bò nội)', 'Bò thịt (bò lai, bò ngoại)', 'Bò sữa', 'Bê (dưới 6 tháng)',
    'Lợn thịt (lợn nội)', 'Lợn thịt (lợn lai, ngoại)', 'Lợn nái (nội)', 'Lợn nái (lai, ngoại)', 'Lợn đực giống', 'Lợn con (dưới 28 ngày)',
    'Gà ta (gà nội)', 'Gà thịt (công nghiệp)', 'Gà đẻ trứng', 'Vịt thịt', 'Vịt đẻ trứng', 'Ngan', 'Ngỗng', 'Chim cút', 'Bồ câu', 'Đà điểu',
    'Dê', 'Cừu', 'Ngựa', 'Thỏ', 'Hươu sao', 'Chó', 'Mèo', 'Ong mật (đàn)', 'Chim yến (nhà)', 'Khác'],
  QuyMoCN: ['Chăn nuôi nông hộ', 'Trang trại quy mô nhỏ', 'Trang trại quy mô vừa', 'Trang trại quy mô lớn'],
  MucDichCN: ['Nuôi thịt', 'Sinh sản, làm giống', 'Lấy trứng', 'Lấy sữa', 'Cày kéo', 'Lấy mật', 'Làm cảnh, giữ nhà', 'Khác'],
  NhomHo: ['Hộ khó khăn', 'Gia đình chính sách khó khăn', 'Hộ có người có công', 'Người cao tuổi neo đơn', 'Hộ có người khuyết tật', 'Hộ bảo trợ xã hội'],
  HinhThucQua: ['Tiền mặt', 'Quà hiện vật', 'Tiền và quà'],
  CachNopDat: ['Nộp một lần', 'Nộp hằng năm'],
  TiemPhong: ['Lở mồm long móng', 'Tụ huyết trùng', 'Viêm da nổi cục', 'Dịch tả lợn', 'Dịch tả lợn châu Phi', 'Tai xanh',
    'Cúm gia cầm', 'Newcastle', 'Dại'],
  ChuongTrai: ['Đạt vệ sinh môi trường', 'Chưa đạt', 'Nuôi thả'],
  // Hộ khó khăn đột xuất
  LoaiKK: ['Ốm đau nặng, nằm viện', 'Tai nạn', 'Mất người lao động chính', 'Nhà sập, tốc mái (thiên tai)', 'Hỏa hoạn',
    'Thiếu đói', 'Mất mùa, vật nuôi chết do dịch', 'Khác'],
  MucDoKK: ['Khẩn cấp', 'Cần hỗ trợ sớm', 'Theo dõi'],
  HoTroKK: ['Thăm hỏi', 'Tiền mặt', 'Gạo, lương thực', 'Sửa chữa nhà', 'Viện phí, y tế', 'Vay vốn', 'Khác'],
  TrangThaiKK: ['Mới báo', 'Đang hỗ trợ', 'Đã hỗ trợ', 'Đã ổn định'],
  LoaiSK: ['Đám tang', 'Đám cưới', 'Sự kiện khác'],
  LoaiSC: ['Cháy rừng', 'Cháy nhà, cháy nổ', 'Tai nạn giao thông', 'Sạt lở, ngập lụt', 'Cây đổ, sự cố điện', 'Mất an ninh trật tự', 'Sự cố khác']
};

/* ===================== CÀI ĐẶT (anh Trung chạy trong trình soạn thảo) ===================== */

/** BƯỚC 1 (chạy trong trình soạn thảo Apps Script): tạo thư mục, file cấu hình và MÃ CÀI ĐẶT dùng 1 lần. */
function batDauCaiDat() {
  const props = PropertiesService.getScriptProperties();
  const folder = layThuMuc_();
  let cfgId = props.getProperty('CFG_ID');
  if (!cfgId) {
    const ss = SpreadsheetApp.create('00_CAU HINH - DIY Quan ly Dan cu');
    DriveApp.getFileById(ss.getId()).moveTo(folder);
    const sh = ss.getSheets()[0].setName('THON');
    sh.getRange('A:G').setNumberFormat('@');
    sh.getRange(1, 1, 1, 7).setValues([['Mã thôn', 'Tên thôn', 'Đầu mối', 'Gmail trưởng thôn (nhiều Gmail cách nhau dấu phẩy)',
      'Mã PIN', 'ID file Sheet', 'Link Sheet']]).setFontWeight('bold').setBackground('#0b6e4f').setFontColor('#fff').setWrap(true);
    sh.setFrozenRows(1); sh.setColumnWidth(4, 320); sh.setColumnWidths(6, 2, 220);
    const ad = ss.insertSheet('QUAN_TRI');
    ad.getRange('A:B').setNumberFormat('@');
    ad.getRange('A1:B3').setValues([['Mục', 'Giá trị'],
      ['Gmail cấp xã (xem được tất cả thôn, cách nhau dấu phẩy)', ''],
      ['PIN cấp xã', taoPin_()]]);
    ad.getRange('A4:B5').setValues([['Khóa Gemini API (AI) – lấy miễn phí tại aistudio.google.com', ''],
      ['Mô hình AI', 'gemini-3.6-flash']]);
    ad.getRange('A1:B1').setFontWeight('bold'); ad.setColumnWidth(1, 380); ad.setColumnWidth(2, 300);
    taoSheetDonVi_(ss);
    cfgId = ss.getId();
    props.setProperty('CFG_ID', cfgId);
  }
  if (!props.getProperty('DA_CAI')) props.setProperty('MA_CAI_DAT', ngauNhien_(8, '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'));
  // Tự cập nhật mỗi khi anh sửa file cấu hình
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'capNhatCauHinh')
    .forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('capNhatCauHinh').forSpreadsheet(cfgId).onEdit().create();
  capNhatCauHinh();
  try { caiDatSaoLuu(); } catch (e) {}
  if (props.getProperty('DA_CAI')) { Logger.log('Hệ thống đã cài đặt trước đó. File cấu hình: ' + SpreadsheetApp.openById(cfgId).getUrl()); return; }
  Logger.log('========================================================');
  Logger.log('MÃ CÀI ĐẶT (dùng 1 lần): ' + props.getProperty('MA_CAI_DAT'));
  Logger.log('Bước tiếp theo: Triển khai → Tùy chọn triển khai mới → Ứng dụng web,');
  Logger.log('  Thực thi với tư cách: Tôi; Ai có quyền truy cập: Bất kỳ ai → chép link /exec.');
  Logger.log('Sau đó mở trang web, dán link /exec và nhập mã cài đặt ở trên.');
  Logger.log('File cấu hình: ' + SpreadsheetApp.openById(cfgId).getUrl());
  Logger.log('========================================================');
}
/** Tên cũ – vẫn dùng được. */
function khoiTaoHeThong() { batDauCaiDat(); }
/** Xem lại mã cài đặt nếu quên (chỉ chủ dự án chạy được trong trình soạn thảo). */
function xemMaCaiDat() { Logger.log(PropertiesService.getScriptProperties().getProperty('MA_CAI_DAT') || 'Hệ thống đã cài đặt xong, không còn mã cài đặt.'); }

const DV_TRUONG = [['tenApp', 'Tên ứng dụng'], ['loai', 'Cấp đơn vị (xã / phường / đặc khu)'], ['ten', 'Tên đơn vị (VD: Quế Sơn)'],
  ['tinh', 'Tỉnh / thành phố (VD: thành phố Đà Nẵng)'], ['hotline', 'Số điện thoại hỗ trợ'], ['nguoiHoTro', 'Người quản trị / hỗ trợ'],
  ['logo', 'Logo (ảnh nén, tự điền khi tải lên)'], ['kinhTuyen', 'Kinh tuyến trục VN2000 của tỉnh (VD: 107.75)'],
  ['tam', 'Tâm bản đồ (vĩ độ, kinh độ)'], ['canCuGDVH', 'Căn cứ văn bản GĐVH của tỉnh (mỗi dòng 1 căn cứ)'], ['nhung', 'Link ứng dụng bản đồ riêng (nếu có)']];
function taoSheetDonVi_(ss) {
  let sh = ss.getSheetByName('DON_VI');
  if (sh) return sh;
  sh = ss.insertSheet('DON_VI');
  sh.getRange('A:C').setNumberFormat('@');
  sh.getRange(1, 1, 1, 3).setValues([['Khóa', 'Mục', 'Giá trị']]).setFontWeight('bold').setBackground('#0b6e4f').setFontColor('#fff');
  sh.getRange(2, 1, DV_TRUONG.length, 3).setValues(DV_TRUONG.map(r => [r[0], r[1], r[0] === 'tenApp' ? APP_NAME_MAC_DINH : r[0] === 'loai' ? 'xã' : '']));
  sh.setColumnWidth(2, 340); sh.setColumnWidth(3, 420); sh.hideColumns(1);
  return sh;
}

/** Tạo Sheet cho mọi thôn có trong file cấu hình mà chưa có dữ liệu (chạy lại sau khi thêm thôn mới). */
function taoTatCaThon() {
  const v = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('CFG_ID')).getSheetByName('THON').getDataRange().getDisplayValues();
  for (let i = 1; i < v.length; i++) if (v[i][0] && !v[i][5]) { try { taoSheetThon_(v[i][0]); } catch (e) { Logger.log(v[i][1] + ': ' + e.message); } }
  capNhatCauHinh();
}

/** Đọc file cấu hình → lưu vào bộ nhớ của script. Tự chạy khi anh sửa file cấu hình. */
function capNhatCauHinh() {
  const props = PropertiesService.getScriptProperties();
  const cfgId = props.getProperty('CFG_ID');
  const ss = SpreadsheetApp.openById(cfgId);
  const v = ss.getSheetByName('THON').getDataRange().getDisplayValues();
  const thon = {};
  for (let i = 1; i < v.length; i++) {
    if (!v[i][0]) continue;
    const gmails = tachGmail_(v[i][3]);
    thon[v[i][0]] = { ma: v[i][0], ten: v[i][1], dauMoi: v[i][2], gmails: gmails, pin: String(v[i][4]).trim(), sheetId: v[i][5] };
  }
  const shQT = ss.getSheetByName('QUAN_TRI');
  if (shQT.getLastRow() < 5) shQT.getRange('A4:B5').setValues([['Khóa Gemini API (AI) – lấy miễn phí tại aistudio.google.com', ''], ['Mô hình AI', 'gemini-3.6-flash']]);
  if (shQT.getLastRow() < 7) { shQT.getRange('B6:B7').setNumberFormat('@');
    shQT.getRange('A6:B7').setValues([['Gmail cán bộ xã CHỈ XEM & XUẤT dữ liệu (1–2 người, cách nhau dấu phẩy)', ''], ['PIN cán bộ xã', taoPin_()]]); }
  const qt = shQT.getRange('B2:B7').getDisplayValues();
  props.setProperty('GEMINI_KEY', String(qt[2][0] || '').trim()); // không bao giờ gửi xuống trình duyệt
  const moHinh = String(qt[3][0] || 'gemini-3.6-flash').trim();
  if (props.getProperty('GEMINI_MODEL') !== moHinh) props.deleteProperty('GEMINI_MODEL_OK');
  props.setProperty('GEMINI_MODEL', moHinh);
  const dvSh = ss.getSheetByName('DON_VI') || taoSheetDonVi_(ss), dvV = dvSh.getDataRange().getDisplayValues(), dv = {};
  for (let i = 1; i < dvV.length; i++) if (dvV[i][0]) dv[dvV[i][0]] = String(dvV[i][2] || '').trim();
  const cfg = { thon: thon, gmailXa: tachGmail_(qt[0][0]), pinXa: String(qt[1][0]).trim(), gmailCB: tachGmail_(qt[4][0]), pinCB: String(qt[5][0]).trim(), dv: dv };
  props.setProperty('CFG', JSON.stringify(cfg));
  try { props.setProperty('CFG_TK', JSON.stringify(docTaiKhoan_(ss, thon))); } catch (e) { Logger.log('Tài khoản cán bộ: ' + e.message); }
  Logger.log('Đã cập nhật cấu hình.');
}

function tachGmail_(s) { return String(s || '').split(/[,;\s]+/).map(x => x.trim().toLowerCase()).filter(x => x.indexOf('@') > 0); }

function taoSheetThon_(ma) {
  const props = PropertiesService.getScriptProperties();
  const cs = SpreadsheetApp.openById(props.getProperty('CFG_ID')).getSheetByName('THON');
  const v = cs.getDataRange().getDisplayValues();
  let row = 0;
  for (let i = 1; i < v.length; i++) if (v[i][0] === ma) row = i + 1;
  if (!row) throw new Error('Không có mã thôn ' + ma);
  const ten = v[row - 1][1];
  if (v[row - 1][5]) { Logger.log(ten + ' đã có Sheet.'); return; }
  const ss = SpreadsheetApp.create('Dan cu - Thon ' + ten);
  DriveApp.getFileById(ss.getId()).moveTo(layThuMuc_());
  const dau = ss.getSheets()[0];
  Object.keys(COT).forEach((k, i) => {
    const sh = i === 0 ? dau.setName(k) : ss.insertSheet(k);
    const td = TIEU_DE[k];
    if (k === 'NHAN_KHAU') sh.insertRowsAfter(sh.getMaxRows(), 4000); // sẵn 5.000 dòng
    sh.getRange(1, 1, sh.getMaxRows(), td.length).setNumberFormat('@'); // giữ dạng chữ, tránh Sheet tự đổi ngày
    sh.getRange(1, 1, 1, td.length).setValues([td]).setFontWeight('bold')
      .setBackground('#0b6e4f').setFontColor('#ffffff').setWrap(true);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, td.length).protect().setDescription('Khóa dòng tiêu đề').setWarningOnly(true);
  });
  cs.getRange(row, 6, 1, 2).setValues([[ss.getId(), ss.getUrl()]]);
  Logger.log('Đã tạo Sheet thôn ' + ten + ': ' + ss.getUrl());
}

function layThuMuc_() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty('FOLDER_ID');
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) {} }
  const f = DriveApp.createFolder(TEN_THU_MUC);
  props.setProperty('FOLDER_ID', f.getId());
  return f;
}

/** Số/mã ngẫu nhiên an toàn (SecureRandom qua getUuid + SHA-256), không dùng Math.random. */
function ngauNhien_(n, kt) {
  let s = '';
  const gioiHan = 256 - (256 % kt.length);
  while (s.length < n) {
    const b = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, Utilities.getUuid() + Utilities.getUuid() + Date.now());
    for (let i = 0; i < b.length && s.length < n; i++) { const v = b[i] & 255; if (v < gioiHan) s += kt.charAt(v % kt.length); }
  }
  return s;
}
function so6_() { return ngauNhien_(1, '123456789') + ngauNhien_(5, '0123456789'); }
function taoPin_() { return so6_(); }

/** Chạy 1 lần để bật sao lưu tự động 1 giờ sáng hằng ngày, giữ 30 ngày. */
function caiDatSaoLuu() {
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'saoLuuHangDem')
    .forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('saoLuuHangDem').timeBased().everyDays(1).atHour(1).inTimezone(TZ).create();
  Logger.log('Đã bật sao lưu hằng đêm.');
}

function saoLuuHangDem() {
  const cfg = cauHinh_();
  const goc = layThuMuc_();
  const it = goc.getFoldersByName('Backup');
  const bk = it.hasNext() ? it.next() : goc.createFolder('Backup');
  const ngay = Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd');
  Object.keys(cfg.thon).forEach(k => {
    const t = cfg.thon[k];
    if (t.sheetId) DriveApp.getFileById(t.sheetId).makeCopy('BK ' + ngay + ' - ' + t.ten, bk);
  });
  const han = Date.now() - 30 * 86400000;
  const files = bk.getFiles();
  while (files.hasNext()) { const f = files.next(); if (f.getDateCreated().getTime() < han) f.setTrashed(true); }
}

/* ===================== WEB APP ===================== */

function doGet(e) {
  if (e && e.parameter && e.parameter.ping) return traJSON_({ ok: true, app: dv_().tenApp });
  return HtmlService.createHtmlOutput('<meta name="viewport" content="width=device-width, initial-scale=1"><div style="font-family:Arial;padding:24px;font-size:16px">' +
    '<h2>Máy chủ ' + dv_().tenApp + ' đang chạy</h2><p>Đây là địa chỉ máy chủ (API). Hãy mở <b>trang web</b> của phần mềm và dán link này vào ô “Link máy chủ”.</p>' +
    '<p style="color:#666">Tác giả: ' + TAC_GIA + ' · Giấy phép GPL-3.0</p></div>').setTitle(dv_().tenApp);
}

/* API cho giao diện trên pages.dev: POST {fn, args} → {ok, data | err} */
const API_HAM = { xoaHangLoatHo: 1, xoaDuLieuThon: 1, xoaKhoanChung: 1, themKhoanChung: 1, dsTaiLieu: 1, xemTaiLieu: 1, luuTaiLieu: 1, xoaTaiLieu: 1, luuCaiDatHD: 1, aiDocTep: 1, hoiTroLy: 1, dsHoiDap: 1, layNoiDungLink: 1, hoiWeb: 1, taiTepTL: 1, thongTinDonVi: 1, caiDatLanDau: 1, luuDonVi: 1, luuRanhGioi: 1, layRanhGioi: 1, dsThonDangNhap: 1, dsTaiKhoan: 1, luuTaiKhoan: 1, xoaTaiKhoan: 1, luuTaiKhoanThon: 1, guiMaXacNhan: 1, xacNhanMa: 1, dangXuat: 1, kiemTraPhien: 1, doiThon: 1, capMaXemCCCD: 1, xemCCCD: 1, capNhatZalo: 1, luuLinkZalo: 1, luuThongBao: 1, xoaThongBao: 1, daXemThongBao: 1, thongKeXemTB: 1, taoLinkViTri: 1, guiViTri: 1, thongTinViTri: 1, cccdCuTri: 1, duLieuToanXa: 1, cccdToanXa: 1, layThuNop: 1, luuKhoanThu: 1, xoaKhoanThu: 1, lapBoThu: 1, ghiThu: 1, huyPhieuThu: 1, ghiNopTren: 1, huyNopTren: 1, luuNopNoiKhac: 1, luuChanNuoi: 1, xoaChanNuoi: 1, luuPhu: 1, xoaPhu: 1, luuDSQua: 1, xoaDotQua: 1, baoKhoKhan: 1, capNhatKhoKhan: 1, ttToanXa: 1, luuThongTinThon: 1, baoSuKien: 1, goSuKien: 1, caiDatLinkDK: 1, thongTinDK: 1, guiDangKy: 1, duyetDangKy: 1, boSungHangLoat: 1, kiemTraDK: 1, guiBoSungDK: 1, aiSoanVB: 1, luuGDVH: 1, layDuLieu: 1,
  luuHo: 1, luuNhanKhau: 1, xoaHo: 1, xoaNhanKhau: 1, ghiBienDong: 1, luuCauLD: 1, xoaCauLD: 1, timCCCD: 1,
  nhapHangLoat: 1, coAI: 1, aiGhepCot: 1, aiNhapNhanh: 1, guiGopY: 1, dsGopY: 1, traLoiGopY: 1 };

// Các chức năng làm thay đổi dữ liệu – cán bộ xã (chỉ xem) không được gọi
const HAM_GHI = { xoaHangLoatHo: 1, xoaDuLieuThon: 1, xoaKhoanChung: 1, themKhoanChung: 1, luuTaiKhoan: 1, xoaTaiKhoan: 1, luuTaiKhoanThon: 1, luuTaiLieu: 1, xoaTaiLieu: 1, luuCaiDatHD: 1, aiDocTep: 1, layNoiDungLink: 1, luuDonVi: 1, luuRanhGioi: 1, luuHo: 1, luuNhanKhau: 1, xoaHo: 1, xoaNhanKhau: 1, ghiBienDong: 1, luuCauLD: 1, xoaCauLD: 1,
  nhapHangLoat: 1, aiNhapNhanh: 1, aiGhepCot: 1, capNhatZalo: 1, luuLinkZalo: 1, capMaXemCCCD: 1, xemCCCD: 1, luuThongBao: 1, xoaThongBao: 1, taoLinkViTri: 1, luuChanNuoi: 1, xoaChanNuoi: 1, luuPhu: 1, xoaPhu: 1, luuDSQua: 1, xoaDotQua: 1, baoKhoKhan: 1, capNhatKhoKhan: 1, luuThongTinThon: 1, baoSuKien: 1, goSuKien: 1, caiDatLinkDK: 1, duyetDangKy: 1, boSungHangLoat: 1, luuGDVH: 1, luuKhoanThu: 1, xoaKhoanThu: 1, lapBoThu: 1, ghiThu: 1, huyPhieuThu: 1, ghiNopTren: 1, huyNopTren: 1, luuNopNoiKhac: 1 };

function doPost(e) {
  try {
    const req = JSON.parse(e.postData.contents || '{}');
    if (!API_HAM[req.fn]) throw new Error('Yêu cầu không hợp lệ.');
    const args = Array.isArray(req.args) ? req.args : [];
    if (HAM_GHI[req.fn] && phien_(args[0]).quyen !== 'sua') throw new Error('Tài khoản của bạn chỉ được xem' + ' và xuất dữ liệu, không được sửa.');
    const data = globalThis[req.fn].apply(null, args);
    return traJSON_({ ok: true, data: data });
  } catch (err) {
    return traJSON_({ ok: false, err: String(err && err.message || err) });
  }
}

function traJSON_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function cauHinh_() {
  const s = PropertiesService.getScriptProperties().getProperty('CFG');
  if (!s) throw new Error('CHUA_CAI_DAT: Hệ thống chưa được cài đặt.');
  return JSON.parse(s);
}

/** Danh sách thôn cho màn hình đăng nhập (không lộ Gmail, PIN). */
function dsThonDangNhap() {
  const cfg = cauHinh_();
  return Object.keys(cfg.thon).map(k => cfg.thon[k]).filter(t => t.sheetId).map(t => ({ ma: t.ma, ten: t.ten, dauMoi: t.dauMoi }));
}

function chuanEmail_(s) { return String(s || '').trim().toLowerCase(); }

/** Bước 1: kiểm tra thôn + Gmail + PIN, gửi mã 6 số vào Gmail. */
function guiMaXacNhan(ma, email, pin) {
  email = chuanEmail_(email); pin = String(pin || '').trim();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new Error('Gmail chưa đúng.');
  const cache = CacheService.getScriptCache();
  const kSai = 'SAI_' + email, sai = Number(cache.get(kSai) || 0);
  if (sai >= 5) throw new Error('Nhập sai quá 5 lần. Thử lại sau 15 phút.');
  const kGui = 'GUI_' + email, daGui = Number(cache.get(kGui) || 0);
  if (daGui >= 5) throw new Error('Đã gửi mã quá 5 lần trong 1 giờ. Thử lại sau.');
  const cfg = cauHinh_(), cheQT = !ma; // để trống thôn = đăng nhập Quản trị
  if (cheQT) { // tự chọn thôn đầu tiên mà Gmail này được quản lý
    const dsMa = Object.keys(cfg.thon).filter(function (m) { return cfg.thon[m].sheetId; }), k0 = tkCua_(email);
    if (cfg.gmailXa.indexOf(email) >= 0 || (cfg.gmailCB || []).indexOf(email) >= 0) ma = dsMa[0];
    else if (k0 && !k0.khoa) ma = k0.diaBan === 'ALL' ? dsMa[0] : dsMa.filter(function (m) { return k0.diaBan.indexOf(m) >= 0; })[0];
    if (!ma) { cache.put(kSai, String(sai + 1), 900); throw new Error('Gmail hoặc mã PIN quản trị không đúng. Nếu là Trưởng thôn, hãy chọn thẻ "Trưởng thôn".'); }
  }
  const t = cfg.thon[ma];
  if (!t || !t.sheetId) throw new Error('Thôn chưa được tạo dữ liệu.');
  const laXa = cfg.gmailXa.indexOf(email) >= 0, laTT = t.gmails.indexOf(email) >= 0, laCB = (cfg.gmailCB || []).indexOf(email) >= 0;
  const k = tkCua_(email), laTK = !!(k && !k.khoa && k.pin && k.pin === bamPin_(email, pin) && (k.diaBan === 'ALL' || k.diaBan.indexOf(ma) >= 0));
  const laQT = laXa && pin === cfg.pinXa;
  const vaiTro = laQT ? 'Cấp xã' : laTK ? vaiTroTK_(k) : (laCB && cfg.pinCB && pin === cfg.pinCB) ? 'Cán bộ xã' : (laTT && khopPinThon_(t, pin)) ? 'Trưởng thôn' : '';
  const dung = !!vaiTro && !(cheQT && vaiTro === 'Trưởng thôn');
  if (!dung) { cache.put(kSai, String(sai + 1), 900); throw new Error(cheQT ? 'Gmail hoặc mã PIN quản trị không đúng. Nếu là Trưởng thôn, hãy chọn thẻ "Trưởng thôn".' : 'Gmail hoặc mã PIN không đúng với thôn ' + t.ten + '.'); }
  const otp = so6_();
  cache.put('OTP_' + email, JSON.stringify({ otp: otp, ma: ma, vaiTro: vaiTro, tk: !laQT && laTK, lan: 0 }), 600);
  cache.put(kGui, String(daGui + 1), 3600);
  MailApp.sendEmail({
    to: email,
    subject: 'Mã đăng nhập ' + dv_().tenApp + ' – thôn ' + t.ten + ': ' + otp,
    htmlBody: '<div style="font-family:Arial,sans-serif;font-size:15px">Mã xác nhận đăng nhập <b>' + dv_().tenApp + '</b> – thôn ' + t.ten +
      ':<div style="font-size:32px;font-weight:bold;letter-spacing:6px;color:#0b6e4f;margin:14px 0">' + otp + '</div>' +
      'Mã có hiệu lực 10 phút. Nếu không phải anh/chị đăng nhập, hãy báo ngay cho quản trị.' + lienHe_() + '<br><br>' +
      '<small>' + dv_().tenApp + ' – ' + tenDV_() + '</small></div>',
    name: dv_().tenApp
  });
  return { daGui: true, email: email.replace(/^(.{2}).*(@.*)$/, '$1•••$2') };
}

/** Bước 2: nhập mã 6 số → cấp phiên đăng nhập (nhớ máy 30 ngày). */
function xacNhanMa(email, otp, nhoMay) {
  email = chuanEmail_(email);
  const cache = CacheService.getScriptCache();
  const s = cache.get('OTP_' + email);
  if (!s) throw new Error('Mã đã hết hạn. Bấm "Gửi lại mã".');
  const o = JSON.parse(s);
  if (String(otp || '').trim() !== o.otp) {
    o.lan++;
    if (o.lan >= 5) cache.remove('OTP_' + email); else cache.put('OTP_' + email, JSON.stringify(o), 600);
    throw new Error(o.lan >= 5 ? 'Sai mã quá 5 lần, hãy gửi lại mã mới.' : 'Mã xác nhận không đúng.');
  }
  cache.remove('OTP_' + email); cache.remove('SAI_' + email);
  const t = cauHinh_().thon[o.ma];
  const ngay = nhoMay ? 30 : 1;
  const token = Utilities.getUuid() + Utilities.getUuid().slice(0, 8);
  const p = { ma: o.ma, email: email, vaiTro: o.vaiTro, tk: !!o.tk, het: Date.now() + ngay * 86400000 };
  const props = PropertiesService.getScriptProperties();
  donPhienHetHan_(props);
  props.setProperty('TK_' + token, JSON.stringify(p));
  ghiNhatKy_(t.sheetId, email, 'Đăng nhập', o.vaiTro);
  const pq = o.tk ? tkCua_(email) : null;
  return { token: token, email: email, vaiTro: o.vaiTro, quyen: pq ? pq.quyen : (o.vaiTro === 'Cán bộ xã' ? 'xuat' : 'sua'), diaBan: diaBanCua_(Object.assign({}, p, { quyen: '' })), thon: { ma: o.ma, ten: t.ten, dauMoi: t.dauMoi } };
}

function donPhienHetHan_(props) {
  const all = props.getProperties(), nay = Date.now();
  Object.keys(all).forEach(k => { if (k.indexOf('TK_') === 0) { try { if (JSON.parse(all[k]).het < nay) props.deleteProperty(k); } catch (e) { props.deleteProperty(k); } } });
}

function dangXuat(token) {
  PropertiesService.getScriptProperties().deleteProperty('TK_' + token);
  CacheService.getScriptCache().remove('TK_' + token);
  return true;
}

/** Quản trị cấp xã: chuyển sang thôn khác, không cần đăng nhập lại. */
function doiThon(token, ma) {
  const p = phien_(token), cfg = cauHinh_();
  if (p.vaiTro !== 'Cấp xã' && p.vaiTro !== 'Cán bộ xã' && !(p.tk && diaBanCua_(p).indexOf(ma) >= 0)) throw new Error('Tài khoản này không được chuyển sang thôn đó.');
  const t = cfg.thon[ma];
  if (!t || !t.sheetId) throw new Error('Thôn chưa được tạo dữ liệu.');
  const props = PropertiesService.getScriptProperties();
  const s = JSON.parse(props.getProperty('TK_' + token));
  s.ma = ma;
  props.setProperty('TK_' + token, JSON.stringify(s));
  CacheService.getScriptCache().remove('TK_' + token);
  ghiNhatKy_(t.sheetId, p.email, 'Quản trị xã vào thôn', t.ten);
  return { ma: ma, ten: t.ten, dauMoi: t.dauMoi };
}

function kiemTraPhien(token) { const p = phien_(token); return { email: p.email, vaiTro: p.vaiTro, quyen: p.quyen, diaBan: diaBanCua_(p), thon: { ma: p.ma, ten: p.ten } }; }

/* ===================== TÀI KHOẢN CÁN BỘ (quản trị tạo trong app) ===================== */
const TK_TIEU_DE = ['Gmail', 'Họ và tên', 'Chức vụ', 'Quyền (Chỉ xem / Xem và xuất / Xem, xuất và sửa)',
  'Địa bàn (Cả xã, hoặc mã thôn cách nhau dấu phẩy)', 'Mã PIN (tự mã hóa, không xem lại được)', 'Trạng thái (Hoạt động / Khóa)', 'Cập nhật'];
const TEN_QUYEN = { xem: 'Chỉ xem', xuat: 'Xem và xuất', sua: 'Xem, xuất và sửa' };
function shTaiKhoan_(ss) {
  let sh = ss.getSheetByName('TAI_KHOAN');
  if (sh) return sh;
  sh = ss.insertSheet('TAI_KHOAN');
  sh.getRange('A:H').setNumberFormat('@');
  sh.getRange(1, 1, 1, TK_TIEU_DE.length).setValues([TK_TIEU_DE]).setFontWeight('bold').setBackground('#0b6e4f').setFontColor('#fff').setWrap(true);
  sh.setFrozenRows(1); sh.setColumnWidth(1, 240); sh.setColumnWidths(4, 3, 210);
  return sh;
}
function bamPin_(khoa, pin) {
  const props = PropertiesService.getScriptProperties();
  let m = props.getProperty('PIN_MUOI');
  if (!m) { m = Utilities.getUuid(); props.setProperty('PIN_MUOI', m); }
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, m + '|' + String(khoa).trim().toLowerCase() + '|' + String(pin || '').trim())
    .slice(0, 16).map(b => ('0' + (b & 255).toString(16)).slice(-2)).join('');
}
function laBam_(s) { return /^[0-9a-f]{32}$/.test(String(s || '')); }
/** PIN thôn: quản trị đổi trong app thì lưu dạng mã hóa (h:...), PIN cũ gõ tay trong Sheet vẫn dùng được. */
function khopPinThon_(t, pin) {
  const tp = String(t.pin || '');
  if (!tp || !String(pin || '').trim()) return false;
  return tp.indexOf('h:') === 0 ? tp === 'h:' + bamPin_('thon:' + t.ma, pin) : tp === String(pin).trim();
}
function quyenTK_(s) { const q = String(s || '').toLowerCase(); return /sửa|sua/.test(q) ? 'sua' : /xuất|xuat/.test(q) ? 'xuat' : 'xem'; }
function laKhoa_(s) { return /khóa|khoá|khoa/i.test(String(s || '')); }
function diaBanTK_(s, thon) {
  const v = String(s || '').trim();
  if (/^(cả xã|ca xa|toàn xã|toan xa|all)$/i.test(v)) return 'ALL';
  const ra = [];
  v.split(/[,;]+/).map(x => x.trim().toLowerCase()).filter(Boolean).forEach(x => {
    const k = Object.keys(thon).find(m => m.toLowerCase() === x || String(thon[m].ten || '').trim().toLowerCase() === x);
    if (k && ra.indexOf(k) < 0) ra.push(k);
  });
  return ra;
}
function docTaiKhoan_(ss, thon) {
  const sh = shTaiKhoan_(ss), v = sh.getDataRange().getDisplayValues(), out = {};
  for (let i = 1; i < v.length; i++) {
    const e = chuanEmail_(v[i][0]);
    if (!e) continue;
    let pin = String(v[i][5] || '').trim();
    if (pin && !laBam_(pin)) { pin = bamPin_(e, pin); sh.getRange(i + 1, 6).setValue(pin); } // PIN gõ tay trong Sheet → mã hóa ngay
    out[e] = { ten: v[i][1], quyen: quyenTK_(v[i][3]), diaBan: diaBanTK_(v[i][4], thon), pin: pin, khoa: laKhoa_(v[i][6]) };
  }
  return out;
}
function tkCua_(email) {
  if (!tkCua_.ds) { const s = PropertiesService.getScriptProperties().getProperty('CFG_TK'); tkCua_.ds = s ? JSON.parse(s) : {}; }
  return tkCua_.ds[chuanEmail_(email)] || null;
}
function vaiTroTK_(k) { return k.diaBan === 'ALL' ? 'Cán bộ xã' : 'Cán bộ thôn'; }
/** Các thôn mà phiên được vào. */
function diaBanCua_(p) {
  const cfg = cauHinh_(), tat = Object.keys(cfg.thon).filter(m => cfg.thon[m].sheetId);
  if (p.tk) { const k = tkCua_(p.email); return !k ? [] : k.diaBan === 'ALL' ? tat : k.diaBan.filter(m => tat.indexOf(m) >= 0); }
  return p.vaiTro === 'Cấp xã' || p.vaiTro === 'Cán bộ xã' ? tat : [p.ma];
}
function laQTX_(p) {
  if (p.tk || p.vaiTro !== 'Cấp xã' || cauHinh_().gmailXa.indexOf(p.email) < 0) throw new Error('Chỉ quản trị cấp xã được quản lý tài khoản.');
}
function capNhatTK_() { tkCua_.ds = null; capNhatCauHinh(); tkCua_.ds = null; }

/** Quản trị: danh sách tài khoản cán bộ, Gmail trưởng thôn (không trả mã PIN). */
function dsTaiKhoan(token) {
  const p = phien_(token); laQTX_(p);
  const cfg = cauHinh_(), v = shTaiKhoan_(cfgSS_()).getDataRange().getDisplayValues(), tk = [];
  for (let i = 1; i < v.length; i++) {
    const e = chuanEmail_(v[i][0]);
    if (!e) continue;
    tk.push({ email: e, ten: v[i][1], chucVu: v[i][2], quyen: quyenTK_(v[i][3]), diaBan: diaBanTK_(v[i][4], cfg.thon),
      coPin: !!String(v[i][5] || '').trim(), khoa: laKhoa_(v[i][6]), capNhat: v[i][7] });
  }
  const thon = Object.keys(cfg.thon).map(m => cfg.thon[m]).map(t => ({ ma: t.ma, ten: t.ten, dauMoi: t.dauMoi, gmails: t.gmails, coPin: !!t.pin, coDL: !!t.sheetId }));
  return { tk: tk, thon: thon, quanTri: cfg.gmailXa, canBoCu: (cfg.gmailCB || []).length };
}

/** Quản trị: thêm hoặc sửa tài khoản cán bộ. emailCu = Gmail đang sửa (để trống khi thêm mới). */
function luuTaiKhoan(token, o, emailCu) {
  const p = phien_(token); laQTX_(p); o = o || {};
  const cfg = cauHinh_(), email = chuanEmail_(o.email); emailCu = chuanEmail_(emailCu);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new Error('Gmail chưa đúng.');
  if (cfg.gmailXa.indexOf(email) >= 0) throw new Error('Gmail này đang là quản trị cấp xã.');
  const ten = sach_(o.ten);
  if (!ten) throw new Error('Nhập họ và tên cán bộ.');
  const quyen = TEN_QUYEN[o.quyen] ? o.quyen : 'xem';
  let diaBan = o.diaBan === 'ALL' ? 'ALL' : (Array.isArray(o.diaBan) ? o.diaBan : []).filter(m => cfg.thon[m]);
  if (diaBan !== 'ALL' && !diaBan.length) throw new Error('Chọn địa bàn: cả xã hoặc ít nhất một thôn.');
  const pin = String(o.pin || '').trim();
  if (pin && !/^\d{4,12}$/.test(pin)) throw new Error('Mã PIN gồm 4 đến 12 chữ số.');
  return voiKhoa_(() => {
    const sh = shTaiKhoan_(cfgSS_()), v = sh.getDataRange().getDisplayValues();
    let r = 0, rTrung = 0;
    for (let i = 1; i < v.length; i++) { const e = chuanEmail_(v[i][0]); if (emailCu && e === emailCu) r = i + 1; if (e === email) rTrung = i + 1; }
    if (emailCu && !r) throw new Error('Không tìm thấy tài khoản cần sửa.');
    if (rTrung && rTrung !== r) throw new Error('Gmail này đã có tài khoản.');
    const pinCu = r ? String(v[r - 1][5] || '').trim() : '';
    if (!pin && (!r || email !== emailCu || !pinCu)) throw new Error('Nhập mã PIN cho tài khoản.');
    const dong = [email, ten, sach_(o.chucVu), TEN_QUYEN[quyen],
      diaBan === 'ALL' ? 'Cả xã' : diaBan.join(', '), pin ? bamPin_(email, pin) : pinCu,
      o.khoa ? 'Khóa' : 'Hoạt động', Utilities.formatDate(new Date(), TZ, 'HH:mm dd/MM/yyyy') + ' · ' + p.email];
    if (r) sh.getRange(r, 1, 1, dong.length).setValues([dong]); else sh.appendRow(dong);
    capNhatTK_();
    ghiNhatKy_(p.sheetId, p.email, 'Quản lý tài khoản', (r ? 'Sửa ' : 'Thêm ') + email + (pin ? ' (đặt PIN mới)' : ''));
    return dsTaiKhoan(token);
  });
}

/** Quản trị: xóa tài khoản cán bộ (đăng xuất ngay ở lần gọi tiếp theo). */
function xoaTaiKhoan(token, email) {
  const p = phien_(token); laQTX_(p); email = chuanEmail_(email);
  return voiKhoa_(() => {
    const sh = shTaiKhoan_(cfgSS_()), v = sh.getDataRange().getDisplayValues();
    for (let i = v.length - 1; i >= 1; i--) if (chuanEmail_(v[i][0]) === email) sh.deleteRow(i + 1);
    capNhatTK_();
    ghiNhatKy_(p.sheetId, p.email, 'Quản lý tài khoản', 'Xóa ' + email);
    return dsTaiKhoan(token);
  });
}

/** Quản trị: sửa Gmail trưởng thôn và đặt mã PIN mới cho thôn (để trống PIN = giữ nguyên). */
function luuTaiKhoanThon(token, ma, gmails, pin) {
  const p = phien_(token); laQTX_(p);
  const ds = tachGmail_(gmails);
  if (String(gmails || '').trim() && !ds.length) throw new Error('Gmail chưa đúng.');
  pin = String(pin || '').trim();
  if (pin && !/^\d{4,12}$/.test(pin)) throw new Error('Mã PIN gồm 4 đến 12 chữ số.');
  return voiKhoa_(() => {
    const sh = cfgSS_().getSheetByName('THON'), v = sh.getDataRange().getDisplayValues();
    let r = 0;
    for (let i = 1; i < v.length; i++) if (v[i][0] === ma) r = i + 1;
    if (!r) throw new Error('Không có thôn này.');
    sh.getRange(r, 4).setValue(ds.join(', '));
    if (pin) sh.getRange(r, 5).setNumberFormat('@').setValue('h:' + bamPin_('thon:' + ma, pin));
    capNhatTK_();
    ghiNhatKy_(p.sheetId, p.email, 'Quản lý tài khoản', 'Trưởng thôn ' + v[r - 1][1] + (pin ? ' (đặt PIN mới)' : ''));
    return dsTaiKhoan(token);
  });
}

function phien_(token) {
  if (!token) throw new Error('HET_PHIEN');
  const cache = CacheService.getScriptCache();
  let s = cache.get('TK_' + token);
  if (!s) { s = PropertiesService.getScriptProperties().getProperty('TK_' + token); if (s) cache.put('TK_' + token, s, 1800); }
  if (!s) throw new Error('HET_PHIEN');
  const p = JSON.parse(s);
  if (p.het < Date.now()) { dangXuat(token); throw new Error('HET_PHIEN'); }
  const cfg = cauHinh_(), t = cfg.thon[p.ma];
  // Gmail đã bị gỡ khỏi file cấu hình → mất quyền ngay
  if (p.tk) { // tài khoản cán bộ do quản trị tạo trong app: đọc quyền, địa bàn mới nhất
    const k = tkCua_(p.email);
    if (!k || k.khoa || !t || !t.sheetId || (k.diaBan !== 'ALL' && k.diaBan.indexOf(p.ma) < 0)) { dangXuat(token); throw new Error('HET_PHIEN'); }
    p.vaiTro = vaiTroTK_(k); p.quyen = k.quyen; p.sheetId = t.sheetId; p.ten = t.ten;
    return p;
  }
  const conQuyen = p.vaiTro === 'Cấp xã' ? cfg.gmailXa.indexOf(p.email) >= 0 : p.vaiTro === 'Cán bộ xã' ? (cfg.gmailCB || []).indexOf(p.email) >= 0 : t && t.gmails.indexOf(p.email) >= 0;
  if (!t || !conQuyen) { dangXuat(token); throw new Error('HET_PHIEN'); }
  p.quyen = p.vaiTro === 'Cán bộ xã' ? 'xuat' : 'sua';
  p.sheetId = t.sheetId; p.ten = t.ten;
  return p;
}

function docBang_(ss, ten) {
  const v = ss.getSheetByName(ten).getDataRange().getDisplayValues();
  const cot = COT[ten];
  const out = [];
  for (let i = 1; i < v.length; i++) {
    if (!v[i][0]) continue;
    const o = {};
    cot.forEach((c, j) => o[c] = v[i][j] || '');
    out.push(o);
  }
  return out;
}

function layDuLieu(token) {
  const p = phien_(token);
  const ss = SpreadsheetApp.openById(p.sheetId);
  return {
    ho: docBang_(ss, 'HO_GIA_DINH'),
    nk: docBang_(ss, 'NHAN_KHAU').map(n => { n.CCCD = cheCCCD_(n.CCCD); return n; }), // KHÔNG gửi số CCCD đầy đủ
    bienDong: docBang_(ss, 'BIEN_DONG').slice(-300).reverse(),
    cauLD: docBang_(ss, 'CAU_LAO_DONG').reverse(),
    chanNuoi: ss.getSheetByName('CHAN_NUOI') ? docBang_(ss, 'CHAN_NUOI') : [],
    gdvh: ss.getSheetByName('GDVH') ? docBang_(ss, 'GDVH') : [],
    quaTang: docThu_(ss, 'QUA_TANG'), dat5: docThu_(ss, 'DAT_5'), nopDat: docThu_(ss, 'NOP_DAT'), hoTro: docThu_(ss, 'HO_TRO'),
    khoKhan: dsKhoKhan_(p),
    thongTinThon: ttThon_(p.ma),
    suKien: dsSuKien_(p),
    choDuyet: dsChoDuyet_(p),
    nguyenVong: dsNguyenVong_(p),
    linkZalo: PropertiesService.getScriptProperties().getProperty('ZALO_' + p.ma) || '',
    thongBao: thongBaoCuaToi_(p),
    danhMuc: DANH_MUC,
    homNay: Utilities.formatDate(new Date(), TZ, 'dd/MM/yyyy')
  };
}

/** Cấp một dải mã liên tiếp (dùng khi nhập hàng loạt). */
function maMoiNhieu_(ma, loai, n) {
  const props = PropertiesService.getScriptProperties();
  const key = 'DEM_' + ma + '_' + loai;
  const dau = Number(props.getProperty(key) || 0);
  props.setProperty(key, String(dau + n));
  const dai = loai === 'H' ? 4 : 5;
  const out = [];
  for (let i = 1; i <= n; i++) out.push(ma + '-' + loai + ('0000000' + (dau + i)).slice(-dai));
  return out;
}

function maMoi_(ma, loai) {
  const props = PropertiesService.getScriptProperties();
  const key = 'DEM_' + ma + '_' + loai;
  const n = Number(props.getProperty(key) || 0) + 1;
  props.setProperty(key, String(n));
  const dai = loai === 'H' ? 4 : 5;
  return ma + '-' + loai + ('0000000' + n).slice(-dai);
}

/** Che 6 số giữa: 049xxxxxx123 → 049••••••123 */
function cheCCCD_(s) {
  s = String(s || '').replace(/\D/g, '');
  if (!s) return '';
  if (s.length <= 6) return '••••••';
  const a = Math.floor((s.length - 6) / 2);
  return s.slice(0, a) + '••••••' + s.slice(a + 6);
}

/** Quản trị cấp xã cấp mã ngẫu nhiên để xem số CCCD đầy đủ (theo thôn, có hạn, giới hạn lượt). */
function capMaXemCCCD(token, ma, phut, luot) {
  const p = phien_(token), cfg = cauHinh_();
  if (p.vaiTro !== 'Cấp xã' || cfg.gmailXa.indexOf(p.email) < 0) throw new Error('Chỉ quản trị cấp xã được cấp mã.');
  const t = ma === 'XA' ? { sheetId: p.sheetId, ten: 'Toàn xã' } : cfg.thon[ma];
  if (!t || !t.sheetId) throw new Error('Thôn chưa có dữ liệu.');
  phut = Math.min(Math.max(Number(phut) || 30, 5), 360);
  luot = Math.min(Math.max(Number(luot) || 10, 1), 200);
  const kt = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const code = ngauNhien_(8, kt);
  const het = Date.now() + phut * 60000;
  CacheService.getScriptCache().put('MCC_' + code, JSON.stringify({ ma: ma, luot: luot, het: het, nguoiCap: p.email }), phut * 60);
  ghiNhatKy_(t.sheetId, p.email, 'Cấp mã xem CCCD', phut + ' phút, ' + luot + ' lượt');
  return { code: code, phut: phut, luot: luot, thon: t.ten, het: Utilities.formatDate(new Date(het), TZ, 'HH:mm dd/MM/yyyy') };
}

/** Cấp xã, cán bộ xã: dữ liệu hộ + nhân khẩu cả xã để tổng hợp, tìm kiếm, xuất danh sách (CCCD luôn che). */
function duLieuToanXa(token) {
  const p = phien_(token);
  if (p.vaiTro !== 'Cấp xã' && p.vaiTro !== 'Cán bộ xã') throw new Error('Chỉ tài khoản cấp xã được xem tổng hợp toàn xã.');
  const cfg = cauHinh_(), thon = [], ho = [], nk = [], loi = [];
  const BO_HO = { NgayTao: 1, NgayCapNhat: 1, ToaDo: 1, GhiChu: 1 }, BO_NK = { NgayCapNhat: 1, Zalo: 1, LD_NgayDieuTra: 1, LD_ViThe: 1, LD_NoiLam: 1, LD_BHXH: 1, LD_NhuCau: 1, LD_CongViec: 1 };
  const gon = (o, bo) => { const r = {}; Object.keys(o).forEach(k => { if (o[k] !== '' && !bo[k]) r[k] = o[k]; }); return r; };
  Object.keys(cfg.thon).map(k => [k, cfg.thon[k].ten, cfg.thon[k].dauMoi || '']).forEach(t => {
    const c = cfg.thon[t[0]];
    if (!c || !c.sheetId) return;
    try {
      const ss = SpreadsheetApp.openById(c.sheetId);
      const h = docBang_(ss, 'HO_GIA_DINH'), n = docBang_(ss, 'NHAN_KHAU');
      h.forEach(x => { const r = gon(x, BO_HO); r.MaThon = t[0]; ho.push(r); });
      n.forEach(x => { x.CCCD = cheCCCD_(x.CCCD); const r = gon(x, BO_NK); r.MaThon = t[0]; r.Thon = t[1]; nk.push(r); });
      thon.push({ ma: t[0], ten: t[1], dauMoi: t[2] });
    } catch (e) { loi.push(t[1] + ': ' + e.message); }
  });
  ghiNhatKy_(p.sheetId, p.email, 'Xem tổng hợp toàn xã', thon.length + ' thôn, ' + nk.length + ' nhân khẩu');
  return { thon: thon, ho: ho, nk: nk, loi: loi, luc: Utilities.formatDate(new Date(), TZ, 'HH:mm dd/MM/yyyy') };
}

/** Xuất danh sách toàn xã kèm số CCCD đầy đủ: chỉ quản trị cấp xã, dùng 1 lượt mã cấp cho "Toàn xã". */
function cccdToanXa(token, code, dsMaNK) {
  const p = phien_(token), cfg = cauHinh_();
  if (p.vaiTro !== 'Cấp xã' || cfg.gmailXa.indexOf(p.email) < 0) throw new Error('Chỉ quản trị cấp xã được in số CCCD đầy đủ toàn xã.');
  code = String(code || '').trim().toUpperCase();
  if (!Array.isArray(dsMaNK) || !dsMaNK.length) throw new Error('Danh sách trống.');
  if (dsMaNK.length > 60000) throw new Error('Danh sách quá lớn.');
  const cache = CacheService.getScriptCache(), kSai = 'SAIMCC_' + p.email, sai = Number(cache.get(kSai) || 0);
  if (sai >= 5) throw new Error('Nhập sai mã quá 5 lần. Thử lại sau 15 phút.');
  return voiKhoa_(() => {
    const s = code ? cache.get('MCC_' + code) : null;
    if (!s) { cache.put(kSai, String(sai + 1), 900); throw new Error('Mã không đúng hoặc đã hết hạn.'); }
    const o = JSON.parse(s);
    if (o.ma !== 'XA') throw new Error('Mã này cấp cho 1 thôn. Hãy cấp mã chọn "Toàn xã".');
    if (o.luot <= 0 || o.het < Date.now()) throw new Error('Mã đã hết lượt hoặc hết hạn.');
    const nhom = {}, kq = {};
    dsMaNK.forEach(m => { m = String(m); const k = m.split('-')[0]; (nhom[k] = nhom[k] || {})[m] = 1; });
    Object.keys(nhom).forEach(ma => {
      const t = cfg.thon[ma];
      if (!t || !t.sheetId) return;
      const ss = SpreadsheetApp.openById(t.sheetId), sh = ss.getSheetByName('NHAN_KHAU'), n = sh.getLastRow() - 1;
      if (n <= 0) return;
      const mk = sh.getRange(2, 1, n, 1).getDisplayValues(), cc = sh.getRange(2, COT.NHAN_KHAU.indexOf('CCCD') + 1, n, 1).getDisplayValues();
      let dem = 0;
      for (let i = 0; i < n; i++) if (nhom[ma][mk[i][0]]) { kq[mk[i][0]] = cc[i][0]; dem++; }
      ghiNhatKy_(ss, p.email, 'Xuất danh sách toàn xã kèm số định danh', dem + ' người – mã ' + code);
    });
    o.luot--;
    cache.put('MCC_' + code, JSON.stringify(o), Math.max(1, Math.floor((o.het - Date.now()) / 1000)));
    cache.remove(kSai);
    return { cccd: kq, conLai: o.luot };
  });
}

/** Danh sách cử tri: trả số định danh đầy đủ cho các nhân khẩu được chọn, dùng 1 lượt mã do quản trị cấp. */
function cccdCuTri(token, code, dsMaNK) {
  const p = phien_(token);
  code = String(code || '').trim().toUpperCase();
  if (!Array.isArray(dsMaNK) || !dsMaNK.length) throw new Error('Danh sách trống.');
  if (dsMaNK.length > 20000) throw new Error('Danh sách quá lớn.');
  const cache = CacheService.getScriptCache(), kSai = 'SAIMCC_' + p.email, sai = Number(cache.get(kSai) || 0);
  if (sai >= 5) throw new Error('Nhập sai mã quá 5 lần. Thử lại sau 15 phút.');
  return voiKhoa_(() => {
    const s = code ? cache.get('MCC_' + code) : null;
    if (!s) { cache.put(kSai, String(sai + 1), 900); throw new Error('Mã không đúng hoặc đã hết hạn.'); }
    const o = JSON.parse(s);
    if (o.ma !== p.ma) throw new Error('Mã này được cấp cho thôn khác.');
    if (o.luot <= 0 || o.het < Date.now()) throw new Error('Mã đã hết lượt hoặc hết hạn.');
    const ss = SpreadsheetApp.openById(p.sheetId), sh = ss.getSheetByName('NHAN_KHAU');
    const n = sh.getLastRow() - 1, kq = {};
    if (n > 0) {
      const ma = sh.getRange(2, 1, n, 1).getDisplayValues(), cc = sh.getRange(2, COT.NHAN_KHAU.indexOf('CCCD') + 1, n, 1).getDisplayValues();
      const can = {}; dsMaNK.forEach(m => can[String(m)] = 1);
      for (let i = 0; i < n; i++) if (can[ma[i][0]]) kq[ma[i][0]] = cc[i][0];
    }
    o.luot--;
    cache.put('MCC_' + code, JSON.stringify(o), Math.max(1, Math.floor((o.het - Date.now()) / 1000)));
    cache.remove(kSai);
    ghiNhatKy_(ss, p.email, 'Xuất danh sách cử tri kèm số định danh', Object.keys(kq).length + ' người – mã ' + code);
    return { cccd: kq, conLai: o.luot };
  });
}

/** Xem số CCCD đầy đủ của 1 người, phải có mã do quản trị cấp. */
function xemCCCD(token, maNK, code) {
  const p = phien_(token);
  code = String(code || '').trim().toUpperCase();
  const cache = CacheService.getScriptCache(), kSai = 'SAIMCC_' + p.email, sai = Number(cache.get(kSai) || 0);
  if (sai >= 5) throw new Error('Nhập sai mã quá 5 lần. Thử lại sau 15 phút.');
  return voiKhoa_(() => {
    const s = code ? cache.get('MCC_' + code) : null;
    if (!s) { cache.put(kSai, String(sai + 1), 900); throw new Error('Mã không đúng hoặc đã hết hạn.'); }
    const o = JSON.parse(s);
    if (o.ma !== p.ma) throw new Error('Mã này được cấp cho thôn khác.');
    if (o.luot <= 0 || o.het < Date.now()) throw new Error('Mã đã hết lượt hoặc hết hạn.');
    const sh = SpreadsheetApp.openById(p.sheetId).getSheetByName('NHAN_KHAU');
    const r = timDong_(sh, maNK);
    if (!r) throw new Error('Không tìm thấy nhân khẩu.');
    const cccd = sh.getRange(r, COT.NHAN_KHAU.indexOf('CCCD') + 1).getDisplayValue();
    const ten = sh.getRange(r, 3).getDisplayValue();
    o.luot--;
    cache.put('MCC_' + code, JSON.stringify(o), Math.max(1, Math.floor((o.het - Date.now()) / 1000)));
    cache.remove(kSai);
    ghiNhatKy_(p.sheetId, p.email, 'Xem CCCD đầy đủ', ten + ' (' + maNK + ') – mã ' + code);
    return { cccd: cccd, ten: ten, conLai: o.luot };
  });
}

/** Tìm nhân khẩu theo số CCCD đầy đủ (so khớp ở máy chủ, chỉ trả mã). */
function timCCCD(token, so) {
  const p = phien_(token);
  so = String(so || '').replace(/\D/g, '');
  if (!/^(\d{9}|\d{12})$/.test(so)) throw new Error('Số CCCD phải đủ 12 số (CMND cũ 9 số).');
  const sh = SpreadsheetApp.openById(p.sheetId).getSheetByName('NHAN_KHAU');
  const iC = COT.NHAN_KHAU.indexOf('CCCD') + 1;
  const kq = sh.getRange(1, iC, sh.getMaxRows(), 1).createTextFinder(so).matchEntireCell(true).findAll()
    .map(x => x.getRow()).filter(r => r > 1).map(r => sh.getRange(r, 1).getDisplayValue());
  ghiNhatKy_(p.sheetId, p.email, 'Tra cứu CCCD', cheCCCD_(so) + ' → ' + kq.length + ' kết quả');
  return kq;
}

function bay_() { return Utilities.formatDate(new Date(), TZ, 'dd/MM/yyyy HH:mm'); }

/** Bổ sung tiêu đề cột mới cho các Sheet tạo từ bản trước. */
function damBaoTieuDe_(sh, ten) {
  const n = COT[ten].length;
  if (sh.getRange(1, n).getDisplayValue() === TIEU_DE[ten][n - 1]) return;
  if (sh.getMaxColumns() < n) sh.insertColumnsAfter(sh.getMaxColumns(), n - sh.getMaxColumns());
  sh.getRange(1, 1, 1, n).setValues([TIEU_DE[ten]]).setFontWeight('bold').setBackground('#0b6e4f').setFontColor('#ffffff');
  sh.getRange(1, 1, sh.getMaxRows(), n).setNumberFormat('@');
}

function ghiDong_(sh, ten, obj, row) {
  damBaoTieuDe_(sh, ten);
  const vals = [COT[ten].map(c => obj[c] == null ? '' : String(obj[c]))];
  const r = row || sh.getLastRow() + 1;
  damBaoDong_(sh, r, vals[0].length);
  sh.getRange(r, 1, 1, vals[0].length).setValues(vals);
}

/** Tự thêm dòng khi trang tính sắp hết (Google tạo sẵn chỉ 1.000 dòng). */
function damBaoDong_(sh, r, soCot) {
  const max = sh.getMaxRows();
  if (r <= max) return;
  const them = Math.max(1000, r - max);
  sh.insertRowsAfter(max, them);
  sh.getRange(max + 1, 1, them, soCot).setNumberFormat('@');
}

function timDong_(sh, ma) {
  if (!ma || sh.getLastRow() < 2) return 0;
  const o = sh.getRange('A:A').createTextFinder(String(ma)).matchEntireCell(true).findNext();
  return o ? o.getRow() : 0;
}

// làm sạch, chặn công thức chèn vào Sheet
function sach_(s) { return String(s == null ? '' : s).trim().replace(/^[=+\-@]/, "'$&"); }

function voiKhoa_(fn) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try { return fn(); } finally { lock.releaseLock(); }
}

function luuHo(token, d, taoChuHo) {
  const p = phien_(token);
  if (!sach_(d.ChuHo)) throw new Error('Chưa nhập tên chủ hộ.');
  return voiKhoa_(() => {
    const ss = SpreadsheetApp.openById(p.sheetId);
    const sh = ss.getSheetByName('HO_GIA_DINH');
    const o = {};
    let row = d.MaHo ? timDong_(sh, String(d.MaHo)) : 0;
    const cu = row ? sh.getRange(row, 1, 1, COT.HO_GIA_DINH.length).getDisplayValues()[0] : [];
    COT.HO_GIA_DINH.forEach((c, i) => o[c] = d[c] === undefined ? (cu[i] || '') : sach_(d[c]));
    if (o.MaHo) {
      if (!row) throw new Error('Không tìm thấy hộ ' + o.MaHo);
      o.NgayTao = sh.getRange(row, 8).getDisplayValue();
    } else { o.MaHo = maMoi_(p.ma, 'H'); o.NgayTao = bay_(); }
    o.NgayCapNhat = bay_();
    ghiDong_(sh, 'HO_GIA_DINH', o, row);
    let nk = null;
    if (taoChuHo && !row) { // thêm hộ mới: tạo luôn chủ hộ trong cùng 1 lần gọi
      nk = {}; COT.NHAN_KHAU.forEach(k => nk[k] = '');
      Object.assign(nk, { MaNK: maMoi_(p.ma, 'NK'), MaHo: o.MaHo, HoTen: o.ChuHo, QuanHe: 'Chủ hộ', DienThoai: o.DienThoai,
        TinhTrang: 'Thường trú', DanToc: 'Kinh', TonGiao: 'Không', NgayCapNhat: bay_() });
      ghiDong_(ss.getSheetByName('NHAN_KHAU'), 'NHAN_KHAU', nk, 0);
    }
    ghiNhatKy_(ss, p.email, row ? 'Sửa hộ' : 'Thêm hộ', o.MaHo + ' – ' + o.ChuHo);
    return { ho: o, nk: nk };
  });
}

function luuNhanKhau(token, d) {
  const p = phien_(token);
  if (!sach_(d.HoTen)) throw new Error('Chưa nhập họ tên.');
  if (!sach_(d.MaHo)) throw new Error('Thiếu mã hộ.');
  return voiKhoa_(() => {
    const ss = SpreadsheetApp.openById(p.sheetId);
    const sh = ss.getSheetByName('NHAN_KHAU'); damBaoTieuDe_(sh, 'NHAN_KHAU');
    const o = {};
    let row = d.MaNK ? timDong_(sh, String(d.MaNK)) : 0;
    if (d.MaNK && !row) throw new Error('Không tìm thấy nhân khẩu ' + d.MaNK);
    const cu = row ? sh.getRange(row, 1, 1, COT.NHAN_KHAU.length).getDisplayValues()[0] : [];
    COT.NHAN_KHAU.forEach((c, i) => o[c] = d[c] === undefined ? (cu[i] || '') : sach_(d[c]));
    if (!o.TinhTrang) o.TinhTrang = 'Thường trú';
    if (o.DongHoiPhi && DANH_MUC.HoiDoanThe.indexOf(o.DongHoiPhi) < 0) o.DongHoiPhi = '';
    // CCCD: ô còn dấu • nghĩa là không đổi → giữ số cũ trong Sheet
    const iCCCD = COT.NHAN_KHAU.indexOf('CCCD') + 1;
    if (String(d.CCCD || '').indexOf('•') >= 0) {
      o.CCCD = row ? sh.getRange(row, iCCCD).getDisplayValue() : '';
    } else {
      o.CCCD = String(d.CCCD || '').replace(/\D/g, '');
      if (o.CCCD && !/^(\d{9}|\d{12})$/.test(o.CCCD)) throw new Error('Số CCCD phải đủ 12 số (CMND cũ 9 số).');
      if (o.CCCD) {
        const cotC = sh.getRange(1, iCCCD, sh.getMaxRows(), 1);
        const ds = cotC.createTextFinder(o.CCCD).matchEntireCell(true).findAll();
        const trung = ds.map(x => x.getRow()).filter(r2 => r2 > 1 && r2 !== row)[0];
        if (trung) throw new Error('Số CCCD này đã có: ' + sh.getRange(trung, 3).getDisplayValue() + ' (' + sh.getRange(trung, 1).getDisplayValue() + ').');
      }
    }
    if (!o.MaNK) o.MaNK = maMoi_(p.ma, 'NK');
    o.NgayCapNhat = bay_();
    ghiDong_(sh, 'NHAN_KHAU', o, row);
    if (o.QuanHe === 'Chủ hộ') { // đồng bộ tên chủ hộ
      const shHo = ss.getSheetByName('HO_GIA_DINH');
      const r = timDong_(shHo, o.MaHo);
      if (r) shHo.getRange(r, 2).setValue(o.HoTen);
    }
    ghiNhatKy_(ss, p.email, row ? 'Sửa nhân khẩu' : 'Thêm nhân khẩu', o.MaNK + ' – ' + o.HoTen);
    return { nk: Object.assign({}, o, { CCCD: cheCCCD_(o.CCCD) }) };
  });
}

function xoaHo(token, maHo) {
  const p = phien_(token);
  return voiKhoa_(() => {
    const ss = SpreadsheetApp.openById(p.sheetId);
    const con = ss.getSheetByName('NHAN_KHAU').getRange('B:B').createTextFinder(maHo).matchEntireCell(true).findAll().length;
    if (con) throw new Error('Hộ còn ' + con + ' nhân khẩu. Hãy xóa hoặc chuyển nhân khẩu trước.');
    const sh = ss.getSheetByName('HO_GIA_DINH');
    const r = timDong_(sh, maHo);
    if (r) sh.deleteRow(r);
    ghiNhatKy_(ss, p.email, 'Xóa hộ', maHo);
    return true;
  });
}

/** Chỉ dùng khi nhập nhầm. Người chuyển đi, mất… thì ghi biến động. */
function xoaNhanKhau(token, maNK) {
  const p = phien_(token);
  return voiKhoa_(() => {
    const ss = SpreadsheetApp.openById(p.sheetId), sh = ss.getSheetByName('NHAN_KHAU');
    const r = timDong_(sh, maNK);
    if (!r) throw new Error('Không tìm thấy nhân khẩu.');
    const ten = sh.getRange(r, 3).getDisplayValue();
    sh.deleteRow(r);
    ghiNhatKy_(ss, p.email, 'Xóa nhân khẩu (nhập nhầm)', maNK + ' – ' + ten);
    return true;
  });
}

function ghiBienDong(token, d) {
  const p = phien_(token);
  const loai = sach_(d.Loai);
  if (DANH_MUC.LoaiBienDong.indexOf(loai) < 0) throw new Error('Loại biến động không hợp lệ.');
  return voiKhoa_(() => {
    const ss = SpreadsheetApp.openById(p.sheetId);
    const shNK = ss.getSheetByName('NHAN_KHAU');
    let hoTen = sach_(d.HoTen), maHo = sach_(d.MaHo), tt = '';
    if (d.MaNK) {
      const r = timDong_(shNK, d.MaNK);
      if (!r) throw new Error('Không tìm thấy nhân khẩu.');
      hoTen = shNK.getRange(r, 3).getDisplayValue();
      maHo = shNK.getRange(r, 2).getDisplayValue();
      tt = { 'Chuyển đi': 'Đã chuyển đi', 'Tạm vắng': 'Tạm vắng', 'Tạm trú': 'Tạm trú', 'Trở về': 'Thường trú', 'Mất': 'Đã mất' }[loai];
      tt = tt || '';
      if (tt) { shNK.getRange(r, 13).setValue(tt); shNK.getRange(r, 15).setValue(bay_()); }
    }
    const o = { MaBD: maMoi_(p.ma, 'BD'), Ngay: sach_(d.Ngay), Loai: loai, MaNK: sach_(d.MaNK), HoTen: hoTen,
                MaHo: maHo, NoiDung: sach_(d.NoiDung), ThoiGianNhap: bay_() };
    ghiDong_(ss.getSheetByName('BIEN_DONG'), 'BIEN_DONG', o, 0);
    ghiNhatKy_(ss, p.email, 'Biến động: ' + loai, hoTen);
    return { bd: o, tinhTrang: tt };
  });
}

/* ===================== HỘ DÂN TỰ GỬI VỊ TRÍ NHÀ (link riêng, không cần đăng nhập) ===================== */
function taoLinkViTri(token, maHo) {
  const p = phien_(token);
  const sh = SpreadsheetApp.openById(p.sheetId).getSheetByName('HO_GIA_DINH');
  const r = timDong_(sh, maHo);
  if (!r) throw new Error('Không tìm thấy hộ.');
  const kt = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const code = ngauNhien_(16, kt);
  PropertiesService.getScriptProperties().setProperty('VT_' + code, JSON.stringify({ ma: p.ma, maHo: maHo, het: Date.now() + 7 * 86400000, lan: 0, nguoi: p.email }));
  return { code: code, chuHo: sh.getRange(r, 2).getDisplayValue() };
}

function docLinkViTri_(code) {
  code = String(code || '').replace(/[^\w]/g, '');
  const s = code ? PropertiesService.getScriptProperties().getProperty('VT_' + code) : null;
  if (!s) throw new Error('Link không đúng hoặc đã hết hạn. Đề nghị liên hệ Trưởng thôn để lấy link mới.');
  const o = JSON.parse(s);
  if (o.het < Date.now()) { PropertiesService.getScriptProperties().deleteProperty('VT_' + code); throw new Error('Link đã hết hạn (7 ngày). Đề nghị liên hệ Trưởng thôn để lấy link mới.'); }
  return { code: code, o: o };
}

function thongTinViTri(code) {
  const v = docLinkViTri_(code), t = cauHinh_().thon[v.o.ma];
  const sh = SpreadsheetApp.openById(t.sheetId).getSheetByName('HO_GIA_DINH');
  const r = timDong_(sh, v.o.maHo);
  const ten = r ? sh.getRange(r, 2).getDisplayValue() : '';
  return { thon: t.ten, chuHo: ten.replace(/^(\S+)\s.*\s(\S+)$/, '$1 … $2') };
}

function guiViTri(code, lat, lng, saiSo) {
  const v = docLinkViTri_(code);
  lat = Number(lat); lng = Number(lng);
  if (!(lat > 8 && lat < 24 && lng > 102 && lng < 110)) throw new Error('Vị trí không hợp lệ (ngoài Việt Nam).');
  if (v.o.lan >= 5) throw new Error('Link này đã gửi đủ 5 lần. Liên hệ Trưởng thôn nếu cần sửa.');
  const t = cauHinh_().thon[v.o.ma];
  return voiKhoa_(() => {
    const ss = SpreadsheetApp.openById(t.sheetId), sh = ss.getSheetByName('HO_GIA_DINH');
    damBaoTieuDe_(sh, 'HO_GIA_DINH');
    const r = timDong_(sh, v.o.maHo);
    if (!r) throw new Error('Hộ không còn trong danh sách.');
    sh.getRange(r, COT.HO_GIA_DINH.indexOf('ToaDo') + 1).setValue(lat.toFixed(7) + ', ' + lng.toFixed(7));
    sh.getRange(r, COT.HO_GIA_DINH.indexOf('NgayCapNhat') + 1).setValue(bay_());
    v.o.lan++;
    PropertiesService.getScriptProperties().setProperty('VT_' + v.code, JSON.stringify(v.o));
    ghiNhatKy_(ss, 'Hộ dân tự gửi', 'Gửi vị trí nhà', v.o.maHo + ' (sai số ±' + Math.round(Number(saiSo) || 0) + ' m)');
    return true;
  });
}

/* ===================== THÔNG BÁO (lưu trong file cấu hình) ===================== */
const COT_TB = ['MaTB', 'MucDo', 'Loai', 'TieuDe', 'NoiDung', 'ThoiGian', 'DiaDiem', 'Link', 'PhamVi', 'HetHan', 'NguoiDang', 'NgayDang', 'TrangThai'];
const MUC_TB = { 'Khẩn cấp': 0, 'Quan trọng': 1, 'Thông thường': 2 };

function bangTB_(ten) {
  const ss = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('CFG_ID'));
  let sh = ss.getSheetByName(ten);
  if (!sh) {
    sh = ss.insertSheet(ten);
    const td = ten === 'THONG_BAO' ? COT_TB : ['MaTB', 'Email', 'Thon', 'ThoiGian'];
    sh.getRange(1, 1, sh.getMaxRows(), td.length).setNumberFormat('@');
    sh.getRange(1, 1, 1, td.length).setValues([td]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  return sh;
}

function docTB_() {
  const c = CacheService.getScriptCache(), s = c.get('TB_ALL');
  if (s) return JSON.parse(s);
  const v = bangTB_('THONG_BAO').getDataRange().getDisplayValues(), out = [];
  for (let i = 1; i < v.length; i++) { if (!v[i][0]) continue; const o = {}; COT_TB.forEach((k, j) => o[k] = v[i][j]); out.push(o); }
  const x = bangTB_('THONG_BAO_XEM').getDataRange().getDisplayValues().slice(1).map(r => r[0] + '|' + r[1]);
  const kq = { tb: out, xem: x };
  try { c.put('TB_ALL', JSON.stringify(kq), 120); } catch (e) {}
  return kq;
}

function conHieuLuc_(t) {
  if (t.TrangThai === 'Đã gỡ') return false;
  if (!t.HetHan) return true;
  const m = String(t.HetHan).match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(\d{1,2}):(\d{2}))?/);
  if (!m) return true;
  return new Date(+m[3], +m[2] - 1, +m[1], m[4] ? +m[4] : 23, m[5] ? +m[5] : 59).getTime() >= Date.now();
}

function thongBaoCuaToi_(p) {
  const d = docTB_(), daXem = new Set(d.xem);
  const laXa = p.vaiTro === 'Cấp xã' || p.vaiTro === 'Cán bộ xã';
  return d.tb.filter(t => conHieuLuc_(t) && (t.PhamVi === 'ALL' || String(t.PhamVi).split(',').indexOf(p.ma) >= 0 || (laXa && t.NguoiDang === p.email)))
    .map(t => Object.assign({}, t, { daXem: daXem.has(t.MaTB + '|' + p.email) }))
    .sort((a, b) => (MUC_TB[a.MucDo] - MUC_TB[b.MucDo]) || (b.NgayDang > a.NgayDang ? 1 : -1));
}

/** Đăng / sửa thông báo. Khẩn cấp & gửi nhiều thôn: chỉ quản trị cấp xã. Trưởng thôn: chỉ thôn mình. */
function luuThongBao(token, d) {
  const p = phien_(token), laXa = p.vaiTro === 'Cấp xã';
  const o = {};
  COT_TB.forEach(k => o[k] = sach_(d[k]));
  if (!o.TieuDe) throw new Error('Chưa nhập tiêu đề thông báo.');
  if (MUC_TB[o.MucDo] === undefined) o.MucDo = 'Thông thường';
  if (!laXa) {
    if (o.MucDo === 'Khẩn cấp') throw new Error('Chỉ quản trị cấp xã được đăng thông báo khẩn cấp.');
    o.PhamVi = p.ma;
  } else if (!o.PhamVi) o.PhamVi = 'ALL';
  if (o.Link && !/^https?:\/\//i.test(o.Link)) throw new Error('Link họp phải bắt đầu bằng https://');
  return voiKhoa_(() => {
    const sh = bangTB_('THONG_BAO');
    let row = o.MaTB ? timDong_(sh, o.MaTB) : 0;
    if (row) {
      const cu = sh.getRange(row, 1, 1, COT_TB.length).getDisplayValues()[0];
      if (!laXa && cu[10] !== p.email) throw new Error('Chỉ người đăng hoặc quản trị được sửa.');
      o.NguoiDang = cu[10]; o.NgayDang = cu[11];
    } else { o.MaTB = 'TB' + Utilities.formatDate(new Date(), TZ, 'yyMMddHHmmss') + Math.floor(Math.random() * 90 + 10); o.NguoiDang = p.email; o.NgayDang = bay_(); }
    o.TrangThai = 'Đang hiển thị';
    damBaoDong_(sh, row || sh.getLastRow() + 1, COT_TB.length);
    sh.getRange(row || sh.getLastRow() + 1, 1, 1, COT_TB.length).setValues([COT_TB.map(k => String(o[k] || ''))]);
    CacheService.getScriptCache().remove('TB_ALL');
    return o.MaTB;
  });
}

function xoaThongBao(token, ma) {
  const p = phien_(token);
  return voiKhoa_(() => {
    const sh = bangTB_('THONG_BAO'), r = timDong_(sh, ma);
    if (!r) throw new Error('Không tìm thấy thông báo.');
    if (p.vaiTro !== 'Cấp xã' && sh.getRange(r, 11).getDisplayValue() !== p.email) throw new Error('Chỉ người đăng hoặc quản trị được gỡ.');
    sh.getRange(r, 13).setValue('Đã gỡ');
    CacheService.getScriptCache().remove('TB_ALL');
    return true;
  });
}

function daXemThongBao(token, ma) {
  const p = phien_(token);
  const d = docTB_();
  if (d.xem.indexOf(ma + '|' + p.email) >= 0) return true;
  bangTB_('THONG_BAO_XEM').appendRow([ma, p.email, p.ten, bay_()]);
  CacheService.getScriptCache().remove('TB_ALL');
  return true;
}

/** Quản trị: ai đã xem thông báo. */
function thongKeXemTB(token, ma) {
  const p = phien_(token);
  if (p.vaiTro !== 'Cấp xã' && p.vaiTro !== 'Cán bộ xã') throw new Error('Chỉ cấp xã xem được thống kê.');
  return bangTB_('THONG_BAO_XEM').getDataRange().getDisplayValues().slice(1).filter(r => r[0] === ma).map(r => ({ email: r[1], thon: r[2], luc: r[3] }));
}

/** Đánh dấu tình trạng Zalo của 1 người. */
function capNhatZalo(token, maNK, tt) {
  const p = phien_(token);
  if (DANH_MUC.Zalo.indexOf(tt) < 0) throw new Error('Tình trạng Zalo không hợp lệ.');
  return voiKhoa_(() => {
    const sh = SpreadsheetApp.openById(p.sheetId).getSheetByName('NHAN_KHAU');
    damBaoTieuDe_(sh, 'NHAN_KHAU');
    const r = timDong_(sh, maNK);
    if (!r) throw new Error('Không tìm thấy nhân khẩu.');
    sh.getRange(r, COT.NHAN_KHAU.indexOf('Zalo') + 1).setValue(tt);
    return tt;
  });
}

/** Lưu link nhóm Zalo của thôn (dạng https://zalo.me/g/...). */
function luuLinkZalo(token, link) {
  const p = phien_(token);
  link = String(link || '').trim();
  if (link && !/^https:\/\/zalo\.me\/g\/[\w-]+$/.test(link)) throw new Error('Link nhóm Zalo phải có dạng https://zalo.me/g/xxxx');
  PropertiesService.getScriptProperties().setProperty('ZALO_' + p.ma, link);
  ghiNhatKy_(p.sheetId, p.email, 'Cập nhật link nhóm Zalo', link);
  return link;
}

/** Cầu lao động: thêm / sửa nhu cầu tuyển dụng */
function luuCauLD(token, d) {
  const p = phien_(token);
  if (!sach_(d.DonVi)) throw new Error('Chưa nhập đơn vị / hộ cần tuyển.');
  return voiKhoa_(() => {
    const sh = SpreadsheetApp.openById(p.sheetId).getSheetByName('CAU_LAO_DONG');
    const o = {};
    COT.CAU_LAO_DONG.forEach(k => o[k] = sach_(d[k]));
    let row = 0;
    if (o.MaCau) { row = timDong_(sh, o.MaCau); if (!row) throw new Error('Không tìm thấy.'); }
    else o.MaCau = maMoi_(p.ma, 'CLD');
    if (!o.TinhTrang) o.TinhTrang = 'Đang tuyển';
    ghiDong_(sh, 'CAU_LAO_DONG', o, row);
    ghiNhatKy_(p.sheetId, p.email, row ? 'Sửa cầu lao động' : 'Thêm cầu lao động', o.DonVi);
    return { cau: o };
  });
}

function xoaCauLD(token, ma) {
  const p = phien_(token);
  return voiKhoa_(() => {
    const sh = SpreadsheetApp.openById(p.sheetId).getSheetByName('CAU_LAO_DONG');
    const r = timDong_(sh, ma);
    if (r) sh.deleteRow(r);
    ghiNhatKy_(p.sheetId, p.email, 'Xóa cầu lao động', ma);
    return true;
  });
}

/* ===================== CHĂN NUÔI (mỗi thôn 1 trang tính CHAN_NUOI) ===================== */
function bang_(ss, ten) {
  let sh = ss.getSheetByName(ten);
  if (!sh) {
    sh = ss.insertSheet(ten);
    const n = COT[ten].length;
    sh.getRange(1, 1, sh.getMaxRows(), n).setNumberFormat('@');
    sh.getRange(1, 1, 1, n).setValues([TIEU_DE[ten]]).setFontWeight('bold').setBackground('#0b6e4f').setFontColor('#ffffff');
    sh.setFrozenRows(1);
  }
  return sh;
}
function luuChanNuoi(token, d) {
  const p = phien_(token);
  if (!sach_(d.MaHo) || !sach_(d.VatNuoi)) throw new Error('Chưa chọn hộ hoặc loại vật nuôi.');
  const sl = Number(String(d.SoLuong || '').replace(/[^\d]/g, ''));
  if (!(sl >= 0) || sl > 1000000) throw new Error('Số lượng không hợp lệ.');
  return voiKhoa_(() => {
    const ss = SpreadsheetApp.openById(p.sheetId), sh = bang_(ss, 'CHAN_NUOI');
    if (!timDong_(ss.getSheetByName('HO_GIA_DINH'), d.MaHo)) throw new Error('Không tìm thấy hộ.');
    const o = {}; COT.CHAN_NUOI.forEach(k => o[k] = sach_(d[k]));
    o.SoLuong = String(sl); o.NgayCapNhat = bay_();
    ['DVN', 'SoXuat', 'SanLuongXuat'].forEach(k => { const v = Number(String(d[k] || '').replace(',', '.')); o[k] = d[k] === '' || d[k] == null ? '' : (v >= 0 && v < 1e9 ? String(Math.round(v * 1000) / 1000) : ''); });
    let row = 0;
    if (o.MaCN) { row = timDong_(sh, o.MaCN); if (!row) throw new Error('Không tìm thấy dòng chăn nuôi.'); }
    else o.MaCN = maMoi_(p.ma, 'CN');
    ghiDong_(sh, 'CHAN_NUOI', o, row);
    ghiNhatKy_(ss, p.email, row ? 'Sửa chăn nuôi' : 'Thêm chăn nuôi', o.MaHo + ' – ' + o.VatNuoi + ' ' + o.SoLuong);
    return { cn: o };
  });
}
function xoaChanNuoi(token, ma) {
  const p = phien_(token);
  return voiKhoa_(() => {
    const ss = SpreadsheetApp.openById(p.sheetId), sh = ss.getSheetByName('CHAN_NUOI');
    const r = sh ? timDong_(sh, ma) : 0;
    if (r) sh.deleteRow(r);
    ghiNhatKy_(ss, p.email, 'Xóa chăn nuôi', ma);
    return true;
  });
}

/* ===================== BẢNG PHỤ CỦA HỘ: quà tặng, đất công ích 5%, dự án hỗ trợ ===================== */
const PHU_ = {
  QUA_TANG: { ma: 'MaQT', loai: 'QT', so: ['GiaTri'], ngay: ['NgayTrao'], ten: 'quà tặng' },
  DAT_5: { ma: 'MaHD', loai: 'HD', so: ['DienTich', 'DonGia', 'SoTienNam', 'GiaTriHD'], ngay: ['TuNgay', 'DenNgay'], ten: 'hợp đồng đất 5%' },
  NOP_DAT: { ma: 'MaND', loai: 'ND', so: ['SoTien'], ngay: ['NgayNop'], ten: 'lần nộp tiền đất' },
  HO_TRO: { ma: 'MaHT', loai: 'HT', so: ['GiaTri'], ngay: ['TuNgay', 'DenNgay'], ten: 'dự án hỗ trợ' }
};
function soPhu_(v, k) {
  const s = String(v == null ? '' : v).trim().replace(/\s/g, '');
  if (s === '') return '';
  const n = Number(s.replace(',', '.'));
  if (!(n >= 0 && n < 1e12)) throw new Error('Số không hợp lệ ở ô ' + k + '.');
  return String(Math.round(n * 100) / 100);
}
function luuPhu(token, ten, d) {
  const p = phien_(token), c = PHU_[ten];
  if (!c || !d) throw new Error('Yêu cầu không hợp lệ.');
  return voiKhoa_(() => {
    const ss = SpreadsheetApp.openById(p.sheetId), sh = bang_(ss, ten);
    const r0 = timDong_(ss.getSheetByName('HO_GIA_DINH'), sach_(d.MaHo));
    if (!r0) throw new Error('Không tìm thấy hộ.');
    const h = {}; COT.HO_GIA_DINH.forEach((k, i) => h[k] = ''); const hv = ss.getSheetByName('HO_GIA_DINH').getRange(r0, 1, 1, 3).getDisplayValues()[0];
    const o = {}; COT[ten].forEach(k => o[k] = sach_(d[k]).slice(0, 500));
    c.so.forEach(k => o[k] = soPhu_(d[k], k));
    c.ngay.forEach(k => { if (o[k] && !/^\d{2}\/\d{2}\/\d{4}$/.test(o[k])) throw new Error('Ngày chưa đúng dạng dd/mm/yyyy.'); });
    if ('ChuHo' in o) o.ChuHo = hv[1]; if ('ToXom' in o) o.ToXom = hv[2];
    if (ten === 'NOP_DAT') {
      const shH = ss.getSheetByName('DAT_5'); if (!shH || !timDong_(shH, o.MaHD)) throw new Error('Không tìm thấy hợp đồng đất.');
      if (!/^20\d\d$/.test(o.Nam)) throw new Error('Năm nộp không hợp lệ.');
      if (!(Number(o.SoTien) > 0)) throw new Error('Chưa nhập số tiền nộp.');
    }
    if (ten === 'DAT_5') { if (['m2', 'sao', 'khoan', 'khong'].indexOf(o.DonViGia) < 0) o.DonViGia = 'm2'; if (o.DonViGia === 'khong') { o.SoTienNam = 0; o.GiaTriHD = 0; o.CachNop = ''; } }
    if (ten === 'HO_TRO' && !o.TenDuAn) throw new Error('Chưa nhập tên dự án, chương trình.');
    if (ten === 'QUA_TANG' && (!/^20\d\d$/.test(o.Nam) || !o.Dot)) throw new Error('Thiếu năm hoặc đợt tặng quà.');
    if ('NgayCapNhat' in o) o.NgayCapNhat = bay_(); if ('NgayTao' in o) o.NgayTao = bay_();
    let row = 0;
    if (o[c.ma]) { row = timDong_(sh, o[c.ma]); if (!row) throw new Error('Không tìm thấy dòng ' + c.ten + '.'); }
    else o[c.ma] = maMoi_(p.ma, c.loai);
    ghiDong_(sh, ten, o, row);
    ghiNhatKy_(ss, p.email, (row ? 'Sửa ' : 'Thêm ') + c.ten, o.MaHo + ' – ' + o[c.ma]);
    return { o: o };
  });
}
function xoaPhu(token, ten, ma) {
  const p = phien_(token), c = PHU_[ten];
  if (!c) throw new Error('Yêu cầu không hợp lệ.');
  return voiKhoa_(() => {
    const ss = SpreadsheetApp.openById(p.sheetId), sh = ss.getSheetByName(ten);
    const r = sh ? timDong_(sh, ma) : 0;
    if (!r) return true;
    if (ten === 'DAT_5') { const nd = docThu_(ss, 'NOP_DAT').filter(x => x.MaHD === ma).length; if (nd) throw new Error('Hợp đồng đã có ' + nd + ' lần nộp tiền, xóa các lần nộp trước.'); }
    sh.deleteRow(r);
    ghiNhatKy_(ss, p.email, 'Xóa ' + c.ten, ma);
    return true;
  });
}
/** Lưu danh sách tặng quà một đợt: thêm/sửa theo hộ; hộ bị bỏ tích (chưa trao) thì xóa khỏi đợt. */
function luuDSQua(token, nam, dot, ds) {
  const p = phien_(token);
  nam = String(nam || '').trim(); dot = sach_(dot).slice(0, 100);
  if (!/^20\d\d$/.test(nam) || !dot) throw new Error('Thiếu năm hoặc tên đợt.');
  if (!Array.isArray(ds) || ds.length > 3000) throw new Error('Danh sách không hợp lệ.');
  return voiKhoa_(() => {
    const ss = SpreadsheetApp.openById(p.sheetId), sh = bang_(ss, 'QUA_TANG'); damBaoTieuDe_(sh, 'QUA_TANG');
    const C = COT.QUA_TANG, n = C.length, v = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, n).getDisplayValues() : [];
    const hoCo = {}; docBang_(ss, 'HO_GIA_DINH').forEach(h => hoCo[h.MaHo] = h);
    const viTri = {}; v.forEach((r, i) => { if (r[1] === nam && r[2] === dot) viTri[r[3]] = i; });
    const giu = {}, bay = bay_(); let moi = 0, sua = 0, bo = 0;
    const ma = maMoiNhieu_(p.ma, 'QT', ds.filter(d => d && hoCo[d.MaHo] && viTri[d.MaHo] == null).length); let j = 0;
    ds.forEach(d => {
      const h = hoCo[d && d.MaHo]; if (!h || giu[h.MaHo]) return; giu[h.MaHo] = 1;
      const i = viTri[h.MaHo], cu = i == null ? {} : Object.fromEntries(C.map((k, x) => [k, v[i][x]]));
      const o = Object.assign({}, cu, { Nam: nam, Dot: dot, MaHo: h.MaHo, ChuHo: h.ChuHo, ToXom: h.ToXom, Nhom: sach_(d.Nhom).slice(0, 300),
        HinhThuc: sach_(d.HinhThuc).slice(0, 50), GiaTri: soPhu_(d.GiaTri, 'Giá trị'), DonViTang: sach_(d.DonViTang).slice(0, 200), GhiChu: sach_(d.GhiChu).slice(0, 300), NgayCapNhat: bay });
      if (i == null) { o.MaQT = ma[j++]; v.push(C.map(k => o[k] == null ? '' : o[k])); moi++; }
      else { v[i] = C.map(k => o[k] == null ? '' : o[k]); sua++; }
    });
    const out = v.filter(r => { if (r[1] !== nam || r[2] !== dot || giu[r[3]] || r[10]) return true; bo++; return false; });
    if (v.length) sh.getRange(2, 1, Math.max(v.length, 1), n).clearContent();
    if (out.length) { damBaoDong_(sh, out.length + 1, n); sh.getRange(2, 1, out.length, n).setValues(out); }
    ghiNhatKy_(ss, p.email, 'Lưu DS quà ' + dot + ' ' + nam, moi + ' mới, ' + sua + ' sửa' + (bo ? ', bỏ ' + bo : ''));
    return { quaTang: docBang_(ss, 'QUA_TANG') };
  });
}
function xoaDotQua(token, nam, dot) {
  const p = phien_(token);
  return voiKhoa_(() => {
    const ss = SpreadsheetApp.openById(p.sheetId), sh = ss.getSheetByName('QUA_TANG');
    if (!sh || sh.getLastRow() < 2) return { quaTang: [] };
    const n = COT.QUA_TANG.length, v = sh.getRange(2, 1, sh.getLastRow() - 1, n).getDisplayValues();
    const out = v.filter(r => !(r[1] === String(nam) && r[2] === String(dot)));
    sh.getRange(2, 1, v.length, n).clearContent();
    if (out.length) sh.getRange(2, 1, out.length, n).setValues(out);
    ghiNhatKy_(ss, p.email, 'Xóa đợt quà', dot + ' ' + nam + ' (' + (v.length - out.length) + ' hộ)');
    return { quaTang: docBang_(ss, 'QUA_TANG') };
  });
}

/* ===================== HỘ KHÓ KHĂN ĐỘT XUẤT (bảng chung trong file cấu hình để xã theo dõi) ===================== */
function bangKK_() { return bang_(SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('CFG_ID')), 'KHO_KHAN'); }
function docKK_() {
  const c = CacheService.getScriptCache(), s = c.get('KK_ALL');
  if (s) return JSON.parse(s);
  const v = bangKK_().getDataRange().getDisplayValues(), out = [];
  for (let i = 1; i < v.length; i++) { if (!v[i][0]) continue; const o = {}; COT.KHO_KHAN.forEach((k, j) => o[k] = v[i][j] || ''); out.push(o); }
  try { c.put('KK_ALL', JSON.stringify(out), 300); } catch (e) {}
  return out;
}
function dsKhoKhan_(p) {
  try {
    const xa = p.vaiTro === 'Cấp xã' || p.vaiTro === 'Cán bộ xã';
    return docKK_().filter(k => xa ? (k.MaThon === p.ma || k.TrangThai !== 'Đã ổn định') : k.MaThon === p.ma).reverse().slice(0, 500);
  } catch (e) { return []; }
}
function baoKhoKhan(token, d) {
  const p = phien_(token);
  const cfg = cauHinh_();
  if (DANH_MUC.LoaiKK.indexOf(d.Loai) < 0 || DANH_MUC.MucDoKK.indexOf(d.MucDo) < 0) throw new Error('Chọn loại khó khăn và mức độ.');
  if (!sach_(d.NoiDung)) throw new Error('Ghi ngắn gọn tình hình của hộ.');
  const kq = voiKhoa_(() => {
    const ss = SpreadsheetApp.openById(p.sheetId), shHo = ss.getSheetByName('HO_GIA_DINH');
    const r = timDong_(shHo, d.MaHo);
    if (!r) throw new Error('Không tìm thấy hộ.');
    const h = {}; const v = shHo.getRange(r, 1, 1, COT.HO_GIA_DINH.length).getDisplayValues()[0];
    COT.HO_GIA_DINH.forEach((k, j) => h[k] = v[j]);
    const o = { MaKK: maMoi_(p.ma, 'KK'), MaThon: p.ma, Thon: p.ten, MaHo: h.MaHo, ChuHo: h.ChuHo, ToaDo: h.ToaDo, DienThoai: h.DienThoai,
      Loai: d.Loai, MucDo: d.MucDo, NoiDung: sach_(d.NoiDung).slice(0, 1000), CanHoTro: sach_(d.CanHoTro).slice(0, 300),
      NguoiBao: p.email, NgayBao: bay_(), TrangThai: 'Mới báo', XuLy: '', NguoiXuLy: '', NgayXuLy: '' };
    ghiDong_(bangKK_(), 'KHO_KHAN', o, 0);
    CacheService.getScriptCache().remove('KK_ALL');
    ghiNhatKy_(ss, p.email, 'Báo hộ khó khăn đột xuất', o.MaHo + ' – ' + o.Loai + ' (' + o.MucDo + ')');
    return o;
  });
  if (kq.MucDo === 'Khẩn cấp' && cfg.gmailXa.length) {
    try {
      MailApp.sendEmail({ to: cfg.gmailXa.join(','), name: dv_().tenApp,
        subject: '🆘 Hộ khó khăn đột xuất – thôn ' + kq.Thon + ': ' + kq.ChuHo,
        htmlBody: '<div style="font-family:Arial,sans-serif;font-size:15px"><b>Thôn ' + eh_(kq.Thon) + '</b> báo hộ <b>' + eh_(kq.ChuHo) + '</b> gặp khó khăn đột xuất (' + eh_(kq.MucDo) + ').<br>' +
          'Loại: ' + eh_(kq.Loai) + '<br>Cần hỗ trợ: ' + eh_(kq.CanHoTro || '—') + '<br><br>Mở ứng dụng, tab Bản đồ để xem vị trí, chi tiết và cập nhật xử lý.<br><br>' +
          '<small>Người báo: ' + p.email + ' · ' + kq.NgayBao + '</small></div>' });
    } catch (e) {}
  }
  return { kk: kq };
}
function capNhatKhoKhan(token, ma, trangThai, xuLy) {
  const p = phien_(token);
  if (DANH_MUC.TrangThaiKK.indexOf(trangThai) < 0) throw new Error('Trạng thái không hợp lệ.');
  return voiKhoa_(() => {
    const sh = bangKK_(), r = timDong_(sh, ma);
    if (!r) throw new Error('Không tìm thấy.');
    const v = sh.getRange(r, 1, 1, COT.KHO_KHAN.length).getDisplayValues()[0], o = {};
    COT.KHO_KHAN.forEach((k, j) => o[k] = v[j]);
    if (p.vaiTro !== 'Cấp xã' && o.MaThon !== p.ma) throw new Error('Không có quyền cập nhật hộ của thôn khác.');
    o.TrangThai = trangThai;
    const them = sach_(xuLy).slice(0, 500);
    if (them) o.XuLy = (o.XuLy ? o.XuLy + ' | ' : '') + Utilities.formatDate(new Date(), TZ, 'dd/MM') + ': ' + them;
    o.NguoiXuLy = p.email; o.NgayXuLy = bay_();
    ghiDong_(sh, 'KHO_KHAN', o, r);
    CacheService.getScriptCache().remove('KK_ALL');
    return { kk: o };
  });
}

/* ===================== THÔNG TIN THÔN: cán bộ, đoàn thể, tổ dân cư (bảng chung trong file cấu hình) ===================== */
function cfgSS_() { return SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('CFG_ID')); }
function docBangCfg_(ten) {
  const v = bang_(cfgSS_(), ten).getDataRange().getDisplayValues(), out = [];
  for (let i = 1; i < v.length; i++) { if (!v[i][0]) continue; const o = {}; COT[ten].forEach((k, j) => o[k] = v[i][j] || ''); out.push(o); }
  return out;
}
function ttThon_(ma) {
  try { return { canBo: docBangCfg_('CAN_BO_THON').filter(r => !ma || r.MaThon === ma), to: docBangCfg_('TO_DAN_CU').filter(r => !ma || r.MaThon === ma) }; }
  catch (e) { return { canBo: [], to: [] }; }
}
/** Cấp xã / cán bộ xã: lấy thông tin cán bộ, tổ dân cư của cả 19 thôn để làm báo cáo. */
function ttToanXa(token) {
  const p = phien_(token);
  if (p.vaiTro !== 'Cấp xã' && p.vaiTro !== 'Cán bộ xã') throw new Error('Chỉ tài khoản cấp xã được xem toàn xã.');
  return ttThon_('');
}
function luuThongTinThon(token, canBo, to) {
  const p = phien_(token);
  if (!Array.isArray(canBo) || !Array.isArray(to) || canBo.length > 100 || to.length > 100) throw new Error('Dữ liệu không hợp lệ.');
  return voiKhoa_(() => {
    const ghi = (ten, ds, khoa) => {
      const sh = bang_(cfgSS_(), ten), cot = COT[ten];
      const cu = sh.getDataRange().getDisplayValues().slice(1).filter(r => r[0] && r[0] !== p.ma);
      const moi = ds.filter(d => sach_(d[khoa])).map(d => cot.map(k => k === 'MaThon' ? p.ma : k === 'Thon' ? p.ten : k === 'NgayCapNhat' ? bay_() : sach_(d[k]).slice(0, 200)));
      const all = cu.concat(moi);
      const n = Math.max(sh.getLastRow() - 1, 0);
      if (n) sh.getRange(2, 1, n, cot.length).clearContent();
      if (all.length) { damBaoDong_(sh, all.length + 1, cot.length); sh.getRange(2, 1, all.length, cot.length).setValues(all); }
    };
    ghi('CAN_BO_THON', canBo, 'ChucDanh');
    ghi('TO_DAN_CU', to, 'TenTo');
    ghiNhatKy_(p.sheetId, p.email, 'Cập nhật thông tin thôn', canBo.length + ' chức danh, ' + to.length + ' tổ dân cư');
    return ttThon_(p.ma);
  });
}

/* ===================== SỰ KIỆN TRÊN ĐỊA BÀN: đám tang, đám cưới… (hiện trên bản đồ, tự ẩn khi hết hạn) ===================== */
function ngay_(s) { const m = String(s || '').match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/); return m ? new Date(+m[3], +m[2] - 1, +m[1], 23, 59) : null; }
function dsSuKien_(p) {
  try {
    const xa = p.vaiTro === 'Cấp xã' || p.vaiTro === 'Cán bộ xã', nay = Date.now();
    return docBangCfg_('SU_KIEN').filter(k => (xa || k.MaThon === p.ma) && (!ngay_(k.HetHien) || ngay_(k.HetHien).getTime() >= nay)).reverse().slice(0, 300);
  } catch (e) { return []; }
}
function baoSuKien(token, d) {
  const p = phien_(token);
  const suCo = DANH_MUC.LoaiSC.indexOf(d.Loai) >= 0;
  if (DANH_MUC.LoaiSK.indexOf(d.Loai) < 0 && !suCo) throw new Error('Chọn loại sự kiện.');
  const soNgay = Math.min(Math.max(Number(d.SoNgay) || (suCo ? 2 : 5), 1), 30);
  if (suCo && !d.MaHo) return baoSuCo_(p, d, soNgay);
  return voiKhoa_(() => {
    const ss = SpreadsheetApp.openById(p.sheetId), shHo = ss.getSheetByName('HO_GIA_DINH'), r = timDong_(shHo, d.MaHo);
    if (!r) throw new Error('Không tìm thấy hộ.');
    const v = shHo.getRange(r, 1, 1, COT.HO_GIA_DINH.length).getDisplayValues()[0], h = {};
    COT.HO_GIA_DINH.forEach((k, j) => h[k] = v[j]);
    const o = { MaSK: maMoi_(p.ma, 'SK'), MaThon: p.ma, Thon: p.ten, Loai: d.Loai, MaHo: h.MaHo, ChuHo: h.ChuHo, ToaDo: h.ToaDo,
      NoiDung: sach_(d.NoiDung).slice(0, 500), ThoiGian: sach_(d.ThoiGian).slice(0, 200),
      HetHien: Utilities.formatDate(new Date(Date.now() + soNgay * 86400000), TZ, 'dd/MM/yyyy'), NguoiBao: p.email, NgayBao: bay_() };
    ghiDong_(bang_(cfgSS_(), 'SU_KIEN'), 'SU_KIEN', o, 0);
    ghiNhatKy_(ss, p.email, 'Báo ' + o.Loai, o.MaHo + ' – ' + o.ChuHo);
    const kq = { sk: o };
    if (d.Loai === 'Đám tang' && d.MaNK) kq.mat = catKhauMat_(ss, p, h, d);
    return kq;
  });
}
/** Báo tang kèm cắt khẩu: chuyển người mất sang "Đã mất" (lưu trong sổ, không còn hiện trong hộ), ghi biến động "Mất",
 *  nếu người mất là chủ hộ thì đổi chủ hộ mới. Gọi bên trong khóa của baoSuKien. */
function catKhauMat_(ss, p, h, d) {
  const shNK = ss.getSheetByName('NHAN_KHAU'), r = timDong_(shNK, sach_(d.MaNK));
  if (!r) throw new Error('Không tìm thấy người mất trong sổ.');
  const n = shNK.getRange(r, 1, 1, 15).getDisplayValues()[0];
  if (n[1] !== h.MaHo) throw new Error('Người mất không thuộc hộ này.');
  if (n[12] === 'Đã mất') throw new Error(n[2] + ' đã được ghi là đã mất trước đó.');
  const ngay = sach_(d.NgayMat) || Utilities.formatDate(new Date(), TZ, 'dd/MM/yyyy');
  if (!/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(ngay)) throw new Error('Ngày mất phải dạng ngày/tháng/năm.');
  shNK.getRange(r, 13).setValue('Đã mất'); shNK.getRange(r, 15).setValue(bay_());
  const bd = { MaBD: maMoi_(p.ma, 'BD'), Ngay: ngay, Loai: 'Mất', MaNK: n[0], HoTen: n[2], MaHo: h.MaHo,
    NoiDung: ('Báo tang. ' + sach_(d.ThoiGian)).trim().slice(0, 300), ThoiGianNhap: bay_() };
  ghiDong_(ss.getSheetByName('BIEN_DONG'), 'BIEN_DONG', bd, 0);
  let chuMoi = null;
  if (n[5] === 'Chủ hộ' && d.ChuHoMoi) {
    const r2 = timDong_(shNK, sach_(d.ChuHoMoi));
    if (!r2) throw new Error('Không tìm thấy chủ hộ mới.');
    const m = shNK.getRange(r2, 1, 1, 13).getDisplayValues()[0];
    if (m[1] !== h.MaHo || m[12] === 'Đã mất' || m[12] === 'Đã chuyển đi') throw new Error('Chủ hộ mới phải là người đang ở trong hộ.');
    shNK.getRange(r2, 6).setValue('Chủ hộ'); shNK.getRange(r2, 15).setValue(bay_());
    const shHo = ss.getSheetByName('HO_GIA_DINH'), rh = timDong_(shHo, h.MaHo);
    shHo.getRange(rh, 2).setValue(m[2]); shHo.getRange(rh, 9).setValue(bay_());
    chuMoi = { MaNK: m[0], HoTen: m[2] };
  }
  ghiNhatKy_(ss, p.email, 'Cắt khẩu (mất)', n[2] + ' – ' + h.MaHo + (chuMoi ? ' · chủ hộ mới: ' + chuMoi.HoTen : ''));
  return { bd: bd, maNK: n[0], chuMoi: chuMoi };
}
/** Thoát ký tự HTML cho nội dung email. */
function eh_(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]); }
/** Sự cố tại một vị trí (không gắn với hộ): cháy rừng, tai nạn giao thông… – gửi email ngay cho quản trị xã. */
function baoSuCo_(p, d, soNgay) {
  const lat = Number(d.Lat), lng = Number(d.Lng);
  if (!(lat > 8 && lat < 24 && lng > 102 && lng < 110)) throw new Error('Chưa có vị trí sự cố (bấm Lấy vị trí của tôi hoặc chọn trên bản đồ).');
  if (!sach_(d.DiaDiem)) throw new Error('Ghi địa điểm sự cố.');
  const o = voiKhoa_(() => {
    const o = { MaSK: maMoi_(p.ma, 'SK'), MaThon: p.ma, Thon: p.ten, Loai: d.Loai, MaHo: '', ChuHo: sach_(d.DiaDiem).slice(0, 150),
      ToaDo: lat.toFixed(6) + ', ' + lng.toFixed(6), NoiDung: sach_(d.NoiDung).slice(0, 500), ThoiGian: sach_(d.ThoiGian).slice(0, 200),
      HetHien: Utilities.formatDate(new Date(Date.now() + soNgay * 86400000), TZ, 'dd/MM/yyyy'), NguoiBao: p.email, NgayBao: bay_() };
    ghiDong_(bang_(cfgSS_(), 'SU_KIEN'), 'SU_KIEN', o, 0);
    ghiNhatKy_(p.sheetId, p.email, 'Báo sự cố: ' + o.Loai, o.ChuHo);
    return o;
  });
  const cfg = cauHinh_();
  if (cfg.gmailXa.length) {
    try {
      MailApp.sendEmail({ to: cfg.gmailXa.join(','), name: dv_().tenApp, subject: '🚨 ' + o.Loai + ' – thôn ' + o.Thon + ': ' + o.ChuHo,
        htmlBody: '<div style="font-family:Arial,sans-serif;font-size:15px"><b>' + eh_(o.Loai) + '</b> tại <b>' + eh_(o.ChuHo) + '</b> (thôn ' + eh_(o.Thon) + ').<br>' +
          (o.NoiDung ? 'Tình hình: ' + eh_(o.NoiDung) + '<br>' : '') + 'Vị trí: <a href="https://www.google.com/maps/dir/?api=1&destination=' + o.ToaDo.replace(' ', '') + '">mở Google Maps chỉ đường</a><br><br>' +
          '<small>Người báo: ' + p.email + ' · ' + o.NgayBao + '</small></div>' });
    } catch (e) {}
  }
  return { sk: o };
}
function goSuKien(token, ma) {
  const p = phien_(token);
  return voiKhoa_(() => {
    const sh = bang_(cfgSS_(), 'SU_KIEN'), r = timDong_(sh, ma);
    if (!r) return true;
    if (p.vaiTro !== 'Cấp xã' && sh.getRange(r, 2).getDisplayValue() !== p.ma) throw new Error('Không có quyền gỡ sự kiện của thôn khác.');
    sh.getRange(r, 10).setValue(Utilities.formatDate(new Date(Date.now() - 86400000), TZ, 'dd/MM/yyyy'));
    return true;
  });
}

/* ===================== NGƯỜI DÂN TỰ KHAI QUA LINK – TRƯỞNG THÔN DUYỆT ===================== */
/** Trưởng thôn quản lý link tự khai: hd = 'xem' | 'tao' (đổi link mới) | 'khoa' | 'mo'. */
function caiDatLinkDK(token, hd) {
  const p = phien_(token), pr = PropertiesService.getScriptProperties();
  return voiKhoa_(() => {
    let code = pr.getProperty('DKL_' + p.ma), o = code ? JSON.parse(pr.getProperty('DK_' + code) || 'null') : null;
    if (hd === 'tao') {
      if (code) pr.deleteProperty('DK_' + code);
      code = ngauNhien_(12, 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789');
      o = { ma: p.ma, mo: true, tao: Date.now() };
      pr.setProperty('DKL_' + p.ma, code);
    } else if ((hd === 'khoa' || hd === 'mo') && o) o.mo = hd === 'mo';
    if (o && hd !== 'xem') { pr.setProperty('DK_' + code, JSON.stringify(o)); ghiNhatKy_(p.sheetId, p.email, 'Link tự khai: ' + hd, ''); }
    return o ? { code: code, mo: o.mo } : null;
  });
}
function docLinkDK_(code) {
  code = String(code || '').replace(/[^\w]/g, '');
  const s = code ? PropertiesService.getScriptProperties().getProperty('DK_' + code) : null;
  if (!s) throw new Error('Link không đúng hoặc đã được thay. Đề nghị liên hệ Trưởng thôn để lấy link mới.');
  const o = JSON.parse(s);
  if (!o.mo) throw new Error('Thôn đã khóa việc tự khai. Đề nghị liên hệ Trưởng thôn.');
  const t = cauHinh_().thon[o.ma];
  if (!t || !t.sheetId) throw new Error('Thôn chưa được cài đặt.');
  return { code: code, ma: o.ma, ten: t.ten, sheetId: t.sheetId };
}
/** Trang công khai: lấy tên thôn và danh mục để điền. */
function thongTinDK(code) {
  const l = docLinkDK_(code);
  let to = [];
  try { to = docBangCfg_('TO_DAN_CU').filter(r => r.MaThon === l.ma).map(r => r.TenTo); } catch (e) {}
  return { thon: l.ten, to: to, quanHe: DANH_MUC.QuanHe, danToc: DANH_MUC.DanToc };
}
/** Người dân gửi bản khai. Không trả về bất kỳ dữ liệu nào của người khác. */
function guiDangKy(code, d, may) {
  const l = docLinkDK_(code);
  const cache = CacheService.getScriptCache();
  const kMay = 'DKM_' + Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(may || '') + l.code)).slice(0, 24);
  const kThon = 'DKT_' + l.ma, nMay = Number(cache.get(kMay) || 0), nThon = Number(cache.get(kThon) || 0);
  if (nMay >= 3) throw new Error('Máy này đã gửi đủ số lần cho phép. Nếu cần sửa, liên hệ Trưởng thôn.');
  if (nThon >= 300) throw new Error('Hệ thống đang nhận quá nhiều bản khai, vui lòng thử lại sau.');
  if (!d || !sach_(d.ChuHo) || !sach_(d.DienThoai)) throw new Error('Chưa nhập tên chủ hộ hoặc số điện thoại.');
  if (!/^0\d{9}$/.test(String(d.DienThoai).replace(/\D/g, ''))) throw new Error('Số điện thoại chưa đúng (10 số, bắt đầu bằng 0).');
  const tv = Array.isArray(d.tv) ? d.tv : [];
  if (!tv.length || tv.length > 20) throw new Error('Danh sách thành viên không hợp lệ.');
  const sach = tv.map(n => {
    const o = { HoTen: sach_(n.HoTen).slice(0, 80), NgaySinh: sach_(n.NgaySinh).slice(0, 10), GioiTinh: n.GioiTinh === 'Nam' ? 'Nam' : 'Nữ',
      QuanHe: DANH_MUC.QuanHe.indexOf(n.QuanHe) >= 0 ? n.QuanHe : 'Khác', CCCD: String(n.CCCD || '').replace(/\D/g, ''),
      DienThoai: String(n.DienThoai || '').replace(/\D/g, '').slice(0, 10), DanToc: sach_(n.DanToc || 'Kinh').slice(0, 30), NgheNghiep: sach_(n.NgheNghiep).slice(0, 60) };
    if (!o.HoTen) throw new Error('Có thành viên chưa nhập họ tên.');
    if (!/^(\d{2}\/\d{2}\/\d{4}|\d{4})$/.test(o.NgaySinh)) throw new Error('Ngày sinh của ' + o.HoTen + ' chưa đúng (dd/mm/yyyy).');
    if (o.CCCD && !/^\d{12}$/.test(o.CCCD)) throw new Error('Số CCCD của ' + o.HoTen + ' phải đủ 12 số.');
    return o;
  });
  const ds = sach.map(n => n.CCCD).filter(String);
  if (new Set(ds).size !== ds.length) throw new Error('Có 2 thành viên trùng số CCCD, vui lòng kiểm tra lại.');
  return voiKhoa_(() => {
    const ss = SpreadsheetApp.openById(l.sheetId), shNK = ss.getSheetByName('NHAN_KHAU'), sh = bang_(ss, 'CHO_DUYET');
    const cot = COT.NHAN_KHAU.indexOf('CCCD') + 1, n = shNK.getLastRow() - 1;
    const trung = () => { throw new Error('Thông tin của hộ (hoặc một thành viên) đã có hoặc đang chờ duyệt. Vui lòng liên hệ Trưởng thôn.'); };
    if (n > 0) ds.forEach(c => { if (shNK.getRange(2, cot, n, 1).createTextFinder(c).matchEntireCell(true).findNext()) trung(); });
    const v = sh.getDataRange().getDisplayValues();
    if (v.length > 3000) throw new Error('Danh sách chờ duyệt đã đầy. Liên hệ Trưởng thôn.');
    for (let i = 1; i < v.length; i++) if (v[i][8] === 'Chờ duyệt' && ds.some(c => v[i][7].indexOf('"' + c + '"') >= 0)) trung();
    const o = { MaCD: maMoi_(l.ma, 'CD'), NgayGui: bay_(), ChuHo: sach_(d.ChuHo).slice(0, 80), ToXom: sach_(d.ToXom).slice(0, 40), DiaChi: sach_(d.DiaChi).slice(0, 150),
      DienThoai: String(d.DienThoai).replace(/\D/g, ''), SoTV: String(sach.length), DuLieu: JSON.stringify(sach), TrangThai: 'Chờ duyệt', LyDo: '', NguoiDuyet: '', NgayDuyet: '',
      Loai: 'Khai mới', MaHo: '', NguyenVong: sach_(d.NguyenVong).slice(0, 1000) };
    ghiDong_(sh, 'CHO_DUYET', o, 0);
    cache.put(kMay, String(nMay + 1), 21600); cache.put(kThon, String(nThon + 1), 86400);
    ghiNhatKy_(ss, 'Người dân tự khai', 'Gửi bản khai chờ duyệt', o.MaCD + ' – ' + o.ChuHo + ' (' + o.SoTV + ' người)');
    return { ok: true, ma: o.MaCD };
  });
}
function dsChoDuyet_(p) {
  try {
    const sh = SpreadsheetApp.openById(p.sheetId).getSheetByName('CHO_DUYET');
    if (!sh) return [];
    const v = sh.getDataRange().getDisplayValues(), out = [];
    for (let i = 1; i < v.length; i++) {
      if (v[i][8] !== 'Chờ duyệt') continue;
      const o = {}; COT.CHO_DUYET.forEach((k, j) => o[k] = v[i][j] || '');
      let tv = []; try { tv = JSON.parse(o.DuLieu); } catch (e) {}
      if (o.Loai === 'Bổ sung') {
        const b = Array.isArray(tv) ? {} : tv, che = n => Object.assign({}, n, n.CCCD ? { CCCD: cheCCCD_(n.CCCD) } : {});
        o.bs = { ho: b.ho || {}, tv: (b.tv || []).map(che), moi: (b.moi || []).map(che) }; o.tv = [];
      } else o.tv = tv.map(n => Object.assign({}, n, { CCCD: cheCCCD_(n.CCCD) }));
      delete o.DuLieu;
      out.push(o);
    }
    return out;
  } catch (e) { return []; }
}

/* ---- Người dân đã có trong sổ: xác minh rồi bổ sung phần còn thiếu ---- */
const DK_TRUONG_ = { DienThoai: 'Số điện thoại', CCCD: 'Số CCCD', NgheNghiep: 'Nghề nghiệp', HoiDoanThe: 'Tham gia hội, đoàn thể', NgaySinh: 'Ngày sinh đầy đủ', GioiTinh: 'Giới tính', DanToc: 'Dân tộc' };
function khoaTenDK_(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().replace(/[^a-z ]/g, ' ').replace(/\s+/g, ' ').trim(); }
function gioiHan_(khoa, max, giay) {
  const c = CacheService.getScriptCache(), n = Number(c.get(khoa) || 0);
  if (n >= max) throw new Error('Thao tác quá nhiều lần, vui lòng thử lại sau hoặc liên hệ Trưởng thôn.');
  c.put(khoa, String(n + 1), giay);
}
/** Công khai: người dân nhập họ tên + ngày sinh + CCCD → cho biết đã có trong sổ chưa và hồ sơ còn thiếu gì.
 *  Không trả về số CCCD, số điện thoại hay thông tin nhạy cảm của bất kỳ ai. */
function kiemTraDK(code, x, may) {
  const l = docLinkDK_(code);
  const kMay = Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(may || '') + l.code)).slice(0, 24);
  gioiHan_('DKK_' + kMay, 10, 21600); gioiHan_('DKKT_' + l.ma, 600, 86400);
  const ten = khoaTenDK_(x && x.HoTen), ns = String((x && x.NgaySinh) || '').trim(), cccd = String((x && x.CCCD) || '').replace(/\D/g, '');
  if (ten.split(' ').length < 2) throw new Error('Nhập đủ họ và tên.');
  if (!/^\d{2}\/\d{2}\/\d{4}$/.test(ns)) throw new Error('Nhập ngày sinh đầy đủ dạng ngày/tháng/năm, ví dụ 05/09/1980.');
  if (cccd && !/^\d{12}$/.test(cccd)) throw new Error('Số CCCD phải đủ 12 số.');
  const ss = SpreadsheetApp.openById(l.sheetId), nk = docBang_(ss, 'NHAN_KHAU').filter(n => n.TinhTrang !== 'Đã mất' && n.TinhTrang !== 'Đã chuyển đi');
  const nam = ns.slice(-4), cungTen = n => khoaTenDK_(n.HoTen) === ten;
  let n = null;
  if (cccd) {
    n = nk.find(v => v.CCCD === cccd) || null;
    if (n && !(cungTen(n) && (n.NgaySinh === ns || String(n.NgaySinh).slice(-4) === nam))) return { khop: 'loi' };
  }
  if (!n) {
    const ds = nk.filter(v => cungTen(v) && (v.NgaySinh === ns || (v.NgaySinh === nam)));
    if (ds.length > 1) return { khop: 'canCCCD' };
    if (ds.length === 1) { n = ds[0]; if (n.CCCD && n.CCCD !== cccd) return { khop: cccd ? 'loi' : 'canCCCD' }; }
  }
  if (!n) return { khop: 'khong' };
  const ho = docBang_(ss, 'HO_GIA_DINH').find(h => h.MaHo === n.MaHo) || {};
  const tv = nk.filter(v => v.MaHo === n.MaHo), nay = new Date().getFullYear(), daXacMinh = !!(cccd && n.CCCD === cccd);// chỉ hiện tên người khác khi đã xác minh bằng CCCD
  const thieuTV = tv.map(v => {
    const t = nay - (Number(String(v.NgaySinh).slice(-4)) || nay), th = [];
    if (!/^\d{2}\/\d{2}\/\d{4}$/.test(v.NgaySinh)) th.push('NgaySinh');
    if (!v.GioiTinh) th.push('GioiTinh');
    if (t >= 14 && !v.CCCD) th.push('CCCD');
    if (t >= 15 && !v.DienThoai) th.push('DienThoai');
    if (t >= 15 && !v.NgheNghiep) th.push('NgheNghiep');
    return { ten: daXacMinh || v.MaNK === n.MaNK ? v.HoTen : '', qh: v.QuanHe, nam: String(v.NgaySinh).slice(-4), tuoi: t, thieu: th, hoi: v.HoiDoanThe ? v.HoiDoanThe.split(/\s*[,;]\s*/) : [] };
  });
  const thieuHo = [];
  if (!ho.DienThoai) thieuHo.push('DienThoai'); if (!ho.ToXom) thieuHo.push('ToXom'); if (!ho.DiaChi) thieuHo.push('DiaChi'); if (!ho.ToaDo) thieuHo.push('ToaDo');
  const tk = Utilities.getUuid();
  CacheService.getScriptCache().put('DKX_' + tk, JSON.stringify({ ma: l.ma, code: l.code, MaHo: n.MaHo, nk: tv.map(v => v.MaNK) }), 3600);
  let to = []; try { to = docBangCfg_('TO_DAN_CU').filter(r => r.MaThon === l.ma).map(r => r.TenTo); } catch (e) {}
  return { khop: 'co', tk: tk, chuHo: ho.ChuHo || '', laChuHo: n.QuanHe === 'Chủ hộ', soTV: tv.length, thieuHo: thieuHo, tv: thieuTV,
    hoiDoanThe: DANH_MUC.HoiDoanThe, to: to, quanHe: DANH_MUC.QuanHe, danToc: DANH_MUC.DanToc };
}
/** Công khai: gửi phần bổ sung (chỉ những ô còn thiếu) + người mới + nguyện vọng → chờ Trưởng thôn duyệt. */
function guiBoSungDK(code, tk, d, may) {
  const l = docLinkDK_(code), c = CacheService.getScriptCache(), s = c.get('DKX_' + String(tk || '').replace(/[^\w-]/g, ''));
  if (!s) throw new Error('Phiên khai đã hết hạn (quá 1 giờ). Vui lòng tải lại trang và làm lại bước 1.');
  const x = JSON.parse(s);
  if (x.code !== l.code) throw new Error('Link không đúng.');
  const kMay = Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(may || '') + l.code)).slice(0, 24);
  gioiHan_('DKM_' + kMay, 3, 21600); gioiHan_('DKT_' + l.ma, 300, 86400);
  d = d || {};
  const hopLe = (k, v) => k === 'DienThoai' ? /^0\d{9}$/.test(v) : k === 'CCCD' ? /^\d{12}$/.test(v) : k === 'NgaySinh' ? /^\d{2}\/\d{2}\/\d{4}$/.test(v)
    : k === 'GioiTinh' ? (v === 'Nam' || v === 'Nữ') : k === 'HoiDoanThe' ? v.split(', ').every(h => DANH_MUC.HoiDoanThe.indexOf(h) >= 0) : k === 'ToaDo' ? /^-?\d{1,2}\.\d{3,},\s?-?\d{1,3}\.\d{3,}$/.test(v) : v.length <= 120;
  const ho = {}; ['DienThoai', 'ToXom', 'DiaChi', 'ToaDo'].forEach(k => { const v = sach_((d.ho || {})[k]); if (v && hopLe(k, v)) ho[k] = v; });
  const tv = [], cccdMoi = [];
  (d.tv || []).forEach(t => { const ma = x.nk[Number(t && t.i)]; if (!ma) return; const o = { MaNK: ma };
    ['DienThoai', 'CCCD', 'NgheNghiep', 'HoiDoanThe', 'NgaySinh', 'GioiTinh', 'DanToc'].forEach(k => { const v = sach_(t[k]).replace(k === 'CCCD' ? /\D/g : /^$/, ''); if (v && hopLe(k, v)) o[k] = v; });
    if (o.CCCD) cccdMoi.push(o.CCCD); if (Object.keys(o).length > 1) tv.push(o); });
  const moi = (Array.isArray(d.moi) ? d.moi : []).slice(0, 10).map(n => {
    const o = { HoTen: sach_(n.HoTen).slice(0, 80), NgaySinh: sach_(n.NgaySinh).slice(0, 10), GioiTinh: n.GioiTinh === 'Nam' ? 'Nam' : 'Nữ',
      QuanHe: DANH_MUC.QuanHe.indexOf(n.QuanHe) >= 0 ? n.QuanHe : 'Khác', CCCD: String(n.CCCD || '').replace(/\D/g, ''), DienThoai: String(n.DienThoai || '').replace(/\D/g, '').slice(0, 10),
      DanToc: sach_(n.DanToc || 'Kinh').slice(0, 30), NgheNghiep: sach_(n.NgheNghiep).slice(0, 60) };
    if (!o.HoTen || !/^(\d{2}\/\d{2}\/\d{4}|\d{4})$/.test(o.NgaySinh)) throw new Error('Người mới: cần họ tên và ngày sinh đúng dạng.');
    if (o.CCCD && !/^\d{12}$/.test(o.CCCD)) throw new Error('Số CCCD của ' + o.HoTen + ' phải đủ 12 số.');
    if (o.CCCD) cccdMoi.push(o.CCCD); return o; });
  const nv = sach_(d.NguyenVong).slice(0, 1000);
  if (new Set(cccdMoi).size !== cccdMoi.length) throw new Error('Có 2 người trùng số CCCD, vui lòng kiểm tra lại.');
  if (!Object.keys(ho).length && !tv.length && !moi.length && !nv) throw new Error('Chưa có thông tin nào để gửi.');
  return voiKhoa_(() => {
    const ss = SpreadsheetApp.openById(l.sheetId), shNK = ss.getSheetByName('NHAN_KHAU'), sh = bang_(ss, 'CHO_DUYET');
    damBaoTieuDe_(sh, 'CHO_DUYET');
    const cot = COT.NHAN_KHAU.indexOf('CCCD') + 1, n = shNK.getLastRow() - 1;
    const trung = () => { throw new Error('Có số CCCD đã có trong sổ hoặc đang chờ duyệt. Vui lòng liên hệ Trưởng thôn.'); };
    if (n > 0) cccdMoi.forEach(cc => { if (shNK.getRange(2, cot, n, 1).createTextFinder(cc).matchEntireCell(true).findNext()) trung(); });
    const v = sh.getDataRange().getDisplayValues();
    if (v.length > 3000) throw new Error('Danh sách chờ duyệt đã đầy. Liên hệ Trưởng thôn.');
    for (let i = 1; i < v.length; i++) if (v[i][8] === 'Chờ duyệt' && cccdMoi.some(cc => v[i][7].indexOf('"' + cc + '"') >= 0)) trung();
    const hoG = docBang_(ss, 'HO_GIA_DINH').find(h => h.MaHo === x.MaHo) || {};
    const o = { MaCD: maMoi_(l.ma, 'CD'), NgayGui: bay_(), ChuHo: hoG.ChuHo || '', ToXom: hoG.ToXom || '', DiaChi: hoG.DiaChi || '', DienThoai: ho.DienThoai || hoG.DienThoai || '',
      SoTV: String(tv.length + moi.length), DuLieu: JSON.stringify({ ho: ho, tv: tv, moi: moi }), TrangThai: 'Chờ duyệt', LyDo: '', NguoiDuyet: '', NgayDuyet: '',
      Loai: 'Bổ sung', MaHo: x.MaHo, NguyenVong: nv };
    ghiDong_(sh, 'CHO_DUYET', o, 0);
    c.remove('DKX_' + tk);
    ghiNhatKy_(ss, 'Người dân tự khai', 'Gửi bổ sung hồ sơ', o.MaCD + ' – hộ ' + o.ChuHo);
    return { ok: true, ma: o.MaCD };
  });
}
/** Nguyện vọng người dân gửi BND thôn (100 gần nhất). */
function dsNguyenVong_(p) {
  try { const sh = SpreadsheetApp.openById(p.sheetId).getSheetByName('CHO_DUYET'); if (!sh || sh.getLastColumn() < 15) return [];
    const v = sh.getDataRange().getDisplayValues(), out = [];
    for (let i = v.length - 1; i >= 1 && out.length < 100; i--) if (v[i][14]) out.push({ MaCD: v[i][0], NgayGui: v[i][1], ChuHo: v[i][2], ToXom: v[i][3], NoiDung: v[i][14], TrangThai: v[i][8] });
    return out; } catch (e) { return []; }
}
/** Trưởng thôn duyệt (đưa vào sổ chính) hoặc từ chối bản khai. sua: chỉnh thông tin hộ / thành viên (không đổi CCCD). */
function duyetDangKy(token, maCD, quyet, sua, lyDo) {
  const p = phien_(token);
  const ss = SpreadsheetApp.openById(p.sheetId), sh = ss.getSheetByName('CHO_DUYET');
  const r = sh ? timDong_(sh, maCD) : 0;
  if (!r) throw new Error('Không tìm thấy bản khai.');
  const v = sh.getRange(r, 1, 1, COT.CHO_DUYET.length).getDisplayValues()[0], o = {};
  COT.CHO_DUYET.forEach((k, j) => o[k] = v[j]);
  if (o.TrangThai !== 'Chờ duyệt') throw new Error('Bản khai này đã được xử lý.');
  let kq = null;
  if (quyet === 'duyet' && o.Loai === 'Bổ sung') {
    const b = JSON.parse(o.DuLieu), bo = new Set((sua && sua.bo) || []), ho = {}, ds = [];
    Object.keys(b.ho || {}).forEach(k => { if (!bo.has('ho.' + k)) ho[k] = b.ho[k]; });
    (b.tv || []).forEach((t, i) => { const nk = {}; Object.keys(t).forEach(k => { if (k !== 'MaNK' && k !== 'HoTen' && !bo.has('tv.' + i + '.' + k)) nk[k] = t[k]; });
      ds.push({ MaNK: t.MaNK, nk: nk, ho: {} }); });
    const chuHo = docBang_(ss, 'NHAN_KHAU').find(n => n.MaHo === o.MaHo && n.QuanHe === 'Chủ hộ');
    if (Object.keys(ho).length) ds.push({ MaNK: (chuHo || {}).MaNK || ((b.tv || [])[0] || {}).MaNK, nk: {}, ho: ho });
    kq = { bs: ds.length ? boSungHangLoat(token, ds, false) : null };
    const moi = (b.moi || []).filter((n, i) => !bo.has('moi.' + i)).map(n => Object.assign({}, n, { GhiChu: 'Người dân tự khai bổ sung ' + o.NgayGui }));
    if (moi.length) kq.moi = nhapHangLoat(token, [{ ho: { MaHo: o.MaHo }, tv: moi }], false);
  } else if (quyet === 'duyet') {
    const goc = JSON.parse(o.DuLieu), s = sua || {}, h = s.ho || {};
    const tv = goc.map((n, i) => { const m = (s.tv || [])[i] || {}, x = Object.assign({}, n);
      ['HoTen', 'NgaySinh', 'GioiTinh', 'QuanHe', 'DienThoai', 'DanToc', 'NgheNghiep'].forEach(k => { if (m[k] != null && String(m[k]).trim()) x[k] = m[k]; });
      x.GhiChu = 'Người dân tự khai ' + o.NgayGui; return x; }).filter((n, i) => !((s.bo || [])[i]));
    kq = nhapHangLoat(token, [{ ho: { ChuHo: h.ChuHo || o.ChuHo, ToXom: h.ToXom != null ? h.ToXom : o.ToXom, DiaChi: h.DiaChi != null ? h.DiaChi : o.DiaChi,
      DienThoai: h.DienThoai || o.DienThoai, GhiChu: 'Người dân tự khai qua link' }, tv: tv }], false);
  } else if (quyet !== 'tuchoi') throw new Error('Thao tác không hợp lệ.');
  voiKhoa_(() => {
    sh.getRange(r, 9, 1, 4).setValues([[quyet === 'duyet' ? 'Đã duyệt' : 'Từ chối', sach_(lyDo).slice(0, 300), p.email, bay_()]]);
    ghiNhatKy_(ss, p.email, quyet === 'duyet' ? 'Duyệt bản khai' : 'Từ chối bản khai', maCD + ' – ' + o.ChuHo);
  });
  return { kq: kq };
}

function ghiNhatKy_(nguon, ai, viec, ct) {
  try { const ss = typeof nguon === 'string' ? SpreadsheetApp.openById(nguon) : nguon;
    ss.getSheetByName('NHAT_KY').appendRow([bay_(), ai, viec, String(ct || '')]); } catch (e) {}
}


/* ===================== NHẬP HÀNG LOẠT & AI ===================== */

/**
 * Nhập nhiều hộ một lần. dsHo = [{ho:{MaHo?,ChuHo,ToXom,DiaChi,DienThoai,DienHo,GhiChu}, tv:[{HoTen,NgaySinh,...}]}]
 * Nếu ho.MaHo đã có → chỉ thêm thành viên vào hộ đó.
 */
function nhapHangLoat(token, dsHo, boQuaTrung) {
  const p = phien_(token);
  if (!dsHo || !dsHo.length) return { soHo: 0, soNK: 0, boQua: [] };
  if (dsHo.length > 400) throw new Error('Mỗi lần gửi tối đa 400 hộ.');
  return voiKhoa_(() => {
    const ss = SpreadsheetApp.openById(p.sheetId);
    const shHo = ss.getSheetByName('HO_GIA_DINH'), shNK = ss.getSheetByName('NHAN_KHAU');
    const nkCu = docBang_(ss, 'NHAN_KHAU');
    const hoCu = {}; docBang_(ss, 'HO_GIA_DINH').forEach(h => hoCu[h.MaHo] = h);
    const khoaTen = n => String(n.HoTen).toLowerCase().replace(/\s+/g, ' ').trim() + '|' + (String(n.NgaySinh).match(/\d{4}$/) || [''])[0];
    const daCoTen = new Set(nkCu.map(khoaTen));
    const daCoCCCD = new Set(nkCu.map(n => n.CCCD).filter(String));
    const hoMoi = dsHo.filter(x => !(x.ho.MaHo && hoCu[x.ho.MaHo]));
    const maHo = maMoiNhieu_(p.ma, 'H', hoMoi.length);
    const bay = bay_(), boQua = [], dongHo = [], dongNK = [];
    let iHo = 0;
    dsHo.forEach(x => {
      let mh = x.ho.MaHo && hoCu[x.ho.MaHo] ? x.ho.MaHo : '';
      if (!mh) {
        mh = maHo[iHo++];
        const o = {}; COT.HO_GIA_DINH.forEach(k => o[k] = sach_(x.ho[k]));
        o.MaHo = mh; o.NgayTao = bay; o.NgayCapNhat = bay;
        if (!o.DienHo) o.DienHo = 'Bình thường';
        dongHo.push(COT.HO_GIA_DINH.map(k => o[k]));
      }
      (x.tv || []).forEach(n => {
        if (!sach_(n.HoTen)) return;
        const cccd = String(n.CCCD || '').replace(/\D/g, '');
        if (boQuaTrung && daCoTen.has(khoaTen(n))) { boQua.push(n.HoTen + ' (đã có)'); return; }
        if (cccd && daCoCCCD.has(cccd)) { boQua.push(n.HoTen + ' (trùng CCCD)'); return; }
        const o = {}; COT.NHAN_KHAU.forEach(k => o[k] = sach_(n[k]));
        o.CCCD = /^(\d{9}|\d{12})$/.test(cccd) ? cccd : '';
        o.MaHo = mh; o.TinhTrang = o.TinhTrang || 'Thường trú'; o.NgayCapNhat = bay;
        if (!o.DanToc) o.DanToc = 'Kinh';
        if (!o.TonGiao) o.TonGiao = 'Không';
        dongNK.push(o);
        daCoTen.add(khoaTen(n)); if (o.CCCD) daCoCCCD.add(o.CCCD);
      });
    });
    const maNK = maMoiNhieu_(p.ma, 'NK', dongNK.length);
    const giaTriNK = dongNK.map((o, i) => { o.MaNK = maNK[i]; return COT.NHAN_KHAU.map(k => o[k] == null ? '' : String(o[k])); });
    damBaoTieuDe_(shHo, 'HO_GIA_DINH'); damBaoTieuDe_(shNK, 'NHAN_KHAU');
    if (dongHo.length) {
      const r = shHo.getLastRow() + 1; damBaoDong_(shHo, r + dongHo.length, dongHo[0].length);
      shHo.getRange(r, 1, dongHo.length, dongHo[0].length).setValues(dongHo);
    }
    if (giaTriNK.length) {
      const r = shNK.getLastRow() + 1; damBaoDong_(shNK, r + giaTriNK.length, giaTriNK[0].length);
      shNK.getRange(r, 1, giaTriNK.length, giaTriNK[0].length).setValues(giaTriNK);
    }
    ghiNhatKy_(p.sheetId, p.email, 'Nhập hàng loạt', dongHo.length + ' hộ, ' + giaTriNK.length + ' nhân khẩu, bỏ qua ' + boQua.length);
    return { soHo: dongHo.length, soNK: giaTriNK.length, boQua: boQua };
  });
}

/** Bổ sung thông tin hàng loạt cho người ĐÃ CÓ trong sổ (đã khớp tên ở máy trưởng thôn).
 *  ds: [{MaNK, nk:{DienThoai,NgaySinh,GioiTinh,CCCD,DanToc,NgheNghiep}, ho:{DienThoai,ToXom,DiaChi}}]
 *  Mặc định chỉ điền ô đang trống; ghiDe = true thì thay cả ô đã có (trừ CCCD: chỉ điền khi trống). */
function boSungHangLoat(token, ds, ghiDe) {
  const p = phien_(token);
  if (!Array.isArray(ds) || !ds.length) return { nk: 0, ho: 0, boQua: [] };
  if (ds.length > 400) throw new Error('Mỗi lần gửi tối đa 400 người.');
  const CHO_NK = ['DienThoai', 'NgaySinh', 'GioiTinh', 'CCCD', 'DanToc', 'NgheNghiep', 'HoiDoanThe'], CHO_HO = ['DienThoai', 'ToXom', 'DiaChi', 'ToaDo'];
  const hopLe = (k, v) => {
    if (k === 'DienThoai') return /^0\d{9}$/.test(v);
    if (k === 'CCCD') return /^(\d{9}|\d{12})$/.test(v);
    if (k === 'NgaySinh') return /^(\d{2}\/\d{2}\/\d{4}|\d{4})$/.test(v);
    if (k === 'GioiTinh') return v === 'Nam' || v === 'Nữ';
    if (k === 'ToaDo') return /^-?\d{1,2}\.\d{3,},\s?-?\d{1,3}\.\d{3,}$/.test(v);
    return v.length <= 80;
  };
  return voiKhoa_(() => {
    const ss = SpreadsheetApp.openById(p.sheetId), shNK = ss.getSheetByName('NHAN_KHAU'), shHo = ss.getSheetByName('HO_GIA_DINH');
    damBaoTieuDe_(shNK, 'NHAN_KHAU'); damBaoTieuDe_(shHo, 'HO_GIA_DINH');
    const vNK = shNK.getDataRange().getValues(), vHo = shHo.getDataRange().getValues();
    const cN = k => COT.NHAN_KHAU.indexOf(k), cH = k => COT.HO_GIA_DINH.indexOf(k);
    const dongNK = {}, dongHo = {}, daCoCCCD = new Set();
    for (let i = 1; i < vNK.length; i++) { dongNK[vNK[i][0]] = i; const c = String(vNK[i][cN('CCCD')] || '').trim(); if (c) daCoCCCD.add(c); }
    for (let i = 1; i < vHo.length; i++) dongHo[vHo[i][0]] = i;
    const bay = bay_(), boQua = [], doiNK = new Set(), doiHo = new Set(), cotNK = new Set(), cotHo = new Set();
    ds.forEach(x => {
      const i = dongNK[x && x.MaNK];
      if (!i) { boQua.push((x && x.MaNK) + ': không thấy'); return; }
      let doi = false;
      CHO_NK.forEach(k => {
        const v = String(((x.nk || {})[k]) || '').trim(); if (!v || !hopLe(k, v)) return;
        const j = cN(k), cu = String(vNK[i][j] || '').trim();
        if (cu === v || (cu && (!ghiDe || k === 'CCCD'))) return;
        if (k === 'CCCD') { if (daCoCCCD.has(v)) { boQua.push(vNK[i][cN('HoTen')] + ': CCCD trùng người khác'); return; } daCoCCCD.add(v); }
        vNK[i][j] = sach_(v); cotNK.add(j); doi = true;
      });
      if (doi) { vNK[i][cN('NgayCapNhat')] = bay; cotNK.add(cN('NgayCapNhat')); doiNK.add(i); }
      const h = dongHo[vNK[i][cN('MaHo')]]; let doiH = false;
      if (h) CHO_HO.forEach(k => {
        const v = String(((x.ho || {})[k]) || '').trim(); if (!v || !hopLe(k, v)) return;
        const j = cH(k), cu = String(vHo[h][j] || '').trim();
        if (cu === v || (cu && !ghiDe)) return;
        vHo[h][j] = sach_(v); cotHo.add(j); doiH = true;
      });
      if (doiH) { vHo[h][cH('NgayCapNhat')] = bay; cotHo.add(cH('NgayCapNhat')); doiHo.add(h); }
    });
    // ghi lại theo từng cột có thay đổi (giữ nguyên các cột khác)
    cotNK.forEach(j => shNK.getRange(2, j + 1, vNK.length - 1, 1).setValues(vNK.slice(1).map(r => [r[j]])));
    cotHo.forEach(j => shHo.getRange(2, j + 1, vHo.length - 1, 1).setValues(vHo.slice(1).map(r => [r[j]])));
    ghiNhatKy_(p.sheetId, p.email, 'Bổ sung thông tin hàng loạt', doiNK.size + ' nhân khẩu, ' + doiHo.size + ' hộ' + (ghiDe ? ' (ghi đè)' : '') + ', bỏ qua ' + boQua.length);
    return { nk: doiNK.size, ho: doiHo.size, boQua: boQua };
  });
}

/** AI viết lại phần nội dung văn bản thôn cho trôi chảy, đúng văn phong hành chính (NĐ 30/2020). Không gửi CCCD. */
function aiSoanVB(token, loai, noiDung) {
  phien_(token);
  const ten = { bcthang: 'báo cáo tháng', bcnam: 'báo cáo năm', bcnhanh: 'báo cáo nhanh sự việc', dieuvan: 'điếu văn tiễn biệt người đã mất', thongbao: 'thông báo', giaymoi: 'giấy mời họp', bienban: 'biên bản cuộc họp', totrinh: 'tờ trình đề nghị' }[loai] || 'văn bản hành chính';
  const nd = cheSoGiayTo_(String(noiDung || '').slice(0, 6000));
  const prompt = 'Bạn là chuyên viên văn phòng cấp xã ở Việt Nam. Hãy biên tập lại phần NỘI DUNG của một ' + ten + ' của Ban Nhân dân thôn cho mạch lạc, trang trọng, đúng văn phong hành chính theo Nghị định 30/2020/NĐ-CP' +
    (loai === 'dieuvan' ? ' (riêng điếu văn: lời lẽ trang nghiêm, xúc động, chân thành, không sáo rỗng)' : '') + '.\n' +
    'Quy tắc bắt buộc: giữ nguyên MỌI con số, họ tên, ngày tháng, địa danh; không bịa thêm sự việc, số liệu; giữ các đề mục La Mã/số (I., II., 1., 2.) nếu có; chỗ còn "…" giữ nguyên để người dùng điền; không viết phần tiêu đề, quốc hiệu, nơi nhận, chữ ký.\n' +
    'Nội dung gốc (giữa hai dòng ====):\n====\n' + nd + '\n====\n\nTrả JSON: {"doan":["đoạn 1","đoạn 2"]} – mỗi phần tử là một đoạn văn hoặc một đề mục.';
  const kq = goiAI_(prompt);
  if (!kq || !Array.isArray(kq.doan)) throw new Error('AI trả về không đúng dạng, thử lại.');
  return { doan: kq.doan.map(x => String(x).slice(0, 3000)).slice(0, 80) };
}

/* ===================== GÓP Ý HOÀN THIỆN PHẦN MỀM ===================== */
const COT_GY = ['MaGY', 'MaThon', 'Thon', 'Email', 'VaiTro', 'Loai', 'NoiDung', 'ManHinh', 'ThoiGian', 'TrangThai', 'TraLoi', 'NgayTraLoi'];
const GY_LOAI = ['Báo lỗi', 'Đề xuất tính năng mới', 'Giao diện, dễ dùng', 'Khác'], GY_TT = ['Mới', 'Đang xử lý', 'Đã hoàn thành', 'Chưa thực hiện'];
function bangGY_() {
  const ss = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('CFG_ID'));
  let sh = ss.getSheetByName('GOP_Y');
  if (!sh) {
    sh = ss.insertSheet('GOP_Y');
    sh.getRange(1, 1, sh.getMaxRows(), COT_GY.length).setNumberFormat('@');
    sh.getRange(1, 1, 1, COT_GY.length).setValues([['Mã', 'Mã thôn', 'Thôn', 'Người góp ý', 'Vai trò', 'Loại', 'Nội dung', 'Màn hình', 'Thời gian', 'Trạng thái', 'Trả lời', 'Ngày trả lời']]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  return sh;
}
function docGY_() {
  const sh = bangGY_(), n = sh.getLastRow() - 1;
  if (n < 1) return [];
  return sh.getRange(2, 1, n, COT_GY.length).getDisplayValues().map(r => { const o = {}; COT_GY.forEach((k, j) => o[k] = r[j]); return o; });
}
function guiGopY(token, d) {
  const p = phien_(token); d = d || {};
  const nd = sach_(d.NoiDung).slice(0, 2000);
  if (nd.length < 5) throw new Error('Nội dung góp ý quá ngắn.');
  const c = CacheService.getScriptCache(), kd = 'GY_' + p.email, dem = Number(c.get(kd) || 0);
  if (dem >= 15) throw new Error('Hôm nay bạn đã gửi nhiều góp ý, vui lòng gửi tiếp vào ngày mai.');
  c.put(kd, String(dem + 1), 21600);
  const o = { MaGY: 'GY' + Utilities.formatDate(new Date(), TZ, 'yyMMddHHmmss') + ngauNhien_(2, '0123456789'), MaThon: p.ma || '', Thon: p.ten || '', Email: p.email, VaiTro: p.vaiTro,
    Loai: GY_LOAI.indexOf(d.Loai) >= 0 ? d.Loai : 'Khác', NoiDung: nd, ManHinh: sach_(d.ManHinh).slice(0, 60), ThoiGian: bay_(), TrangThai: 'Mới', TraLoi: '', NgayTraLoi: '' };
  voiKhoa_(() => bangGY_().appendRow(COT_GY.map(k => o[k])));
  try {
    MailApp.sendEmail({ to: Session.getEffectiveUser().getEmail(), name: dv_().tenApp, subject: '💬 Góp ý phần mềm – ' + (o.Thon ? 'thôn ' + o.Thon : o.VaiTro) + ': ' + o.Loai,
      htmlBody: '<div style="font-family:Arial,sans-serif;font-size:15px"><b>' + eh_(o.Loai) + '</b> từ ' + eh_(o.Email) + ' (' + eh_(o.VaiTro) + (o.Thon ? ', thôn ' + eh_(o.Thon) : '') + ')<br>Màn hình: ' + eh_(o.ManHinh || '—') + '<br><br>' + eh_(o.NoiDung).replace(/\n/g, '<br>') + '<br><br><small>' + o.ThoiGian + ' · Trả lời trong ứng dụng: nút 💬 Góp ý</small></div>' });
  } catch (e) {}
  return { gy: dsGopY(token) };
}
function dsGopY(token) {
  const p = phien_(token), all = docGY_().reverse();
  return p.vaiTro === 'Cấp xã' ? all : all.filter(x => x.Email === p.email);
}
function traLoiGopY(token, ma, tt, traLoi) {
  const p = phien_(token);
  if (p.vaiTro !== 'Cấp xã') throw new Error('Chỉ quản trị cấp xã trả lời góp ý.');
  if (GY_TT.indexOf(tt) < 0) throw new Error('Trạng thái không hợp lệ.');
  return voiKhoa_(() => {
    const sh = bangGY_(), n = sh.getLastRow() - 1; if (n < 1) throw new Error('Không có góp ý.');
    const ds = sh.getRange(2, 1, n, 1).getDisplayValues(), i = ds.findIndex(r => r[0] === ma);
    if (i < 0) throw new Error('Không tìm thấy góp ý.');
    const r = i + 2, c = k => COT_GY.indexOf(k) + 1;
    sh.getRange(r, c('TrangThai')).setValue(tt);
    sh.getRange(r, c('TraLoi')).setValue(sach_(traLoi).slice(0, 1000));
    sh.getRange(r, c('NgayTraLoi')).setValue(bay_());
    return { gy: dsGopY(token) };
  });
}

/* ===================== THU NỘP CÁC KHOẢN ĐÓNG GÓP ===================== */
// Khoản thu (theo năm) → Bộ thu (mỗi hộ × khoản 1 dòng, lập ở máy, lưu ở đây) → Phiếu thu (mỗi lần thu) → Nộp về xã (trích % lại thôn).
const THU_LOAI = ['Nghĩa vụ', 'Vận động'], THU_CACH = ['Theo hộ', 'Theo người', 'Theo hội viên', 'Nhập từng hộ', 'Theo hợp đồng đất 5%', 'Theo mức (chọn ở từng hộ)'], THU_HT = ['Tiền mặt', 'Chuyển khoản'];
const THU_MIEN = ['Đã nộp tại cơ quan/đơn vị', 'Hộ nghèo', 'Hộ cận nghèo', 'Đối tượng chính sách', 'Đang đi học', 'Tạm vắng', 'Già yếu', 'Neo đơn', 'Khuyết tật', 'Hộ khác'];
/** Danh sách đối tượng miễn/giảm: nhận cả đối tượng thôn tự thêm (tối đa 20 mục, mỗi mục 40 ký tự). */
function dsDoiTuongThu_(s) {
  const out = [];
  String(s || '').split(',').forEach(x => { x = String(x).replace(/[;=+@]/g, ' ').replace(/\s+/g, ' ').trim().replace(/^-+/, '').trim().slice(0, 40); if (x && out.indexOf(x) < 0 && out.length < 20) out.push(x); });
  return out.join(', ');
}
function soTien_(v, tenO) {
  const s = String(v == null ? '' : v).replace(/[.\s,đ]/g, '');
  if (s === '') return 0;
  if (!/^\d{1,10}$/.test(s)) throw new Error((tenO || 'Số tiền') + ' không hợp lệ.');
  const n = Number(s);
  if (n > 2000000000) throw new Error((tenO || 'Số tiền') + ' quá lớn.');
  return n;
}
function ngayVN_(s, tenO) {
  s = String(s || '').trim();
  if (!s) return '';
  if (!/^\d{2}\/\d{2}\/\d{4}$/.test(s)) throw new Error((tenO || 'Ngày') + ' phải dạng dd/mm/yyyy.');
  return s;
}
function bangThu_(ss, ten) { const sh = bang_(ss, ten); damBaoTieuDe_(sh, ten); return sh; }
function docThu_(ss, ten) { return ss.getSheetByName(ten) ? docBang_(ss, ten) : []; }

/** Toàn bộ dữ liệu thu nộp của thôn (mọi năm, phía máy lọc theo năm). */
function layThuNop(token) {
  const p = phien_(token), ss = SpreadsheetApp.openById(p.sheetId);
  let chung = [];
  try { if (p.quyen === 'sua') dongBoChung_(ss, p); chung = docKC_().filter(t => t.TrangThai !== 'Đã bỏ').map(t => ({ MaChung: t.MaChung, Nam: t.Nam, Ten: t.Ten, ThonTao: t.TenThon })); } catch (e) {}
  return { kt: docThu_(ss, 'KHOAN_THU'), bt: docThu_(ss, 'BO_THU'), pt: docThu_(ss, 'PHIEU_THU'), nt: docThu_(ss, 'NOP_TREN'), chung: chung, bo: boChung_(p.ma) };
}

/** Điều kiện tự đặt của khoản thu: mảng JSON [{ap,tr,ss,gt}] (ap: mien|giam|chi). */
function dieuKienThu_(v) {
  v = String(v == null ? '' : v).trim(); if (!v) return '';
  let a; try { a = JSON.parse(v); } catch (e) { throw new Error('Điều kiện tự đặt không hợp lệ.'); }
  if (!Array.isArray(a) || a.length > 20) throw new Error('Điều kiện tự đặt không hợp lệ (tối đa 20 điều kiện).');
  const tr = ['tuoi', 'gioi', 'hoi', 'cs', 'dv', 'tt', 'nghe', 'dien', 'nhom', 'to', 'sonk', 'dat', 'duan'], ss = ['>=', '<=', '=', '>', '<', 'la', 'khong', 'co', 'kc'];
  const b = a.map(c => {
    c = c || {};
    if (['mien', 'giam', 'chi'].indexOf(c.ap) < 0 || tr.indexOf(c.tr) < 0 || ss.indexOf(c.ss) < 0) throw new Error('Điều kiện tự đặt không hợp lệ.');
    return { ap: c.ap, tr: c.tr, ss: c.ss, gt: String(c.gt == null ? '' : c.gt).replace(/[\u0000-\u001f]/g, ' ').slice(0, 60) };
  });
  const s = b.length ? JSON.stringify(b) : '';
  if (s.length > 3000) throw new Error('Điều kiện tự đặt quá dài.');
  return s;
}

function luuKhoanThu(token, d) {
  const p = phien_(token);
  d = d || {};
  const ten = sach_(d.Ten).slice(0, 150);
  if (!ten) throw new Error('Chưa nhập tên khoản thu.');
  const nam = String(d.Nam || '').trim();
  if (!/^20\d\d$/.test(nam)) throw new Error('Năm không hợp lệ.');
  if (d.Loai === 'Bắt buộc') d.Loai = 'Nghĩa vụ';
  if (THU_LOAI.indexOf(d.Loai) < 0) throw new Error('Chọn loại khoản thu.');
  if (THU_CACH.indexOf(d.CachTinh) < 0) throw new Error('Chọn cách tính.');
  const tuoi = (v, ten) => { v = String(v == null ? '' : v).trim(); if (v === '') return ''; const n = Number(v); if (!(n >= 0 && n <= 120 && Math.floor(n) === n)) throw new Error(ten + ' không hợp lệ.'); return String(n); };
  const tl = String(d.TyLeThon == null ? '' : d.TyLeThon).trim().replace(',', '.');
  if (tl !== '' && !(Number(tl) >= 0 && Number(tl) <= 100)) throw new Error('Tỷ lệ trích lại thôn phải từ 0 đến 100%.');
  const doiTuong = d.CachTinh === 'Theo hội viên' ? String(d.DoiTuong || '').trim() : '';
  if (d.CachTinh === 'Theo hội viên' && DANH_MUC.HoiDoanThe.indexOf(doiTuong) < 0) throw new Error('Chọn hội, đoàn thể thu hội phí.');
  const mien = dsDoiTuongThu_(d.MienGiam);
  const giamCho = dsDoiTuongThu_(d.GiamCho);
  const tlg = String(d.TyLeGiam == null ? '' : d.TyLeGiam).trim().replace(',', '.');
  const dat5 = d.CachTinh === 'Theo hợp đồng đất 5%' || d.CachTinh === 'Theo mức (chọn ở từng hộ)', dk = dieuKienThu_(d.DieuKien), coGiam = !!giamCho || /"ap":"giam"/.test(dk);
  if (coGiam && !(Number(tlg) > 0 && Number(tlg) < 100)) throw new Error('Tỷ lệ giảm phải từ 1 đến 99%.');
  const o = { Nam: nam, Ten: ten, Loai: d.Loai, CachTinh: d.CachTinh, MucThu: d.CachTinh === 'Theo hợp đồng đất 5%' ? '0' : String(soTien_(d.MucThu, 'Mức thu')), DieuKien: dk,
    TuoiTu: tuoi(d.TuoiTu, 'Tuổi từ'), TuoiDen: tuoi(d.TuoiDen, 'Tuổi đến (nam)'), TuoiDenNu: tuoi(d.TuoiDenNu, 'Tuổi đến (nữ)'), MienGiam: mien,
    TyLeThon: tl === '' ? '0' : String(Math.round(Number(tl) * 100) / 100), NopVe: sach_(d.NopVe).slice(0, 100), HanThu: ngayVN_(d.HanThu, 'Hạn thu'),
    GhiChu: sach_(d.GhiChu).slice(0, 500), TrangThai: d.TrangThai === 'Đã khóa' ? 'Đã khóa' : '', NgayCapNhat: bay_(), DoiTuong: doiTuong,
    GiamCho: giamCho, TyLeGiam: coGiam ? String(Math.round(Number(tlg) * 100) / 100) : '' };
  return voiKhoa_(() => {
    const ss = SpreadsheetApp.openById(p.sheetId), sh = bangThu_(ss, 'KHOAN_THU');
    let r = 0;
    if (d.MaKT) { r = timDong_(sh, d.MaKT); if (!r) throw new Error('Không tìm thấy khoản thu.'); o.MaKT = d.MaKT; }
    else o.MaKT = maMoi_(p.ma, 'KT');
    o.MaChung = r ? sh.getRange(r, COT.KHOAN_THU.indexOf('MaChung') + 1).getDisplayValue() : '';
    if (!o.MaChung && o.Loai === 'Nghĩa vụ') o.MaChung = ganChung_(p, o, docKC_(), true);
    ghiDong_(sh, 'KHOAN_THU', o, r || undefined);
    ghiNhatKy_(ss, p.email, (r ? 'Sửa' : 'Thêm') + ' khoản thu', o.MaKT + ' ' + ten + ' ' + nam);
    return { kt: docBang_(ss, 'KHOAN_THU') };
  });
}

function xoaKhoanThu(token, maKT) {
  const p = phien_(token);
  return voiKhoa_(() => {
    const ss = SpreadsheetApp.openById(p.sheetId);
    if (docThu_(ss, 'PHIEU_THU').some(x => x.MaKT === maKT && x.TrangThai !== 'Đã hủy')) throw new Error('Khoản này đã có phiếu thu, không xóa được. Có thể khóa khoản thu.');
    const sh = bangThu_(ss, 'KHOAN_THU'), r = timDong_(sh, maKT);
    if (!r) throw new Error('Không tìm thấy khoản thu.');
    const ten = sh.getRange(r, 3).getDisplayValue(), mc = String(sh.getRange(r, COT.KHOAN_THU.indexOf('MaChung') + 1).getDisplayValue() || '').replace(/\+$/, '');
    sh.deleteRow(r);
    if (mc) { const bo = boChung_(p.ma); if (bo.indexOf(mc) < 0) { bo.push(mc); ghiBoChung_(p.ma, bo); } }
    xoaDongTheo_(ss, 'BO_THU', 1, maKT);
    ghiNhatKy_(ss, p.email, 'Xóa khoản thu', maKT + ' ' + ten);
    return { kt: docBang_(ss, 'KHOAN_THU'), bt: docThu_(ss, 'BO_THU') };
  });
}

/* ===== KHOẢN NGHĨA VỤ DÙNG CHUNG CẢ XÃ =====
   Thôn nào tạo khoản "Nghĩa vụ" thì khoản đó được đưa vào danh sách chung (Sheet cấu hình, trang KHOAN_CHUNG)
   và tự chép sang các thôn khác khi mở Thu nộp. Mỗi thôn sửa riêng mức thu, % trích lại; xóa ở thôn nào thì thôn đó thôi. */
const KC_TRUONG = ['Ten', 'Loai', 'CachTinh', 'MucThu', 'TuoiTu', 'TuoiDen', 'TuoiDenNu', 'MienGiam', 'TyLeThon', 'NopVe', 'HanThu', 'GhiChu', 'DoiTuong', 'GiamCho', 'TyLeGiam', 'DieuKien'];
const KC_TD = ['Mã khoản chung', 'Năm', 'Tên khoản thu', 'Nội dung (JSON)', 'Mã thôn tạo', 'Thôn tạo', 'Người tạo', 'Ngày tạo', 'Trạng thái'];
function bangKC_() { return bangCfg_('KHOAN_CHUNG', KC_TD); }
function docKC_() {
  const sh = bangKC_(); if (sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, KC_TD.length).getDisplayValues().filter(r => r[0])
    .map(r => ({ MaChung: r[0], Nam: r[1], Ten: r[2], DuLieu: r[3], MaThon: r[4], TenThon: r[5], NguoiTao: r[6], NgayTao: r[7], TrangThai: r[8] }));
}
function khoaKT_(nam, ten) { return String(nam) + '|' + khongDau_(String(ten || '').replace(/^'/, '')).replace(/[^a-z0-9]+/g, ' ').trim(); }
function boChung_(ma) { try { const a = JSON.parse(PropertiesService.getScriptProperties().getProperty('KTBO_' + ma) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
function ghiBoChung_(ma, a) { PropertiesService.getScriptProperties().setProperty('KTBO_' + ma, JSON.stringify(a.slice(-300))); }
function namNay_() { return +Utilities.formatDate(new Date(), TZ, 'yyyy'); }
/** Gắn khoản nghĩa vụ của thôn vào danh sách chung (tạo mới nếu chưa có). moi: người dùng vừa tự thêm. */
function ganChung_(p, k, ds, moi) {
  if (+k.Nam < namNay_()) return '';
  const khoa = khoaKT_(k.Nam, k.Ten), cung = ds.filter(t => khoaKT_(t.Nam, t.Ten) === khoa);
  const con = cung.find(t => t.TrangThai !== 'Đã bỏ');
  if (con) { if (moi) { const bo = boChung_(p.ma), i = bo.indexOf(con.MaChung); if (i >= 0) { bo.splice(i, 1); ghiBoChung_(p.ma, bo); } } return con.MaChung; }
  if (cung.length && !moi) return ''; // quản trị đã bỏ khoản này khỏi danh sách chung
  const du = {}; KC_TRUONG.forEach(c => du[c] = k[c] == null ? '' : String(k[c]));
  const t = { MaChung: 'KC' + Date.now().toString(36).toUpperCase() + Math.floor(Math.random() * 1296).toString(36).toUpperCase(), Nam: String(k.Nam), Ten: String(k.Ten), DuLieu: JSON.stringify(du), MaThon: p.ma, TenThon: p.ten || p.ma, NguoiTao: p.email, NgayTao: bay_(), TrangThai: '' };
  const sh = bangKC_(); sh.appendRow(KC_TD.map((x, i) => [t.MaChung, t.Nam, t.Ten, t.DuLieu, t.MaThon, t.TenThon, t.NguoiTao, t.NgayTao, t.TrangThai][i]));
  ds.push(t);
  return t.MaChung;
}
function chepChung_(ss, p, t) {
  let du = {}; try { du = JSON.parse(t.DuLieu || '{}'); } catch (e) {}
  const o = {}; COT.KHOAN_THU.forEach(c => o[c] = '');
  KC_TRUONG.forEach(c => o[c] = du[c] == null ? '' : String(du[c]));
  Object.assign(o, { MaKT: maMoi_(p.ma, 'KT'), Nam: t.Nam, Ten: o.Ten || t.Ten, TrangThai: '', NgayCapNhat: bay_(), MaChung: t.MaChung + '+' });
  ghiDong_(bangThu_(ss, 'KHOAN_THU'), 'KHOAN_THU', o);
  return o;
}
/** Đồng bộ khoản chung khi thôn mở Thu nộp. */
function dongBoChung_(ss, p) {
  return voiKhoa_(() => {
    const sh = bangThu_(ss, 'KHOAN_THU'), kt = docBang_(ss, 'KHOAN_THU'), ds = docKC_(), bo = boChung_(p.ma), nn = namNay_();
    const iMC = COT.KHOAN_THU.indexOf('MaChung') + 1;
    // 1) khoản nghĩa vụ của thôn chưa gắn → gắn vào danh sách chung (công bố cho các thôn)
    kt.forEach(k => { if (k.MaChung || k.Loai !== 'Nghĩa vụ' || +k.Nam < nn) return;
      const mc = ganChung_(p, k, ds, false); if (!mc) return;
      const r = timDong_(sh, k.MaKT); if (r) { sh.getRange(r, iMC).setValue(mc); k.MaChung = mc; } });
    const daCo = {}, khoaCo = {};
    kt.forEach(k => { if (k.MaChung) daCo[k.MaChung.replace(/\+$/, '')] = 1; khoaCo[khoaKT_(k.Nam, k.Ten)] = 1; });
    // 2) khoản chung thôn chưa có, chưa từng xóa → chép sang
    ds.forEach(t => { if (t.TrangThai === 'Đã bỏ' || +t.Nam < nn || daCo[t.MaChung] || bo.indexOf(t.MaChung) >= 0 || khoaCo[khoaKT_(t.Nam, t.Ten)]) return;
      chepChung_(ss, p, t); daCo[t.MaChung] = 1; });
    // 3) quản trị đã bỏ khoản chung → bản chép tự động chưa dùng (chưa lập bộ thu, chưa thu) thì bỏ luôn
    const boTT = {}; ds.forEach(t => { if (t.TrangThai === 'Đã bỏ') boTT[t.MaChung] = 1; });
    const xoa = kt.filter(k => /\+$/.test(k.MaChung) && boTT[k.MaChung.replace(/\+$/, '')]);
    if (xoa.length) {
      const dung = {}; docThu_(ss, 'BO_THU').forEach(x => dung[x.MaKT] = 1); docThu_(ss, 'PHIEU_THU').forEach(x => { if (x.TrangThai !== 'Đã hủy') dung[x.MaKT] = 1; });
      xoa.filter(k => !dung[k.MaKT]).forEach(k => { const r = timDong_(sh, k.MaKT); if (r) sh.deleteRow(r); });
    }
  });
}
/** Thôn thêm lại một khoản chung đã xóa trước đó. */
function themKhoanChung(token, maChung) {
  const p = phien_(token);
  return voiKhoa_(() => {
    const t = docKC_().find(x => x.MaChung === maChung && x.TrangThai !== 'Đã bỏ');
    if (!t) throw new Error('Không tìm thấy khoản chung.');
    const ss = SpreadsheetApp.openById(p.sheetId);
    if (docThu_(ss, 'KHOAN_THU').some(k => String(k.MaChung).replace(/\+$/, '') === maChung || khoaKT_(k.Nam, k.Ten) === khoaKT_(t.Nam, t.Ten))) throw new Error('Thôn đã có khoản này.');
    const bo = boChung_(p.ma).filter(x => x !== maChung); ghiBoChung_(p.ma, bo);
    chepChung_(ss, p, t);
    ghiNhatKy_(ss, p.email, 'Thêm khoản chung', t.Ten + ' ' + t.Nam);
    return { kt: docBang_(ss, 'KHOAN_THU'), bo: bo };
  });
}
/** Quản trị bỏ một khoản khỏi danh sách chung. Thôn đã lập bộ thu, đã thu thì giữ; thôn chưa dùng thì tự bỏ. */
function xoaKhoanChung(token, maChung) {
  const p = phien_(token); laQTXa_(p);
  return voiKhoa_(() => {
    const sh = bangKC_(), r = timDong_(sh, maChung);
    if (!r) throw new Error('Không tìm thấy khoản chung.');
    sh.getRange(r, KC_TD.length).setValue('Đã bỏ');
    ghiNhatKy_(p.sheetId, p.email, 'Bỏ khoản chung xã', maChung + ' ' + sh.getRange(r, 3).getDisplayValue());
    return docKC_().filter(t => t.TrangThai !== 'Đã bỏ').map(t => ({ MaChung: t.MaChung, Nam: t.Nam, Ten: t.Ten, ThonTao: t.TenThon }));
  });
}

/* ===== QUẢN TRỊ: XÓA HÀNG LOẠT HỘ, XÓA TOÀN BỘ DỮ LIỆU MỘT THÔN ===== */
function laQTXa_(p) { if (p.vaiTro !== 'Cấp xã' && p.vaiTro !== 'Cán bộ xã') throw new Error('Chỉ quản trị cấp xã được làm việc này.'); }
/** Xóa mọi dòng mà cột (0-based) có giá trị nằm trong tập. */
function xoaDongTrong_(ss, ten, cot, tap) {
  const sh = ss.getSheetByName(ten);
  if (!sh || sh.getLastRow() < 2) return 0;
  const n = sh.getLastColumn(), v = sh.getRange(2, 1, sh.getLastRow() - 1, n).getValues();
  const giu = v.filter(r => !tap[String(r[cot])]);
  if (giu.length === v.length) return 0;
  sh.getRange(2, 1, v.length, n).clearContent();
  if (giu.length) sh.getRange(2, 1, giu.length, n).setValues(giu);
  return v.length - giu.length;
}
/** Xóa nhiều hộ cùng lúc, kèm nhân khẩu và các bản ghi theo hộ (giữ phiếu thu, tiền nộp đã ghi). */
function xoaHangLoatHo(token, ds) {
  const p = phien_(token); laQTXa_(p);
  if (!Array.isArray(ds) || !ds.length) throw new Error('Chưa chọn hộ nào.');
  if (ds.length > 5000) throw new Error('Quá nhiều hộ.');
  const tap = {}; ds.forEach(m => { if (m) tap[String(m)] = 1; });
  return voiKhoa_(() => {
    const tenBK = saoLuuTruoc_(p.sheetId, 'Truoc khi xoa hang loat', p.ten);
    const ss = SpreadsheetApp.openById(p.sheetId);
    const soHo = xoaDongTrong_(ss, 'HO_GIA_DINH', 0, tap), soNK = xoaDongTrong_(ss, 'NHAN_KHAU', 1, tap);
    [['BO_THU', 2], ['CHAN_NUOI', 1], ['DAT_5', 1], ['HO_TRO', 1], ['QUA_TANG', 3], ['GDVH', 2]].forEach(x => xoaDongTrong_(ss, x[0], x[1], tap));
    ghiNhatKy_(ss, p.email, 'Xóa hàng loạt (quản trị)', soHo + ' hộ, ' + soNK + ' nhân khẩu');
    return { soHo: soHo, soNK: soNK, tenBK: tenBK };
  });
}
/** Chép cả sổ của thôn vào thư mục Backup trước khi xóa; trả về tên bản sao. */
function saoLuuTruoc_(sheetId, nhan, ten) {
  const goc = layThuMuc_(), it = goc.getFoldersByName('Backup'), bk = it.hasNext() ? it.next() : goc.createFolder('Backup');
  const tenBK = nhan + ' ' + Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH.mm') + ' - ' + ten;
  DriveApp.getFileById(sheetId).makeCopy(tenBK, bk);
  return tenBK;
}
const BANG_THON_XOA = ['HO_GIA_DINH', 'NHAN_KHAU', 'BIEN_DONG', 'CAU_LAO_DONG', 'CHAN_NUOI', 'GDVH', 'QUA_TANG', 'DAT_5', 'NOP_DAT', 'HO_TRO', 'KHOAN_THU', 'BO_THU', 'PHIEU_THU', 'NOP_TREN'];
/** Xóa sạch dữ liệu một thôn (chỉ quản trị cấp xã). Sao lưu cả file vào thư mục Backup trước khi xóa. */
function xoaDuLieuThon(token, ma, tenGo) {
  const p = phien_(token);
  if (p.tk || p.vaiTro !== 'Cấp xã') throw new Error('Chỉ quản trị cấp xã được xóa dữ liệu của cả thôn.');
  const t = cauHinh_().thon[ma];
  if (!t || !t.sheetId) throw new Error('Không tìm thấy thôn.');
  if (khoaKT_('', tenGo) !== khoaKT_('', t.ten)) throw new Error('Gõ đúng tên thôn “' + t.ten + '” để xác nhận.');
  return voiKhoa_(() => {
    const tenBK = saoLuuTruoc_(t.sheetId, 'Truoc khi xoa', t.ten);
    const ss = SpreadsheetApp.openById(t.sheetId), dem = {};
    BANG_THON_XOA.forEach(ten => { const sh = ss.getSheetByName(ten);
      if (sh && sh.getLastRow() > 1) { dem[ten] = sh.getLastRow() - 1; sh.getRange(2, 1, sh.getLastRow() - 1, sh.getLastColumn()).clearContent(); } });
    PropertiesService.getScriptProperties().deleteProperty('KTBO_' + ma);
    ghiNhatKy_(ss, p.email, 'Xóa toàn bộ dữ liệu thôn (quản trị)', 'Bản sao lưu: ' + tenBK);
    return { tenBK: tenBK, soHo: dem.HO_GIA_DINH || 0, soNK: dem.NHAN_KHAU || 0 };
  });
}

/** Xóa mọi dòng có cột (chỉ số 0-based) bằng giá trị. */
function xoaDongTheo_(ss, ten, cot, gt) {
  const sh = ss.getSheetByName(ten);
  if (!sh || sh.getLastRow() < 2) return 0;
  const n = COT[ten].length, v = sh.getRange(2, 1, sh.getLastRow() - 1, n).getValues();
  const giu = v.filter(r => String(r[cot]) !== String(gt));
  if (giu.length === v.length) return 0;
  sh.getRange(2, 1, v.length, n).clearContent();
  if (giu.length) sh.getRange(2, 1, giu.length, n).setValues(giu);
  return v.length - giu.length;
}

/** Lập / cập nhật bộ thu của 1 khoản: ghi đè theo (khoản, hộ). xoaThieu: bỏ hộ không còn trong ds (nếu hộ đó chưa nộp). */
function lapBoThu(token, maKT, ds, xoaThieu) {
  const p = phien_(token);
  if (!Array.isArray(ds)) throw new Error('Dữ liệu bộ thu không hợp lệ.');
  if (ds.length > 5000) throw new Error('Quá nhiều dòng.');
  return voiKhoa_(() => {
    const ss = SpreadsheetApp.openById(p.sheetId);
    const kt = docThu_(ss, 'KHOAN_THU').find(x => x.MaKT === maKT);
    if (!kt) throw new Error('Không tìm thấy khoản thu.');
    if (kt.TrangThai === 'Đã khóa') throw new Error('Khoản thu đã khóa.');
    const hoCo = {}; docBang_(ss, 'HO_GIA_DINH').forEach(h => hoCo[h.MaHo] = h);
    const daNop = {}; docThu_(ss, 'PHIEU_THU').forEach(x => { if (x.MaKT === maKT && x.TrangThai !== 'Đã hủy') daNop[x.MaHo] = 1; });
    const sh = bangThu_(ss, 'BO_THU'), C = COT.BO_THU, n = C.length;
    const v = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, n).getValues() : [];
    const viTri = {}; v.forEach((r, i) => { if (r[1] === maKT) viTri[r[2]] = i; });
    const coTrongDs = {}, bay = bay_(); let moi = 0, sua = 0, bo = 0;
    ds.forEach(d => {
      const h = hoCo[d && d.MaHo]; if (!h) return;
      coTrongDs[h.MaHo] = 1;
      const o = { MaKT: maKT, MaHo: h.MaHo, ChuHo: h.ChuHo, ToXom: h.ToXom,
        SoNguoi: String(Math.max(0, Math.min(99, parseInt(d.SoNguoi, 10) || 0))), SoMien: String(Math.max(0, Math.min(99, parseInt(d.SoMien, 10) || 0))),
        DieuChinh: String((String(d.DieuChinh || '').trim().charAt(0) === '-' ? -1 : 1) * soTien_(String(d.DieuChinh || '').replace('-', ''), 'Điều chỉnh')),
        PhaiThu: String(soTien_(d.PhaiThu, 'Phải thu')), ChiTiet: sach_(d.ChiTiet).slice(0, 2000), GhiChu: sach_(d.GhiChu).slice(0, 300), Tay: d.Tay ? 'x' : '', NgayLap: bay };
      const i = viTri[h.MaHo];
      if (i == null) { o.MaBT = maKT + '-' + h.MaHo; v.push(C.map(c => o[c] == null ? '' : o[c])); viTri[h.MaHo] = v.length - 1; moi++; }
      else { o.MaBT = v[i][0]; v[i] = C.map(c => o[c] == null ? '' : o[c]); sua++; }
    });
    let out = v;
    if (xoaThieu) {
      out = v.filter(r => { if (r[1] !== maKT || coTrongDs[r[2]] || daNop[r[2]]) return true; bo++; return false; });
      if (out.length < v.length) sh.getRange(2, 1, v.length, n).clearContent();
    }
    if (out.length) { damBaoDong_(sh, out.length + 1, n); sh.getRange(2, 1, out.length, n).setValues(out); }
    ghiNhatKy_(ss, p.email, 'Lập bộ thu ' + kt.Ten + ' ' + kt.Nam, moi + ' mới, ' + sua + ' cập nhật' + (bo ? ', bỏ ' + bo : ''));
    return { bt: docBang_(ss, 'BO_THU') };
  });
}

/** Ghi một lần thu (một hộ, một hoặc nhiều khoản) → một số phiếu. */
function ghiThu(token, d) {
  const p = phien_(token);
  d = d || {};
  const cac = (Array.isArray(d.cac) ? d.cac : []).map(c => ({ MaKT: String(c.MaKT || ''), SoTien: soTien_(c.SoTien) })).filter(c => c.SoTien > 0);
  if (!cac.length) throw new Error('Chưa nhập số tiền thu.');
  if (cac.length > 30) throw new Error('Quá nhiều khoản trong một phiếu.');
  const ht = THU_HT.indexOf(d.HinhThuc) >= 0 ? d.HinhThuc : 'Tiền mặt';
  const ngay = ngayVN_(d.Ngay, 'Ngày thu') || Utilities.formatDate(new Date(), TZ, 'dd/MM/yyyy');
  return voiKhoa_(() => {
    const ss = SpreadsheetApp.openById(p.sheetId);
    const h = docBang_(ss, 'HO_GIA_DINH').find(x => x.MaHo === d.MaHo);
    if (!h) throw new Error('Không tìm thấy hộ.');
    const kts = {}; docThu_(ss, 'KHOAN_THU').forEach(k => kts[k.MaKT] = k);
    cac.forEach(c => { const k = kts[c.MaKT]; if (!k) throw new Error('Khoản thu không tồn tại.'); if (k.TrangThai === 'Đã khóa') throw new Error('Khoản "' + k.Ten + '" đã khóa.'); });
    const nam = ngay.split('/')[2], sh = bangThu_(ss, 'PHIEU_THU');
    const pr = PropertiesService.getScriptProperties(), kDem = 'DEM_PT_' + p.ma + '_' + nam, so = Number(pr.getProperty(kDem) || 0) + 1;
    pr.setProperty(kDem, String(so));
    const soPhieu = String(so).padStart(4, '0') + '/' + nam;
    const bay = bay_(), rows = [];
    cac.forEach((c, i) => {
      const o = { MaPT: p.ma + '-' + nam + '-' + soPhieu.slice(0, 4) + '-' + (i + 1), SoPhieu: soPhieu, Ngay: ngay, MaKT: c.MaKT, TenKT: kts[c.MaKT].Ten, MaHo: h.MaHo, ChuHo: h.ChuHo, ToXom: h.ToXom,
        SoTien: String(c.SoTien), HinhThuc: ht, NguoiNop: sach_(d.NguoiNop || h.ChuHo).slice(0, 100), NguoiThu: sach_(d.NguoiThu).slice(0, 100), GhiChu: sach_(d.GhiChu).slice(0, 300), TrangThai: '', NgayTao: bay, NguoiGhi: p.email };
      rows.push(COT.PHIEU_THU.map(k => o[k] == null ? '' : o[k]));
    });
    const r = sh.getLastRow() + 1;
    damBaoDong_(sh, r + rows.length, COT.PHIEU_THU.length);
    sh.getRange(r, 1, rows.length, COT.PHIEU_THU.length).setValues(rows);
    ghiNhatKy_(ss, p.email, 'Ghi thu ' + soPhieu, h.ChuHo + ': ' + cac.map(c => kts[c.MaKT].Ten + ' ' + c.SoTien).join('; '));
    return { soPhieu: soPhieu, pt: docBang_(ss, 'PHIEU_THU') };
  });
}

function huyPhieuThu(token, soPhieu, lyDo) {
  const p = phien_(token);
  lyDo = sach_(lyDo).slice(0, 200);
  if (!lyDo) throw new Error('Cần ghi lý do hủy phiếu.');
  return voiKhoa_(() => {
    const ss = SpreadsheetApp.openById(p.sheetId), sh = bangThu_(ss, 'PHIEU_THU'), C = COT.PHIEU_THU, n = C.length;
    if (sh.getLastRow() < 2) throw new Error('Không có phiếu.');
    const v = sh.getRange(2, 1, sh.getLastRow() - 1, n).getValues(), iSo = C.indexOf('SoPhieu'), iTT = C.indexOf('TrangThai'), iGC = C.indexOf('GhiChu');
    let dem = 0;
    v.forEach(r => { if (String(r[iSo]) === String(soPhieu) && r[iTT] !== 'Đã hủy') { r[iTT] = 'Đã hủy'; r[iGC] = (r[iGC] ? r[iGC] + ' | ' : '') + 'Hủy: ' + lyDo; dem++; } });
    if (!dem) throw new Error('Không tìm thấy phiếu hoặc phiếu đã hủy.');
    sh.getRange(2, 1, v.length, n).setValues(v);
    ghiNhatKy_(ss, p.email, 'Hủy phiếu thu ' + soPhieu, lyDo);
    return { pt: docBang_(ss, 'PHIEU_THU') };
  });
}

function ghiNopTren(token, d) {
  const p = phien_(token);
  d = d || {};
  const o = { Ngay: ngayVN_(d.Ngay, 'Ngày nộp') || Utilities.formatDate(new Date(), TZ, 'dd/MM/yyyy'), MaKT: String(d.MaKT || ''),
    SoTienThu: String(soTien_(d.SoTienThu, 'Số tiền đã thu')), TrichThon: String(soTien_(d.TrichThon, 'Tiền trích lại thôn')), NopXa: String(soTien_(d.NopXa, 'Số tiền nộp')),
    NguoiNop: sach_(d.NguoiNop).slice(0, 100), NguoiNhan: sach_(d.NguoiNhan).slice(0, 100), ChungTu: sach_(d.ChungTu).slice(0, 100), GhiChu: sach_(d.GhiChu).slice(0, 300), TrangThai: '', NgayTao: bay_() };
  if (!Number(o.NopXa)) throw new Error('Chưa nhập số tiền nộp.');
  return voiKhoa_(() => {
    const ss = SpreadsheetApp.openById(p.sheetId);
    const kt = docThu_(ss, 'KHOAN_THU').find(x => x.MaKT === o.MaKT);
    if (!kt) throw new Error('Chọn khoản thu.');
    o.TenKT = kt.Ten; o.MaNT = maMoi_(p.ma, 'NT');
    ghiDong_(bangThu_(ss, 'NOP_TREN'), 'NOP_TREN', o);
    ghiNhatKy_(ss, p.email, 'Nộp về ' + (kt.NopVe || 'xã'), kt.Ten + ': nộp ' + o.NopXa + ', trích thôn ' + o.TrichThon);
    return { nt: docBang_(ss, 'NOP_TREN') };
  });
}

/** Tích hàng loạt người "đã nộp quỹ tại cơ quan, đơn vị". ds: [[MaNK, true/false]] */
function luuNopNoiKhac(token, quy, ds) {
  const p = phien_(token);
  quy = String(quy || '').trim();
  if (DANH_MUC.NopNoiKhac.indexOf(quy) < 0) throw new Error('Tên quỹ không hợp lệ.');
  if (!Array.isArray(ds) || ds.length > 5000) throw new Error('Danh sách không hợp lệ.');
  const dat = {}; ds.forEach(x => { if (Array.isArray(x)) dat[String(x[0])] = !!x[1]; });
  return voiKhoa_(() => {
    const ss = SpreadsheetApp.openById(p.sheetId), sh = ss.getSheetByName('NHAN_KHAU'); damBaoTieuDe_(sh, 'NHAN_KHAU');
    const n = sh.getLastRow() - 1; if (n < 1) return { n: 0 };
    const c = COT.NHAN_KHAU.indexOf('NopNoiKhac') + 1, ma = sh.getRange(2, 1, n, 1).getDisplayValues(), v = sh.getRange(2, c, n, 1).getDisplayValues();
    let dem = 0;
    for (let i = 0; i < n; i++) {
      const k = ma[i][0]; if (!(k in dat)) continue;
      const ds2 = String(v[i][0] || '').split(',').map(x => x.trim()).filter(Boolean), co = ds2.indexOf(quy) >= 0;
      if (dat[k] && !co) { ds2.push(quy); dem++; } else if (!dat[k] && co) { ds2.splice(ds2.indexOf(quy), 1); dem++; } else continue;
      v[i][0] = ds2.join(', ');
    }
    sh.getRange(2, c, n, 1).setValues(v);
    ghiNhatKy_(ss, p.email, 'Cập nhật đã nộp tại cơ quan: ' + quy, dem + ' người');
    return { n: dem };
  });
}

function huyNopTren(token, maNT, lyDo) {
  const p = phien_(token);
  lyDo = sach_(lyDo).slice(0, 200);
  if (!lyDo) throw new Error('Cần ghi lý do.');
  return voiKhoa_(() => {
    const ss = SpreadsheetApp.openById(p.sheetId), sh = bangThu_(ss, 'NOP_TREN'), r = timDong_(sh, maNT);
    if (!r) throw new Error('Không tìm thấy lần nộp.');
    const C = COT.NOP_TREN;
    sh.getRange(r, C.indexOf('TrangThai') + 1).setValue('Đã hủy');
    const g = sh.getRange(r, C.indexOf('GhiChu') + 1); g.setValue((g.getDisplayValue() ? g.getDisplayValue() + ' | ' : '') + 'Hủy: ' + lyDo);
    ghiNhatKy_(ss, p.email, 'Hủy lần nộp ' + maNT, lyDo);
    return { nt: docBang_(ss, 'NOP_TREN') };
  });
}

/* ===================== GIA ĐÌNH VĂN HÓA (theo năm) ===================== */
/** Lưu hàng loạt kết quả GĐVH của một năm. Mỗi hộ một dòng (khóa: Năm + Mã hộ). Kết quả, 3 năm tính ở máy, kiểm tra lại ở đây. */
function luuGDVH(token, nam, ds) {
  const p = phien_(token);
  nam = String(nam || '').trim();
  if (!/^20\d\d$/.test(nam)) throw new Error('Năm không hợp lệ.');
  if (!Array.isArray(ds) || !ds.length) return { n: 0 };
  if (ds.length > 3000) throw new Error('Quá nhiều dòng trong một lần lưu.');
  const diem = v => { v = String(v == null ? '' : v).trim().replace(',', '.'); if (v === '') return ''; const n = Number(v); if (!(n >= 0 && n <= 110)) throw new Error('Điểm phải từ 0 đến 110.'); return String(Math.round(n * 10) / 10); };
  return voiKhoa_(() => {
    const ss = SpreadsheetApp.openById(p.sheetId), sh = bang_(ss, 'GDVH'); damBaoTieuDe_(sh, 'GDVH');
    const C = COT.GDVH, n = C.length, v = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, n).getValues() : [], viTri = {};
    v.forEach((r, i) => viTri[r[1] + '|' + r[2]] = i);
    const hoCo = {}; docBang_(ss, 'HO_GIA_DINH').forEach(h => hoCo[h.MaHo] = h);
    let moi = 0, sua = 0; const bay = bay_();
    ds.forEach(d => {
      const h = hoCo[d && d.MaHo]; if (!h) return;
      const o = { Nam: nam, MaHo: h.MaHo, ChuHo: h.ChuHo, ToXom: h.ToXom, TuCham: diem(d.TuCham), DiemHop: diem(d.DiemHop), KhongXet: d.KhongXet ? 'x' : '',
        LyDo: sach_(d.LyDo).slice(0, 300), Dat3Nam: d.Dat3Nam ? 'x' : '', DeNghiGK: d.DeNghiGK ? 'x' : '', BieuQuyet: sach_(d.BieuQuyet).slice(0, 10), GhiChu: sach_(d.GhiChu).slice(0, 300), NgayCapNhat: bay };
      const dc = o.DiemHop !== '' ? Number(o.DiemHop) : (o.TuCham !== '' ? Number(o.TuCham) : null);
      o.KetQua = o.KhongXet ? 'Không xét' : dc == null ? '' : (dc >= 90 ? 'Đạt' : 'Không đạt');
      if (d.KetQuaCu && !o.TuCham && !o.DiemHop && !o.KhongXet) o.KetQua = d.KetQuaCu === 'Đạt' ? 'Đạt' : 'Không đạt';// nhập kết quả năm cũ
      const k = nam + '|' + h.MaHo, i = viTri[k];
      if (i == null) { o.MaGD = nam + '-' + h.MaHo; v.push(C.map(c => o[c] == null ? '' : o[c])); viTri[k] = v.length - 1; moi++; }
      else { o.MaGD = v[i][0] || nam + '-' + h.MaHo; v[i] = C.map(c => o[c] == null ? '' : o[c]); sua++; }
    });
    if (v.length) sh.getRange(2, 1, v.length, n).setValues(v);
    ghiNhatKy_(ss, p.email, 'Lưu GĐVH ' + nam, moi + ' mới, ' + sua + ' sửa');
    return { n: moi + sua, gdvh: docBang_(ss, 'GDVH') };
  });
}

function coAI(token) { phien_(token); return !!PropertiesService.getScriptProperties().getProperty('GEMINI_KEY'); }

// Gọi Gemini, tự chuyển sang mô hình miễn phí còn hoạt động khi mô hình đang cài đã bị Google ngừng (lỗi 404).
const AI_DU_PHONG = ['gemini-3.6-flash', 'gemini-3.8-flash', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'];
function guiGemini_(body) {
  const props = PropertiesService.getScriptProperties();
  const key = props.getProperty('GEMINI_KEY');
  if (!key) throw new Error('Chưa cài khóa AI. Quản trị điền "Khóa Gemini API" trong file cấu hình (trang QUAN_TRI).');
  const ds = [], them = m => { m = String(m || '').trim(); if (m && ds.indexOf(m) < 0) ds.push(m); };
  them(props.getProperty('GEMINI_MODEL_OK')); them(props.getProperty('GEMINI_MODEL')); AI_DU_PHONG.forEach(them);
  let res, loiDau = null;
  for (const m of ds) {
    res = UrlFetchApp.fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(m) + ':generateContent', {
      method: 'post', contentType: 'application/json', muteHttpExceptions: true, headers: { 'x-goog-api-key': key },
      payload: JSON.stringify(body)
    });
    const c = res.getResponseCode();
    if (c < 400) { props.setProperty('GEMINI_MODEL_OK', m); return res; }
    if (c !== 404 && c !== 429 && c < 500) return res; // lỗi khóa hoặc yêu cầu: đổi mô hình không giúp được
    if (c !== 404 && !loiDau) loiDau = res;
  }
  return loiDau || res;
}

function goiAI_(prompt) {
  const res = guiGemini_({ contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.1, responseMimeType: 'application/json' } });
  const code = res.getResponseCode();
  if (code === 429) throw new Error('AI đang quá tải hoặc hết lượt miễn phí, thử lại sau 1 phút.');
  if (code >= 500) throw new Error('AI của Google đang bận, bác thử lại sau 1 phút.');
  if (code >= 400) throw new Error('AI báo lỗi ' + code + '. Kiểm tra khóa / tên mô hình trong file cấu hình.');
  const j = JSON.parse(res.getContentText());
  const t = (((j.candidates || [])[0] || {}).content || {}).parts;
  if (!t || !t[0]) throw new Error('AI không trả lời, thử lại.');
  const s = t[0].text.replace(/^```(json)?|```$/g, '').trim();
  return JSON.parse(s);
}

// Che số CCCD/CMND (9 hoặc 12 số) trước khi gửi AI; số điện thoại 10 số giữ nguyên.
function cheSoGiayTo_(s) { return String(s).replace(/(^|\D)(\d{12}|\d{9})(?!\d)/g, '$1[CCCD]'); }

/** AI nhận diện cột của file Excel. Chỉ nhận vài dòng đầu (đã che CCCD). */
function aiGhepCot(token, dongDau) {
  phien_(token);
  const mau = (dongDau || []).slice(0, 10).map((r, i) => i + ': ' + JSON.stringify((r || []).slice(0, 40).map(x => cheSoGiayTo_(String(x).slice(0, 40)))));
  const prompt = 'Bạn là trợ lý nhập liệu dân cư cấp thôn ở Việt Nam. Dưới đây là các dòng đầu của một bảng Excel (mỗi dòng là mảng ô, chỉ số cột bắt đầu từ 0):\n' +
    mau.join('\n') +
    '\n\nHãy xác định:\n- "dongTieuDe": chỉ số dòng tiêu đề cuối cùng (dòng ngay trên dữ liệu đầu tiên).\n' +
    '- "cot": với mỗi trường sau, cho chỉ số cột chứa dữ liệu đó, hoặc -1 nếu không có: HoTen, NgaySinh (ngày sinh hoặc năm sinh chung một cột), ' +
    'NamSinhNam và NamSinhNu (khi bảng tách 2 cột năm sinh theo Nam/Nữ), GioiTinh, QuanHe (quan hệ với chủ hộ), CCCD (căn cước/CMND/số định danh), ' +
    'DienThoai, ToXom (tổ/xóm), DiaChi, ChuHo (cột ghi tên chủ hộ), MaHo (mã hộ / số hộ / số sổ / STT hộ), DanToc, TonGiao, NgheNghiep, GhiChu.\n' +
    '- "cachNhomHo": "theo_ma_ho" nếu có cột MaHo dùng để gom người cùng hộ; "theo_ten_chu_ho" nếu chỉ có cột tên chủ hộ; "tuan_tu" nếu các thành viên nằm liền dưới dòng có quan hệ "Chủ hộ".\n' +
    '- "nhanXet": 1 câu tiếng Việt ngắn mô tả cấu trúc bảng.\n' +
    'Chỉ trả JSON đúng dạng {"dongTieuDe":0,"cot":{...},"cachNhomHo":"...","nhanXet":"..."}.';
  return goiAI_(prompt);
}

/** AI tách đoạn mô tả hộ gia đình (gõ hoặc đọc giọng nói) thành phiếu. */
function aiNhapNhanh(token, vanBan) {
  phien_(token);
  vanBan = cheSoGiayTo_(String(vanBan || '').slice(0, 4000));
  const dm = DANH_MUC;
  const prompt = 'Tách đoạn mô tả hộ gia đình sau thành dữ liệu có cấu trúc. Không bịa thông tin không có trong đoạn văn.\n' +
    'Đoạn văn: """' + vanBan + '"""\n\n' +
    'Trả JSON: {"ho":{"ChuHo":"","ToXom":"","DiaChi":"","DienThoai":"","DienHo":""},"tv":[{"HoTen":"","NgaySinh":"","GioiTinh":"","QuanHe":"","NgheNghiep":"","DienThoai":"","DangVien":"","DoiTuongCS":"","TinhTrang":"","GhiChu":""}]}\n' +
    'Quy tắc: HoTen viết hoa chữ cái đầu mỗi từ, đủ họ (con thường mang họ cha nếu đoạn văn chỉ ghi tên). NgaySinh dạng dd/MM/yyyy hoặc chỉ năm yyyy; nếu ghi "x tuổi" thì đổi thành năm sinh = ' + new Date().getFullYear() + ' - x. ' +
    'Chủ hộ cũng phải có trong tv với QuanHe "Chủ hộ". GioiTinh chọn trong ' + JSON.stringify(dm.GioiTinh) + ' (suy từ "ông/bà/vợ/chồng/con trai/con gái" hoặc tên đệm Văn/Thị). ' +
    'QuanHe chọn trong ' + JSON.stringify(dm.QuanHe) + '. DienHo chọn trong ' + JSON.stringify(dm.DienHo) + ' hoặc để trống. ' +
    'TinhTrang chọn trong ' + JSON.stringify(dm.TinhTrang) + ' (ví dụ "đi làm xa" → "Tạm vắng"). DangVien là "Có" hoặc "". ' +
    'DoiTuongCS: các giá trị trong ' + JSON.stringify(dm.DoiTuongCS) + ' cách nhau dấu phẩy, hoặc "". Thông tin khác ghi vào GhiChu.';
  const kq = goiAI_(prompt);
  if (!kq || !kq.ho || !Array.isArray(kq.tv)) throw new Error('AI trả về không đúng dạng, thử diễn đạt lại.');
  return kq;
}


/* ===================== BẢN MÃ NGUỒN MỞ: CÀI ĐẶT & CẤU HÌNH ĐƠN VỊ ===================== */

/** Công khai: thông tin hiển thị (tên app, đơn vị, logo…) – không chứa Gmail, PIN, khóa AI. */
function thongTinDonVi() {
  const props = PropertiesService.getScriptProperties();
  const daCai = !!props.getProperty('DA_CAI');
  let dv = {};
  try { dv = cauHinh_().dv || {}; } catch (e) {}
  const o = { daCai: daCai, chuaBuoc1: !props.getProperty('CFG_ID'), tacGia: TAC_GIA };
  ['tenApp', 'loai', 'ten', 'tinh', 'hotline', 'nguoiHoTro', 'logo', 'kinhTuyen', 'tam', 'canCuGDVH', 'nhung'].forEach(k => o[k] = dv[k] || '');
  if (!o.tenApp) o.tenApp = APP_NAME_MAC_DINH;
  if (!o.loai) o.loai = 'xã';
  o.coRanhGioi = !!props.getProperty('RG_ID');
  return o;
}

function kiemDV_(d) {
  d = d || {};
  const s = (v, n) => String(v == null ? '' : v).replace(/[<>]/g, '').trim().slice(0, n);
  const o = {
    tenApp: s(d.tenApp, 80) || APP_NAME_MAC_DINH, loai: s(d.loai, 20).toLowerCase() || 'xã', ten: s(d.ten, 60), tinh: s(d.tinh, 80),
    hotline: s(d.hotline, 30), nguoiHoTro: s(d.nguoiHoTro, 80), kinhTuyen: s(d.kinhTuyen, 12), tam: s(d.tam, 40),
    canCuGDVH: String(d.canCuGDVH || '').replace(/[<>]/g, '').slice(0, 3000), nhung: s(d.nhung, 200)
  };
  if (['xã', 'phường', 'đặc khu', 'thị trấn'].indexOf(o.loai) < 0) throw new Error('Cấp đơn vị phải là xã, phường, đặc khu hoặc thị trấn.');
  if (!o.ten) throw new Error('Nhập tên đơn vị.');
  if (o.kinhTuyen && !/^1\d{2}(\.\d+)?$/.test(o.kinhTuyen)) throw new Error('Kinh tuyến trục không hợp lệ (VD: 107.75).');
  if (o.tam && !/^-?\d+(\.\d+)?\s*,\s*-?\d+(\.\d+)?$/.test(o.tam)) throw new Error('Tâm bản đồ phải dạng "vĩ độ, kinh độ".');
  if (o.nhung && !/^https:\/\/[^\s"']+$/.test(o.nhung)) throw new Error('Link bản đồ riêng phải bắt đầu bằng https://');
  if (d.logo !== undefined) {
    const lg = String(d.logo || '');
    if (lg && (!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(lg) || lg.length > 45000)) throw new Error('Logo phải là ảnh PNG/JPG nhỏ (tối đa ~30KB).');
    o.logo = lg;
  }
  return o;
}

function ghiDonVi_(ss, o) {
  const sh = ss.getSheetByName('DON_VI') || taoSheetDonVi_(ss), v = sh.getDataRange().getValues();
  Object.keys(o).forEach(k => {
    let r = v.findIndex(x => x[0] === k);
    if (r < 0) { sh.appendRow([k, k, '']); r = sh.getLastRow() - 1; v.push([k, k, '']); }
    sh.getRange(r + 1, 3).setNumberFormat('@').setValue(o[k]);
  });
}

function maThonTuTen_(ten, daCo) {
  const b = String(ten).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toUpperCase();
  const so = (b.match(/\d+/) || [''])[0];
  let m = b.replace(/[^A-Z ]/g, ' ').trim().split(/\s+/).filter(Boolean).map(w => w[0]).join('').slice(0, 4) + so;
  if (!m) m = 'T';
  let k = m, i = 2;
  while (daCo[k]) k = m + (i++);
  daCo[k] = 1;
  return k;
}

/** Công khai nhưng phải có MÃ CÀI ĐẶT (sinh khi chủ dự án chạy batDauCaiDat). Gọi lặp lại tới khi conLai = 0. */
function caiDatLanDau(maCaiDat, d) {
  gioiHan_('CAI_DAT', 30, 3600);
  const props = PropertiesService.getScriptProperties();
  if (props.getProperty('DA_CAI')) throw new Error('Hệ thống đã được cài đặt. Đăng nhập bằng tài khoản quản trị để sửa cấu hình.');
  const ma = props.getProperty('MA_CAI_DAT');
  if (!ma) throw new Error('Chưa chạy bước 1 (hàm batDauCaiDat) trong Apps Script.');
  if (String(maCaiDat || '').trim().toUpperCase() !== ma) { Utilities.sleep(1500); throw new Error('Mã cài đặt không đúng.'); }
  return voiKhoa_(() => {
    const ss = SpreadsheetApp.openById(props.getProperty('CFG_ID'));
    const shT = ss.getSheetByName('THON'), shQ = ss.getSheetByName('QUAN_TRI');
    if (!props.getProperty('CAI_CAU_HINH')) {
      const dv = kiemDV_(d);
      const gm = tachGmail_(d.gmailQuanTri);
      if (!gm.length) throw new Error('Nhập Gmail quản trị.');
      const ds = (Array.isArray(d.thon) ? d.thon : []).map(t => ({ ten: String(t.ten || '').replace(/[<>]/g, '').trim().slice(0, 60), dauMoi: String(t.dauMoi || '').replace(/[<>]/g, '').trim().slice(0, 60) })).filter(t => t.ten);
      if (!ds.length) throw new Error('Nhập ít nhất 1 thôn / tổ dân phố.');
      if (ds.length > 300) throw new Error('Tối đa 300 thôn / tổ dân phố.');
      const daCo = {}, trung = {};
      ds.forEach(t => { const k = t.ten.toLowerCase(); if (trung[k]) throw new Error('Trùng tên thôn: ' + t.ten); trung[k] = 1; });
      if (shT.getLastRow() > 1) shT.getRange(2, 1, shT.getLastRow() - 1, 7).clearContent();
      shT.getRange(2, 1, ds.length, 5).setValues(ds.map(t => [maThonTuTen_(t.ten, daCo), t.ten, t.dauMoi, '', taoPin_()]));
      shQ.getRange('B2').setValue(gm.join(', '));
      shQ.getRange('B3').setNumberFormat('@').setValue(taoPin_());
      if (d.geminiKey !== undefined) shQ.getRange('B4').setValue(String(d.geminiKey || '').trim().slice(0, 200));
      ghiDonVi_(ss, dv);
      SpreadsheetApp.flush();
      props.setProperty('CAI_CAU_HINH', '1');
    }
    // Tạo Sheet từng thôn, dừng trước 4 phút để không quá thời gian chờ
    const bd = Date.now(), v = shT.getDataRange().getDisplayValues();
    let conLai = 0;
    for (let i = 1; i < v.length; i++) {
      if (!v[i][0] || v[i][5]) continue;
      if (Date.now() - bd > 240000) { conLai++; continue; }
      taoSheetThon_(v[i][0]);
    }
    capNhatCauHinh();
    const tong = v.length - 1;
    if (conLai) return { conLai: conLai, tong: tong };
    props.setProperty('DA_CAI', new Date().toISOString());
    props.deleteProperty('MA_CAI_DAT');
    const cfg = cauHinh_();
    return {
      conLai: 0, tong: tong, linkCauHinh: ss.getUrl(), gmailQuanTri: cfg.gmailXa, pinQuanTri: cfg.pinXa,
      thon: Object.keys(cfg.thon).map(k => ({ ma: k, ten: cfg.thon[k].ten, pin: cfg.thon[k].pin }))
    };
  });
}

function chiQuanTri_(token) {
  const p = phien_(token), cfg = cauHinh_();
  if (p.vaiTro !== 'Cấp xã' || cfg.gmailXa.indexOf(p.email) < 0) throw new Error('Chỉ quản trị cấp xã được thực hiện.');
  return p;
}

/** Quản trị sửa thông tin đơn vị (tên app, logo, hotline, căn cứ GĐVH…). */
function luuDonVi(token, d) {
  chiQuanTri_(token);
  const o = kiemDV_(d);
  voiKhoa_(() => { ghiDonVi_(SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('CFG_ID')), o); capNhatCauHinh(); });
  return thongTinDonVi();
}

/** Quản trị tải ranh giới (đã chuyển sang dạng {xa, ranhThon, tenThon, ranhCu}) – lưu thành tệp trên Drive. */
function luuRanhGioi(token, s) {
  chiQuanTri_(token);
  s = String(s || '');
  if (s.length > 4000000) throw new Error('Tệp ranh giới quá lớn (tối đa ~4MB).');
  const props = PropertiesService.getScriptProperties();
  if (!s) { const id0 = props.getProperty('RG_ID'); if (id0) { try { DriveApp.getFileById(id0).setTrashed(true); } catch (e) {} } props.deleteProperty('RG_ID'); return { xoa: true }; }
  let o;
  try { o = JSON.parse(s); } catch (e) { throw new Error('Dữ liệu ranh giới không hợp lệ.'); }
  if (!Array.isArray(o.xa) || !Array.isArray(o.ranhThon) || !Array.isArray(o.tenThon)) throw new Error('Thiếu ranh giới đơn vị hoặc thôn.');
  const sach = { nguon: String(o.nguon || '').slice(0, 200), xa: o.xa, ranhThon: o.ranhThon, tenThon: o.tenThon.map(x => [String(x[0]).replace(/[<>]/g, '').slice(0, 60), x[1]]), ranhCu: Array.isArray(o.ranhCu) ? o.ranhCu : [] };
  const noiDung = JSON.stringify(sach), id = props.getProperty('RG_ID');
  if (id) { try { DriveApp.getFileById(id).setContent(noiDung); return { ok: 1 }; } catch (e) {} }
  const f = layThuMuc_().createFile('ranhgioi.json', noiDung, 'application/json');
  props.setProperty('RG_ID', f.getId());
  return { ok: 1 };
}

function layRanhGioi(token) {
  phien_(token);
  const id = PropertiesService.getScriptProperties().getProperty('RG_ID');
  if (!id) return null;
  try { return DriveApp.getFileById(id).getBlob().getDataAsString(); } catch (e) { return null; }
}

/* ===================== TRỢ LÝ HỎI ĐÁP THEO TÀI LIỆU =====================
   Quản trị cấp xã tải kế hoạch, văn bản pháp luật, hướng dẫn lên (lưu ở file cấu hình: TAI_LIEU + TL_DOAN).
   Trưởng thôn hỏi → tìm đoạn liên quan → AI trả lời CHỈ dựa trên các đoạn đó, ghi rõ văn bản nguồn.
   Mục này KHÔNG đọc dữ liệu nhân khẩu, nên không gửi thông tin người dân ra ngoài. */
const TL_LOAI = ['Kế hoạch của xã', 'Văn bản pháp luật', 'Nghị quyết, chỉ thị', 'Hướng dẫn, quy trình', 'Văn bản mẫu, biểu mẫu', 'Thông báo', 'Khác'];
const COT_TL = ['MaTL', 'Ten', 'Loai', 'SoHieu', 'NgayBH', 'SoKyTu', 'SoDoan', 'NguoiTai', 'NgayTai', 'TomTat', 'Nguon', 'TepID', 'TenTep', 'KieuTep'];
const COT_HD = ['ThoiGian', 'Email', 'Thon', 'CauHoi', 'CoThongTin', 'Nguon'];
const TL_TOI_DA = 800000, TL_DOAN_DAI = 1500, TEP_TOI_DA = 15 * 1024 * 1024;

function bangCfg_(ten, td) {
  const ss = cfgSS_();
  let sh = ss.getSheetByName(ten);
  if (!sh) {
    sh = ss.insertSheet(ten);
    sh.getRange(1, 1, sh.getMaxRows(), td.length).setNumberFormat('@');
    sh.getRange(1, 1, 1, td.length).setValues([td]).setFontWeight('bold').setBackground('#0b6e4f').setFontColor('#ffffff');
    sh.setFrozenRows(1);
  }
  return sh;
}
function bangTL_() { const sh = bangCfg_('TAI_LIEU', ['Mã', 'Tên tài liệu', 'Loại', 'Số, ký hiệu', 'Ngày ban hành', 'Số ký tự', 'Số đoạn', 'Người tải', 'Ngày tải', 'Tóm tắt', 'Nguồn (link)', 'File gốc (Drive)', 'Tên file', 'Kiểu file']);
  if (sh.getRange(1, COT_TL.length).getValue() === '') sh.getRange(1, 11, 1, 4).setValues([['Nguồn (link)', 'File gốc (Drive)', 'Tên file', 'Kiểu file']]).setFontWeight('bold');
  return sh; }
function bangTLD_() { return bangCfg_('TL_DOAN', ['Mã tài liệu', 'STT', 'Nội dung']); }
function bangHD_() { return bangCfg_('HOI_DAP', ['Thời gian', 'Người hỏi', 'Thôn', 'Câu hỏi', 'Có trong tài liệu', 'Văn bản nguồn']); }

function docTL_() {
  const sh = bangTL_(), n = sh.getLastRow() - 1;
  if (n < 1) return [];
  return sh.getRange(2, 1, n, COT_TL.length).getDisplayValues().filter(r => r[0]).map(r => { const o = {}; COT_TL.forEach((k, j) => o[k] = r[j]); return o; });
}
/** Bỏ mã file Drive trước khi gửi về máy, chỉ báo có file gốc hay không. */
function tlRa_(x) { const o = Object.assign({}, x); o.coTep = !!x.TepID; delete o.TepID; return o; }
/** Thư mục riêng (không chia sẻ) chứa file gốc của tài liệu, văn bản mẫu. */
function thuMucTL_() {
  const props = PropertiesService.getScriptProperties(), id = props.getProperty('TL_FOLDER_ID');
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) {} }
  const f = layThuMuc_().createFolder('Tai lieu Tro ly');
  props.setProperty('TL_FOLDER_ID', f.getId());
  return f;
}
function boTep_(id) { if (id) { try { DriveApp.getFileById(id).setTrashed(true); } catch (e) {} } }
function docDoan_() {
  const sh = bangTLD_(), n = sh.getLastRow() - 1;
  if (n < 1) return [];
  return sh.getRange(2, 1, n, 3).getValues().filter(r => r[0]).map(r => ({ ma: String(r[0]), stt: Number(r[1]) || 0, nd: String(r[2]) }));
}
function noiDV_() { const d = dv_(); return (d.ten ? d.loai + ' ' + d.ten : 'địa phương') + (d.tinh ? ', ' + d.tinh : ''); }
function laQuanTri_(p) { if (p.vaiTro !== 'Cấp xã') throw new Error('Chỉ quản trị cấp xã được sửa tài liệu và cài đặt trợ lý.'); }
function cfgHD_() {
  const s = PropertiesService.getScriptProperties().getProperty('HD_CFG');
  const md = { loiChao: 'Chào bác! Bác cần hỏi gì về kế hoạch, văn bản của xã cứ hỏi, bấm 🎤 để nói cũng được.',
    goiY: ['Kế hoạch năm nay của xã có những việc gì?', 'Thủ tục đăng ký tạm trú cần những gì?', 'Mức đóng góp của hộ dân năm nay là bao nhiêu?'] };
  if (!s) return md;
  try { const o = JSON.parse(s); return { loiChao: o.loiChao || md.loiChao, goiY: Array.isArray(o.goiY) ? o.goiY : md.goiY }; } catch (e) { return md; }
}

/** Danh sách tài liệu + cài đặt trợ lý (mọi tài khoản đã đăng nhập). */
function dsTaiLieu(token) {
  const p = phien_(token);
  return { ds: docTL_().reverse().map(tlRa_), loai: TL_LOAI, cfg: cfgHD_(), coAI: !!PropertiesService.getScriptProperties().getProperty('GEMINI_KEY'), quanTri: p.vaiTro === 'Cấp xã' };
}

/** Xem toàn văn một tài liệu. */
function xemTaiLieu(token, ma) {
  phien_(token);
  const tl = docTL_().find(x => x.MaTL === String(ma));
  if (!tl) throw new Error('Không tìm thấy tài liệu.');
  const nd = docDoan_().filter(d => d.ma === tl.MaTL).sort((a, b) => a.stt - b.stt).map(d => d.nd).join('\n');
  return { tl: tlRa_(tl), noiDung: nd };
}

function chiaDoan_(vb) {
  const dong = String(vb).replace(/\r/g, '').split('\n').map(s => s.replace(/[ \t]+/g, ' ').trim());
  const out = []; let cur = '';
  dong.forEach(d => {
    if (!d) { if (cur && cur.length > TL_DOAN_DAI * 0.6) { out.push(cur); cur = ''; } return; }
    const laDau = /^(Điều|Chương|Mục|Phần|[IVXLC]+\.|\d+\.|[a-zđ]\))\s/i.test(d);
    if (cur && (cur.length + d.length > TL_DOAN_DAI || (laDau && cur.length > 400))) { out.push(cur); cur = ''; }
    while (d.length > TL_DOAN_DAI) { out.push(d.slice(0, TL_DOAN_DAI)); d = d.slice(TL_DOAN_DAI); }
    cur = cur ? cur + '\n' + d : d;
  });
  if (cur) out.push(cur);
  return out;
}

/** Thêm / sửa tài liệu (quản trị). d = {MaTL?, Ten, Loai, SoHieu, NgayBH, NoiDung?, TomTat} – bỏ trống NoiDung khi sửa = giữ nội dung cũ. */
function luuTaiLieu(token, d) {
  const p = phien_(token); laQuanTri_(p); d = d || {};
  const ten = sach_(d.Ten).slice(0, 250);
  if (!ten) throw new Error('Chưa nhập tên tài liệu.');
  let nd = String(d.NoiDung || '').replace(/\u0000/g, '').trim();
  if (nd.length > TL_TOI_DA) throw new Error('Tài liệu quá dài (tối đa ' + TL_TOI_DA.toLocaleString() + ' ký tự). Tách thành nhiều phần.');
  let tep = null;
  if (d.Tep && d.Tep.b64) {
    const tenTep = sach_(d.Tep.ten).replace(/[\\/:*?"<>|]/g, '_').slice(0, 150) || 'tai-lieu';
    const mime = /^[\w.+-]+\/[\w.+-]+$/.test(String(d.Tep.mime || '')) ? String(d.Tep.mime) : 'application/octet-stream';
    const bytes = Utilities.base64Decode(String(d.Tep.b64));
    if (bytes.length > TEP_TOI_DA) throw new Error('File gốc quá lớn (tối đa 15 MB).');
    tep = { blob: Utilities.newBlob(bytes, mime, tenTep), ten: tenTep, mime: mime };
  }
  return voiKhoa_(() => {
    const sh = bangTL_(), ds = docTL_();
    let o = d.MaTL ? ds.find(x => x.MaTL === String(d.MaTL)) : null;
    if (d.MaTL && !o) throw new Error('Không tìm thấy tài liệu cần sửa.');
    if (!o && nd.length < 20 && !tep) throw new Error('Chưa có nội dung tài liệu (chọn file hoặc dán chữ vào).');
    const moi = !o;
    o = o || { MaTL: 'TL' + Utilities.formatDate(new Date(), TZ, 'yyMMddHHmmss') + ngauNhien_(2, '0123456789') };
    o.Ten = ten; o.Loai = TL_LOAI.indexOf(d.Loai) >= 0 ? d.Loai : 'Khác';
    o.SoHieu = sach_(d.SoHieu).slice(0, 80); o.NgayBH = sach_(d.NgayBH).slice(0, 20); o.TomTat = sach_(d.TomTat).slice(0, 300);
    o.Nguon = /^https?:\/\/[^\s]+$/i.test(String(d.Nguon || '').trim()) ? String(d.Nguon).trim().slice(0, 500) : (o.Nguon || '');
    o.NguoiTai = p.email; o.NgayTai = bay_();
    if (tep) {
      const f = thuMucTL_().createFile(tep.blob);
      boTep_(o.TepID); o.TepID = f.getId(); o.TenTep = tep.ten; o.KieuTep = tep.mime;
    } else if (d.BoTep && o.TepID) { boTep_(o.TepID); o.TepID = ''; o.TenTep = ''; o.KieuTep = ''; }
    if (!nd && moi) nd = o.Loai + ': ' + ten + (o.SoHieu ? ' (' + o.SoHieu + ')' : '') + (o.TomTat ? '. ' + o.TomTat : '') + '. File gốc: ' + o.TenTep;
    if (nd) {
      const doan = chiaDoan_(nd);
      const shD = bangTLD_(), n = shD.getLastRow() - 1;
      let giu = n > 0 ? shD.getRange(2, 1, n, 3).getValues().filter(r => r[0] && String(r[0]) !== o.MaTL) : [];
      giu = giu.concat(doan.map((x, i) => [o.MaTL, i + 1, sach_(x)]));
      if (n > 0) shD.getRange(2, 1, n, 3).clearContent();
      if (giu.length) shD.getRange(2, 1, giu.length, 3).setValues(giu);
      o.SoKyTu = String(nd.length); o.SoDoan = String(doan.length);
    }
    const hang = COT_TL.map(k => o[k] == null ? '' : String(o[k]));
    if (moi) sh.appendRow(hang);
    else { const i = ds.findIndex(x => x.MaTL === o.MaTL); sh.getRange(i + 2, 1, 1, COT_TL.length).setValues([hang]); }
    return dsTaiLieu(token);
  });
}

function xoaTaiLieu(token, ma) {
  const p = phien_(token); laQuanTri_(p); ma = String(ma || '');
  return voiKhoa_(() => {
    const sh = bangTL_(), ds = docTL_(), i = ds.findIndex(x => x.MaTL === ma);
    if (i < 0) throw new Error('Không tìm thấy tài liệu.');
    boTep_(ds[i].TepID);
    sh.deleteRow(i + 2);
    const shD = bangTLD_(), n = shD.getLastRow() - 1;
    if (n > 0) {
      const giu = shD.getRange(2, 1, n, 3).getValues().filter(r => r[0] && String(r[0]) !== ma);
      shD.getRange(2, 1, n, 3).clearContent();
      if (giu.length) shD.getRange(2, 1, giu.length, 3).setValues(giu);
    }
    return dsTaiLieu(token);
  });
}

/** Tải file gốc (văn bản mẫu, biểu mẫu) – mọi tài khoản đã đăng nhập. */
function taiTepTL(token, ma) {
  phien_(token);
  const tl = docTL_().find(x => x.MaTL === String(ma || ''));
  if (!tl || !tl.TepID) throw new Error('Tài liệu này không có file gốc để tải.');
  let f;
  try { f = DriveApp.getFileById(tl.TepID); } catch (e) { throw new Error('Không tìm thấy file gốc, quản trị cần nạp lại.'); }
  if (f.getSize() > TEP_TOI_DA) throw new Error('File gốc quá lớn để tải.');
  return { ten: tl.TenTep || f.getName(), mime: tl.KieuTep || f.getMimeType(), b64: Utilities.base64Encode(f.getBlob().getBytes()) };
}

/** Lời chào và câu hỏi gợi ý (quản trị tự sửa trong app). */
function luuCaiDatHD(token, c) {
  const p = phien_(token); laQuanTri_(p); c = c || {};
  const o = { loiChao: sach_(c.loiChao).slice(0, 300), goiY: (Array.isArray(c.goiY) ? c.goiY : []).map(x => sach_(x).slice(0, 150)).filter(Boolean).slice(0, 8) };
  PropertiesService.getScriptProperties().setProperty('HD_CFG', JSON.stringify(o));
  return dsTaiLieu(token);
}

/** Đọc file scan (PDF, ảnh) bằng AI để lấy chữ – chỉ dùng cho tài liệu, không dùng cho dữ liệu dân cư. */
function aiDocTep(token, b64, mime) {
  const p = phien_(token); laQuanTri_(p);
  mime = String(mime || '');
  if (!/^(application\/pdf|image\/(png|jpeg|webp))$/.test(mime)) throw new Error('AI chỉ đọc được file PDF hoặc ảnh (PNG, JPG).');
  if (!b64 || b64.length > 19000000) throw new Error('File quá lớn (tối đa khoảng 14 MB).');
  const t = goiGemini_([{ inline_data: { mime_type: mime, data: b64 } },
    { text: 'Chép lại nguyên văn toàn bộ chữ tiếng Việt trong tài liệu này, giữ đúng thứ tự, xuống dòng theo đoạn, giữ số hiệu Điều, khoản. Không thêm lời bình, không tóm tắt.' }], false);
  return { noiDung: t };
}

function goiGemini_(parts, json) {
  const cfg = { temperature: 0.1 };
  if (json) cfg.responseMimeType = 'application/json';
  const res = guiGemini_({ contents: [{ role: 'user', parts: parts }], generationConfig: cfg });
  const code = res.getResponseCode();
  if (code === 429) throw new Error('AI đang quá tải hoặc hết lượt miễn phí, thử lại sau 1 phút.');
  if (code >= 500) throw new Error('AI của Google đang bận, bác thử lại sau 1 phút.');
  if (code >= 400) throw new Error('AI báo lỗi ' + code + '. Kiểm tra khóa / tên mô hình trong file cấu hình.');
  const j = JSON.parse(res.getContentText());
  const ps = (((j.candidates || [])[0] || {}).content || {}).parts;
  if (!ps || !ps[0]) throw new Error('AI không trả lời, thử lại.');
  const s = ps.map(x => x.text || '').join('').trim();
  return json ? JSON.parse(s.replace(/^```(json)?|```$/g, '').trim()) : s;
}

function khongDau_(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase(); }
const HD_BO_TU = ('va cua cac la co cho trong nhung duoc khong gi nao bao nhieu thi voi de the nhu ve o tai mot nay do khi neu hay hoi toi em anh chi bac ong ba minh ta '
  + 'can phai lam sao the nao duoc ko k a ah a nhe vay vay roi ra vao len xuong cung con da dang se').split(' ');
function tuKhoa_(s) {
  const w = khongDau_(s).replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(x => x && (x.length > 1 || /\d/.test(x)));
  const don = w.filter(x => HD_BO_TU.indexOf(x) < 0);
  const doi = []; for (let i = 0; i + 1 < w.length; i++) doi.push(w[i] + ' ' + w[i + 1]);
  return { don: don.filter((x, i) => don.indexOf(x) === i), doi: doi };
}

/** Tìm các đoạn tài liệu liên quan đến câu hỏi (chấm điểm theo từ khóa, không phân biệt dấu). */
function timDoan_(cauHoi, dsTL, doan, soDoan) {
  const tk = tuKhoa_(cauHoi), ten = {};
  dsTL.forEach(t => ten[t.MaTL] = khongDau_(t.Ten + ' ' + t.SoHieu + ' ' + t.Loai));
  const N = doan.length || 1, df = {};
  const bt = doan.map(d => ' ' + khongDau_(d.nd).replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ') + ' ');
  tk.don.forEach(w => { df[w] = bt.filter(b => b.indexOf(' ' + w + ' ') >= 0).length; });
  const diem = doan.map((d, i) => {
    let s = 0;
    tk.don.forEach(w => { if (bt[i].indexOf(' ' + w + ' ') >= 0) s += Math.log(1 + N / (1 + df[w])); if ((ten[d.ma] || '').indexOf(w) >= 0) s += 0.5; });
    tk.doi.forEach(w => { if (bt[i].indexOf(' ' + w + ' ') >= 0) s += 1.5; });
    return { i: i, s: s };
  }).filter(x => x.s > 0).sort((a, b) => b.s - a.s);
  return diem.slice(0, soDoan).map(x => doan[x.i]);
}

/** Trưởng thôn hỏi trợ lý. Trả {traLoi, coThongTin, nguon[], doan[], khongAI}. */
function hoiTroLy(token, cauHoi) {
  const p = phien_(token);
  cauHoi = String(cauHoi || '').trim().slice(0, 600);
  if (cauHoi.length < 3) throw new Error('Bác nhập câu hỏi giúp.');
  const c = CacheService.getScriptCache(), kd = 'HD_' + p.email, dem = Number(c.get(kd) || 0);
  if (dem >= 60) throw new Error('Bác đã hỏi nhiều trong mấy giờ qua, nghỉ một lát rồi hỏi tiếp nhé.');
  c.put(kd, String(dem + 1), 21600);
  const dsTL = docTL_();
  if (!dsTL.length) return { coThongTin: false, traLoi: 'Hiện chưa có tài liệu nào được tải lên, nên trợ lý chưa trả lời được. Đề nghị bác báo xã tải kế hoạch, văn bản lên.', nguon: [], doan: [] };
  const tatCa = docDoan_(), tong = tatCa.reduce((a, d) => a + d.nd.length, 0);
  // Ít tài liệu thì gửi cả; nhiều thì chỉ gửi các đoạn liên quan nhất.
  let dung = tong <= 60000 ? tatCa : timDoan_(cauHoi, dsTL, tatCa, 14);
  const lienQuan = timDoan_(cauHoi, dsTL, tatCa, 4);
  const tenTL = {}; dsTL.forEach(t => tenTL[t.MaTL] = t);
  const tomDoan = lienQuan.map(d => ({ maTL: d.ma, ten: (tenTL[d.ma] || {}).Ten || '', trich: d.nd.slice(0, 600) }));
  const coKey = !!PropertiesService.getScriptProperties().getProperty('GEMINI_KEY');
  let kq;
  if (!dung.length) kq = { coThongTin: false, traLoi: 'Trong các tài liệu đã tải lên chưa có nội dung này. Bác thử hỏi cách khác, hoặc hỏi trực tiếp cán bộ xã.', nguon: [] };
  else if (!coKey) kq = { coThongTin: lienQuan.length > 0, khongAI: true, traLoi: lienQuan.length ? 'Trợ lý AI chưa được bật. Dưới đây là các đoạn trong tài liệu có từ khóa bác hỏi:' : 'Chưa tìm thấy đoạn nào khớp từ khóa.', nguon: [] };
  else {
    const ngu = dung.map(d => { const t = tenTL[d.ma] || {}; return '[[' + d.ma + ' | ' + t.Ten + (t.SoHieu ? ' – ' + t.SoHieu : '') + ']]\n' + d.nd; }).join('\n\n---\n\n');
    const prompt = 'Bạn là trợ lý giúp các trưởng thôn, tổ trưởng tổ dân phố ở ' + noiDV_() + ' tra cứu kế hoạch, văn bản. ' +
      'CHỈ được trả lời dựa trên TÀI LIỆU bên dưới, không dùng hiểu biết bên ngoài, không bịa số liệu, ngày tháng, mức tiền. ' +
      'Nếu tài liệu không có thông tin để trả lời thì đặt coThongTin=false và nói rõ là tài liệu đã tải lên chưa có nội dung này. ' +
      'Trả lời bằng tiếng Việt dễ hiểu cho người lớn tuổi, ngắn gọn, đi thẳng vào ý, dùng gạch đầu dòng khi có nhiều ý; nêu rõ Điều, khoản, mục nếu có. ' +
      'Nếu người hỏi cần mẫu văn bản, biểu mẫu thì nêu tên mẫu phù hợp trong tài liệu và đưa mẫu đó vào nguon để họ tải về.\n\n' +
      'TÀI LIỆU (mỗi đoạn mở đầu bằng [[mã | tên]]):\n' + ngu + '\n\nCÂU HỎI: ' + cauHoi + '\n\n' +
      'Trả JSON: {"coThongTin":true,"traLoi":"...","nguon":[{"maTL":"mã tài liệu đã dùng","ten":"tên tài liệu","trich":"câu trích nguyên văn ngắn (dưới 200 ký tự) làm căn cứ"}]}';
    kq = goiGemini_([{ text: prompt }], true) || {};
    kq.traLoi = String(kq.traLoi || '').slice(0, 4000);
    kq.nguon = (Array.isArray(kq.nguon) ? kq.nguon : []).filter(n => n && tenTL[n.maTL]).slice(0, 5)
      .map(n => ({ maTL: n.maTL, ten: tenTL[n.maTL].Ten, soHieu: tenTL[n.maTL].SoHieu, trich: String(n.trich || '').slice(0, 300) }));
    kq.coThongTin = !!kq.coThongTin;
  }
  kq.doan = kq.khongAI ? tomDoan : [];
  try { voiKhoa_(() => bangHD_().appendRow([bay_(), p.email, p.ten || p.vaiTro, sach_(cauHoi), kq.coThongTin ? 'Có' : 'Không', (kq.nguon || []).map(n => n.ten).join('; ')])); } catch (e) {}
  return kq;
}

/** Quản trị xem các câu hỏi gần đây (để biết cần tải thêm tài liệu gì). */
function dsHoiDap(token) {
  const p = phien_(token); laQuanTri_(p);
  const sh = bangHD_(), n = sh.getLastRow() - 1;
  if (n < 1) return [];
  const tu = Math.max(2, sh.getLastRow() - 199);
  return sh.getRange(tu, 1, sh.getLastRow() - tu + 1, COT_HD.length).getDisplayValues().reverse().map(r => { const o = {}; COT_HD.forEach((k, j) => o[k] = r[j]); return o; });
}

/* ---------- NẠP TRI THỨC TỪ ĐƯỜNG LINK (quản trị) ---------- */
function htmlRaChu_(h) {
  h = String(h || '');
  const m = h.match(/<(article|main)[\s\S]*?<\/\1>/i); if (m && m[0].length > 800) h = m[0];
  h = h.replace(/<(script|style|noscript|svg|nav|footer|header|form|iframe)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|li|tr|h[1-6]|table|section)>/gi, '\n').replace(/<td[^>]*>/gi, ' | ').replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (a, n) => String.fromCharCode(Number(n))).replace(/&#x([0-9a-f]+);/gi, (a, n) => String.fromCharCode(parseInt(n, 16)));
  return h.split('\n').map(x => x.replace(/[ \t]+/g, ' ').trim()).filter(Boolean).join('\n');
}
/** Lấy nội dung một trang web hoặc file PDF theo link quản trị dán vào. Trả {loai:'html', ten, noiDung} hoặc {loai:'pdf', b64}. */
function layNoiDungLink(token, url) {
  const p = phien_(token); laQuanTri_(p);
  url = String(url || '').trim();
  if (!/^https?:\/\/[^\s/]+\.[^\s]+$/i.test(url)) throw new Error('Đường link không hợp lệ (phải bắt đầu bằng https://).');
  let res;
  try { res = UrlFetchApp.fetch(url, { muteHttpExceptions: true, followRedirects: true, validateHttpsCertificates: false, headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' } }); }
  catch (e) { throw new Error('Không mở được trang này từ máy chủ. Bác tải file về rồi chọn file thay cho link.'); }
  const code = res.getResponseCode();
  if (code >= 400) throw new Error('Trang trả lỗi ' + code + '. Bác kiểm tra lại link, hoặc tải file về rồi chọn file.');
  const ct = String((res.getHeaders() || {})['Content-Type'] || (res.getHeaders() || {})['content-type'] || '').toLowerCase();
  const blob = res.getBlob();
  if (ct.indexOf('pdf') >= 0 || /\.pdf(\?|$)/i.test(url)) {
    const b = blob.getBytes(); if (b.length > 12 * 1024 * 1024) throw new Error('File PDF quá lớn (trên 12 MB).');
    return { loai: 'pdf', b64: Utilities.base64Encode(b) };
  }
  let html = res.getContentText('UTF-8');
  const tt = (html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '';
  const chu = htmlRaChu_(html);
  if (chu.length < 50) throw new Error('Trang này không có chữ đọc được (có thể chỉ hiện bằng phần mềm riêng). Bác tải file về rồi chọn file.');
  return { loai: 'html', ten: htmlRaChu_(tt).slice(0, 200), noiDung: chu.slice(0, TL_TOI_DA) };
}

/* ---------- TÌM THÊM TRÊN TRANG CHÍNH THỐNG (Gemini + Google Search) ---------- */
function laTrangChinhThong_(s) {
  s = String(s || '').toLowerCase().replace(/^https?:\/\//, '').split('/')[0].replace(/^www\./, '');
  return /(^|\.)gov\.vn$/.test(s) || /(^|\.)(chinhphu\.vn|vbpl\.vn|quochoi\.vn|dangcongsan\.vn)$/.test(s);
}
/** Hỏi thêm trên web, chỉ nhận câu trả lời khi có nguồn là trang chính thống (.gov.vn, chinhphu.vn, vbpl.vn…). */
function hoiWeb(token, cauHoi) {
  const p = phien_(token);
  cauHoi = String(cauHoi || '').trim().slice(0, 600);
  if (cauHoi.length < 3) throw new Error('Bác nhập câu hỏi giúp.');
  const c = CacheService.getScriptCache(), kd = 'HW_' + p.email, dem = Number(c.get(kd) || 0);
  if (dem >= 20) throw new Error('Bác đã tìm trên mạng nhiều lần trong mấy giờ qua, nghỉ một lát rồi tìm tiếp nhé.');
  c.put(kd, String(dem + 1), 21600);
  if (!PropertiesService.getScriptProperties().getProperty('GEMINI_KEY')) throw new Error('Chưa cài khóa AI nên chưa tìm trên mạng được.');
  const prompt = 'Người hỏi là trưởng thôn, tổ trưởng tổ dân phố ở ' + noiDV_() + ', Việt Nam. ' +
    'Hãy tìm trên Google và CHỈ dùng thông tin từ trang chính thống của cơ quan nhà nước: các trang có tên miền .gov.vn (UBND cấp xã, tỉnh/thành phố, bộ, ngành), chinhphu.vn, vbpl.vn, quochoi.vn. ' +
    'Không dùng báo, diễn đàn, trang cá nhân hay trang luật tư nhân. Nếu không tìm thấy trên trang chính thống thì nói rõ là không tìm thấy. ' +
    'Trả lời tiếng Việt, ngắn gọn, dễ hiểu cho người lớn tuổi, nêu số hiệu văn bản nếu có.\n\nCÂU HỎI: ' + cauHoi;
  const res = guiGemini_({ contents: [{ role: 'user', parts: [{ text: prompt }] }], tools: [{ google_search: {} }], generationConfig: { temperature: 0.1 } });
  const code = res.getResponseCode();
  if (code === 429) throw new Error('Khóa AI miễn phí chưa dùng được tìm trên mạng, hoặc đã hết lượt hôm nay. Trợ lý vẫn trả lời theo tài liệu đã nạp.');
  if (code >= 500) throw new Error('AI của Google đang bận, bác thử lại sau 1 phút.');
  if (code >= 400) throw new Error('Khóa AI miễn phí chưa dùng được tính năng tìm trên mạng (lỗi ' + code + '). Trợ lý vẫn trả lời theo tài liệu đã nạp.');
  const j = JSON.parse(res.getContentText()), cd = (j.candidates || [])[0] || {};
  const traLoi = ((cd.content || {}).parts || []).map(x => x.text || '').join('').trim();
  const gm = cd.groundingMetadata || {};
  const nguon = (gm.groundingChunks || []).map(x => x.web || {}).map(w => ({ ten: String(w.title || ''), link: String(w.uri || '') }));
  const chinh = nguon.filter(n => laTrangChinhThong_(n.ten) || laTrangChinhThong_(n.link));
  const khac = nguon.length - chinh.length;
  let kq;
  if (!traLoi || !chinh.length) kq = { coThongTin: false, traLoi: 'Không tìm thấy thông tin này trên các trang chính thống của Nhà nước. Bác hỏi trực tiếp cán bộ xã giúp.', nguon: [] };
  else kq = { coThongTin: true, traLoi: traLoi.slice(0, 4000), nguon: chinh.slice(0, 6), canhBao: khac > 0 ? 'Có ' + khac + ' nguồn không phải trang chính thống đã bị bỏ qua; bác nên đối chiếu với văn bản gốc.' : '' };
  try { voiKhoa_(() => bangHD_().appendRow([bay_(), p.email, p.ten || p.vaiTro, sach_('[Web] ' + cauHoi), kq.coThongTin ? 'Có' : 'Không', chinh.map(n => n.ten).join('; ')])); } catch (e) {}
  return kq;
}
