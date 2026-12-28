# Hướng Dẫn Sử Dụng Hệ Thống Tạo CV Web & Xuất PDF 1 Trang Chuẩn ATS

Hệ thống được thiết kế theo kiến trúc **tách rời Frontend và Backend** rõ ràng:
- `frontend/`: Ứng dụng giao diện thuần HTML/CSS/JS độc lập (`index.html`, `ban_in_ats.html`, `tao_anh_the.html`), giao tiếp với Backend qua REST API hoặc tự động chuyển sang dữ liệu tĩnh khi xuất bản lên GitHub Pages.
- `backend/`: Máy chủ REST API (`may_chu_api.js`) và các dịch vụ xử lý `cv.yaml`, xuất PDF 1 trang chuẩn ATS, xử lý ảnh thẻ 3x4 và lưu yêu cầu làm CV web động.

## 1. Chỉnh sửa thông tin cá nhân
Mở tệp `cv.yaml` ở thư mục gốc (hoặc `config.json`) và cập nhật thông tin cá nhân, học vấn, kỹ năng, dự án, kinh nghiệm và cấu hình `dich_vu_lam_cv_dong`.

## 2. Chạy ở chế độ Tách rời Frontend & Backend
Cài đặt thư viện cho cả 2 workspace (chỉ cần 1 lần):
```bash
npm install
```

Chạy đồng thời **Backend API (`http://localhost:4000`)** và **Frontend (`http://localhost:3000`)**:
```bash
npm run xem_thu
```
Hoặc mở 2 terminal riêng biệt để chạy độc lập:
```bash
npm run chay_backend
npm run chay_frontend
```

## 3. Tạo Ảnh Thẻ 3x4 Tự Động (Áo Trắng • Nền Xanh / Trắng)
- **Trên giao diện Frontend**: Mở `http://localhost:3000/tao_anh_the.html` (hoặc bấm nút **Tạo Ảnh Thẻ 3x4**), tải ảnh chân dung lên, chọn nền và bấm **Gắn trực tiếp vào CV** (gửi thẳng về `POST http://localhost:4000/api/gan_anh_the_vao_cv`).
- **Qua dòng lệnh CLI**:
```bash
npm run tao_anh_the -- duong_dan_anh.jpg --nen=xanh_dam --kieu_ao=so_mi_trang --gan_vao_cv --hien_tren_pdf
```

## 4. Đóng gói Tĩnh & Deploy GitHub Pages
Chạy lệnh đóng gói toàn bộ Frontend + dữ liệu tĩnh + PDF 1 trang chuẩn ATS vào thư mục `dau_ra/`:
```bash
npm run xay_dung
```
Khi đẩy code lên nhánh `main` trên GitHub, workflow `.github/workflows/tu_dong_xuat_ban_cv.yml` sẽ tự động đóng gói `dau_ra/`, xuất PDF ATS và triển khai lên GitHub Pages.
