const fs = require("fs");
const path = require("path");

function sao_chep_thu_muc_de_quy(thu_muc_nguon, thu_muc_dich) {
  if (!fs.existsSync(thu_muc_nguon)) return;
  fs.mkdirSync(thu_muc_dich, { recursive: true });
  const danh_sach = fs.readdirSync(thu_muc_nguon, { withFileTypes: true });
  for (const muc of danh_sach) {
    const duong_dan_nguon = path.join(thu_muc_nguon, muc.name);
    const duong_dan_dich = path.join(thu_muc_dich, muc.name);
    if (muc.isDirectory()) {
      sao_chep_thu_muc_de_quy(duong_dan_nguon, duong_dan_dich);
    } else {
      fs.copyFileSync(duong_dan_nguon, duong_dan_dich);
    }
  }
}

async function dong_goi_frontend(thu_muc_dich) {
  const thu_muc_frontend = path.resolve(__dirname, "..");

  fs.mkdirSync(thu_muc_dich, { recursive: true });

  const danh_sach_html = ["index.html", "ban_in_ats.html"];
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
