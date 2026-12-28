const fs = require("fs");
const https = require("https");
const path = require("path");

const DANH_SACH_MO_HINH = [
  {
    ten_tep: "face_landmarker.task",
    url: "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task"
  },
  {
    ten_tep: "selfie_multiclass_256x256.tflite",
    url: "https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_multiclass_256x256/float32/latest/selfie_multiclass_256x256.tflite"
  }
];

function tai_tep_qua_https(duong_dan_url, duong_dan_luu) {
  return new Promise((giai_quyet, tu_choi) => {
    const luong_ghi = fs.createWriteStream(duong_dan_luu);
    function thuc_hien_tai(url_hien_tai, so_lan_chuyen_huong) {
      if (so_lan_chuyen_huong > 5) {
        luong_ghi.close();
        tu_choi(new Error("Quá nhiều lần chuyển hướng khi tải " + duong_dan_url));
        return;
      }
      https
        .get(url_hien_tai, (phan_hoi) => {
          if (
            (phan_hoi.statusCode === 301 || phan_hoi.statusCode === 302 || phan_hoi.statusCode === 307) &&
            phan_hoi.headers.location
          ) {
            phan_hoi.resume();
            thuc_hien_tai(phan_hoi.headers.location, so_lan_chuyen_huong + 1);
            return;
          }
          if (phan_hoi.statusCode !== 200) {
            luong_ghi.close();
            if (fs.existsSync(duong_dan_luu)) fs.unlinkSync(duong_dan_luu);
            tu_choi(new Error("Tải mô hình thất bại (" + phan_hoi.statusCode + "): " + url_hien_tai));
            return;
          }
          phan_hoi.pipe(luong_ghi);
          luong_ghi.on("finish", () => luong_ghi.close(() => giai_quyet(duong_dan_luu)));
        })
        .on("error", (loi) => {
          luong_ghi.close();
          if (fs.existsSync(duong_dan_luu)) fs.unlinkSync(duong_dan_luu);
          tu_choi(loi);
        });
    }
    thuc_hien_tai(duong_dan_url, 0);
  });
}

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

async function chuan_bi_mo_hinh_ai(thu_muc_frontend) {
  const tep_chinh_mediapipe = require.resolve("@mediapipe/tasks-vision");
  const thu_muc_goi_mediapipe = path.dirname(tep_chinh_mediapipe);
  const thu_muc_wasm_nguon = path.join(thu_muc_goi_mediapipe, "wasm");
  const thu_muc_mo_hinh = path.join(thu_muc_frontend, "tai_nguyen", "mo_hinh_ai");
  const thu_muc_wasm_dich = path.join(thu_muc_mo_hinh, "wasm");

  fs.mkdirSync(thu_muc_wasm_dich, { recursive: true });

  const tep_bundle_nguon = path.join(thu_muc_goi_mediapipe, "vision_bundle.mjs");
  if (fs.existsSync(tep_bundle_nguon)) {
    fs.copyFileSync(tep_bundle_nguon, path.join(thu_muc_mo_hinh, "vision_bundle.mjs"));
  }
  sao_chep_thu_muc_de_quy(thu_muc_wasm_nguon, thu_muc_wasm_dich);

  for (const mo_hinh of DANH_SACH_MO_HINH) {
    const duong_dan_dich = path.join(thu_muc_mo_hinh, mo_hinh.ten_tep);
    const da_ton_tai = fs.existsSync(duong_dan_dich) && fs.statSync(duong_dan_dich).size > 100 * 1024;
    if (!da_ton_tai) {
      console.log("Đang tải mô hình AI: " + mo_hinh.ten_tep + "...");
      await tai_tep_qua_https(mo_hinh.url, duong_dan_dich);
    }
  }

  return thu_muc_mo_hinh;
}

if (require.main === module) {
  const thu_muc_frontend = path.resolve(__dirname, "..");
  chuan_bi_mo_hinh_ai(thu_muc_frontend)
    .then((thu_muc) => {
      console.log("Đã chuẩn bị mô hình AI cho Frontend tại: " + thu_muc);
    })
    .catch((loi) => {
      console.error("Lỗi chuẩn bị mô hình AI:", loi.message);
      process.exit(1);
    });
}

module.exports = {
  chuan_bi_mo_hinh_ai,
  sao_chep_thu_muc_de_quy
};
