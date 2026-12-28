# Hướng Dẫn Sử Dụng Hệ Thống Tạo CV Web & Xuất PDF 1 Trang Chuẩn ATS

Hệ thống được thiết kế theo kiến trúc **tách rời Frontend và Backend**:
- `frontend/`: Ứng dụng web trực quan (`index.html`, `ban_in_ats.html`, `tao_anh_the.html`) cho phép nhập link GitHub, tải ảnh cá nhân tự tạo ảnh thẻ 3x4, điền thông tin theo mẫu và xuất PDF 1 trang chuẩn ATS.
- `backend/`: Máy chủ REST API (`may_chu_api.js`) lấy dữ liệu GitHub, xử lý `cv.yaml`, kết xuất PDF 1 trang chuẩn ATS bằng Puppeteer và lưu yêu cầu làm CV web động.

## 1. Tạo CV trực tiếp trên Giao diện Web
Mở trang chủ (`http://localhost:3000` khi chạy cục bộ hoặc link GitHub Pages) tại tab **Điền Mẫu & Tạo CV**:
1. **Nhập nhanh từ Link GitHub**: Dán link GitHub (ví dụ `https://github.com/tuka0304`) rồi bấm **Lấy thông tin từ GitHub** để tự động điền thông tin cá nhân, kỹ năng và dự án.
2. **Tải ảnh cá nhân & Tạo ảnh thẻ 3x4**: Chọn ảnh bất kỳ có gương mặt từ máy (hoặc lấy ảnh GitHub), chọn kiểu áo sơ mi trắng nền xanh/trắng và bật **Đính kèm ảnh cá nhân 3x4 vào file PDF ATS** nếu muốn hiển thị ảnh trong PDF.
3. **Điền & chỉnh sửa thông tin theo mẫu**: Chỉnh sửa trực tiếp và xem trước bản PDF A4 ở cột bên phải theo thời gian thực.
4. **Xuất PDF Chuẩn ATS (1 Trang)**: Bấm nút **Xuất PDF Chuẩn ATS (1 Trang)** để tải file PDF về máy.

## 2. Chạy thử trên máy cá nhân (Tách rời Frontend & Backend)
Cài đặt thư viện cho cả 2 workspace (chỉ cần 1 lần):
```bash
npm install
```

Chạy đồng thời **Backend API (`http://localhost:4000`)** và **Frontend (`http://localhost:3000`)**:
```bash
npm run xem_thu
```
Hoặc chạy riêng từng tầng:
```bash
npm run chay_backend
npm run chay_frontend
```

## 3. Đóng gói Tĩnh & Deploy GitHub Pages
Chạy lệnh đóng gói toàn bộ Frontend + dữ liệu tĩnh + PDF 1 trang chuẩn ATS vào thư mục `dau_ra/`:
```bash
npm run xay_dung
```
Khi đẩy code lên nhánh `main` trên GitHub, workflow `.github/workflows/tu_dong_xuat_ban_cv.yml` sẽ tự động đóng gói `dau_ra/`, xuất PDF ATS và triển khai lên GitHub Pages.
