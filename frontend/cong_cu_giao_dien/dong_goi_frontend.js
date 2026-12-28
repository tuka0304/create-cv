const fs = require("fs");
const path = require("path");
const { chuan_bi_mo_hinh_ai, sao_chep_thu_muc_de_quy } = require("./tai_mo_hinh_ai");

async function dong_goi_frontend(thu_muc_dich) {
  const thu_muc_frontend = path.resolve(__dirname, "..");
  await chuan_bi_mo_hinh_ai(thu_muc_frontend);

  fs.mkdirSync(thu_muc_dich, { recursive: true });

  const danh_sach_html = ["index.html", "ban_in_ats.html", "tao_anh_the.html"];
  for (const ten_tep of danh_sach_html) {
    fs.copyFileSync(path.join(thu_muc_frontend, ten_tep), path.join(thu_muc_dich, ten_tep));
  }

  sao_chep_thu_muc_de_quy(path.join(thu_muc_frontend, "tai_nguyen"), path.join(thu_muc_dich, "tai_nguyen"));

  fs.writeFileSync(
    path.join(thu_muc_dich, "cau_hinh_moi_truong.js"),
    'window.__CAU_HINH_FRONTEND__ = { dia_chi_api_backend: "" };',
    "utf8"
  );

  return thu_muc_dich;
}

if (require.main === module) {
  const thu_muc_dich = path.resolve(__dirname, "..", "..", "dau_ra");
  dong_goi_frontend(thu_muc_dich)
    .then(() => {
      console.log("Đã đóng gói Frontend tĩnh vào: " + thu_muc_dich);
    })
    .catch((loi) => {
      console.error("Lỗi đóng gói Frontend:", loi.message);
      process.exit(1);
    });
}

module.exports = {
  dong_goi_frontend
};

