const fs = require("fs");
const path = require("path");
const { dong_goi_frontend } = require("../../frontend/cong_cu_giao_dien/dong_goi_frontend");
const { doc_cau_hinh_cv } = require("./dich_vu_du_lieu_cv");
const { xuat_pdf_ra_tep } = require("./dich_vu_xuat_pdf");

async function xuat_ban_tinh(thu_muc_goc) {
  const thu_muc_dau_ra = path.join(thu_muc_goc, "dau_ra");
  const du_lieu_cv = doc_cau_hinh_cv(thu_muc_goc);

  await dong_goi_frontend(thu_muc_dau_ra);

  fs.writeFileSync(path.join(thu_muc_dau_ra, "du_lieu_cv.json"), JSON.stringify(du_lieu_cv, null, 2), "utf8");
  fs.writeFileSync(
    path.join(thu_muc_dau_ra, "tai_nguyen", "du_lieu_cv_tinh.js"),
    "window.__DU_LIEU_CV_TINH__ = " + JSON.stringify(du_lieu_cv) + ";",
    "utf8"
  );

  const duong_dan_anh = du_lieu_cv.thong_tin_ca_nhan.duong_dan_anh;
  if (duong_dan_anh && !/^https?:\/\//i.test(duong_dan_anh) && !duong_dan_anh.startsWith("data:")) {
    const ten_anh = path.basename(duong_dan_anh);
    const anh_trong_backend = path.join(thu_muc_goc, "backend", "du_lieu_luu_tru", ten_anh);
    const anh_trong_goc = path.join(thu_muc_goc, duong_dan_anh);
    const anh_dich = path.join(thu_muc_dau_ra, ten_anh);
    if (fs.existsSync(anh_trong_backend)) {
      fs.copyFileSync(anh_trong_backend, anh_dich);
    } else if (fs.existsSync(anh_trong_goc)) {
      fs.copyFileSync(anh_trong_goc, anh_dich);
    }
  }

  console.log("1/2 Đã đóng gói Frontend & dữ liệu tĩnh từ " + du_lieu_cv.ten_tep_nguon);
  const ket_qua_pdf = await xuat_pdf_ra_tep(thu_muc_goc);
  console.log(
    "2/2 Đã xuất PDF 1 trang chuẩn ATS: " +
      ket_qua_pdf.duong_dan_pdf_dau_ra +
      " (tỷ lệ: " +
      ket_qua_pdf.ti_le +
      ", chiều cao: " +
      ket_qua_pdf.chieu_cao_thuc_te +
      "px)"
  );

  return ket_qua_pdf;
}

if (require.main === module) {
  const thu_muc_goc = path.resolve(__dirname, "..", "..");
  xuat_ban_tinh(thu_muc_goc).catch((loi) => {
    console.error("Quá trình xuất bản tĩnh gặp lỗi:", loi.message);
    process.exit(1);
  });
}

module.exports = {
  xuat_ban_tinh
};

