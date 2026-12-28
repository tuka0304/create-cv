const fs = require("fs");
const http = require("http");
const path = require("path");
const {
  chuan_hoa_du_lieu_cv,
  doc_cau_hinh_cv,
  ghi_cau_hinh_cv,
  cap_nhat_anh_trong_cau_hinh,
  luu_yeu_cau_cv_dong
} = require("./dich_vu/dich_vu_du_lieu_cv");
const { tao_buffer_pdf_chuan_ats } = require("./dich_vu/dich_vu_xuat_pdf");
const { xu_ly_tao_anh_the_tu_data_url } = require("./dich_vu/dich_vu_anh_the");
const { lay_ho_so_tu_github } = require("./dich_vu/dich_vu_github");

const thu_muc_backend = __dirname;
const thu_muc_goc = path.resolve(__dirname, "..");
const thu_muc_luu_tru = path.join(thu_muc_backend, "du_lieu_luu_tru");
const cong_backend = Number(process.env.BACKEND_PORT || process.env.PORT || 4000);

const BANG_MIME_LUU_TRU = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp"
};

function gui_json(phan_hoi, ma_trang_thai, du_lieu) {
  phan_hoi.writeHead(ma_trang_thai, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, PUT, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  });
  phan_hoi.end(JSON.stringify(du_lieu));
}

function doc_than_json(yeu_cau) {
  return new Promise((giai_quyet, tu_choi) => {
    const cac_phan = [];
    yeu_cau.on("data", (phan) => cac_phan.push(phan));
    yeu_cau.on("end", () => {
      try {
        const chuoi = Buffer.concat(cac_phan).toString("utf8");
        giai_quyet(chuoi ? JSON.parse(chuoi) : {});
      } catch (loi) {
        tu_choi(loi);
      }
    });
    yeu_cau.on("error", tu_choi);
  });
}

function khoi_dong_may_chu_api() {
  fs.mkdirSync(thu_muc_luu_tru, { recursive: true });

  return new Promise((giai_quyet) => {
    const may_chu = http.createServer(async (yeu_cau, phan_hoi) => {
      const duong_dan_url = (yeu_cau.url || "/").split("?")[0];

      if (yeu_cau.method === "OPTIONS") {
        phan_hoi.writeHead(204, {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "GET, POST, PUT, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type"
        });
        phan_hoi.end();
        return;
      }

      if (yeu_cau.method === "GET" && duong_dan_url === "/api/suc_khoe") {
        gui_json(phan_hoi, 200, { trang_thai: "hoat_dong", dich_vu: "backend_cv_ats" });
        return;
      }

      if (yeu_cau.method === "GET" && duong_dan_url === "/api/ho_so_cv") {
        try {
          const du_lieu_cv = doc_cau_hinh_cv(thu_muc_goc);
          const duong_dan_anh = du_lieu_cv.thong_tin_ca_nhan.duong_dan_anh;
          if (duong_dan_anh && !/^https?:\/\//i.test(duong_dan_anh) && !duong_dan_anh.startsWith("data:")) {
            const ten_anh = path.basename(duong_dan_anh);
            if (fs.existsSync(path.join(thu_muc_luu_tru, ten_anh))) {
              const may_chu_host = yeu_cau.headers.host || "localhost:" + cong_backend;
              du_lieu_cv.thong_tin_ca_nhan.url_anh_hien_thi = "http://" + may_chu_host + "/tep_luu_tru/" + ten_anh;
            }
          }
          gui_json(phan_hoi, 200, du_lieu_cv);
        } catch (loi) {
          gui_json(phan_hoi, 500, { loi: loi.message });
        }
        return;
      }

      if (yeu_cau.method === "PUT" && duong_dan_url === "/api/ho_so_cv") {
        try {
          const du_lieu_moi = await doc_than_json(yeu_cau);
          ghi_cau_hinh_cv(thu_muc_goc, du_lieu_moi);
          gui_json(phan_hoi, 200, { thanh_cong: true, du_lieu: doc_cau_hinh_cv(thu_muc_goc) });
        } catch (loi) {
          gui_json(phan_hoi, 400, { thanh_cong: false, loi: loi.message });
        }
        return;
      }

      if (yeu_cau.method === "GET" && duong_dan_url === "/api/github") {
        try {
          const url_day_du = new URL(yeu_cau.url, "http://localhost");
          const lien_ket = url_day_du.searchParams.get("lien_ket") || "";
          const ho_so_github = await lay_ho_so_tu_github(lien_ket);
          gui_json(phan_hoi, 200, ho_so_github);
        } catch (loi) {
          gui_json(phan_hoi, 400, { thanh_cong: false, loi: loi.message });
        }
        return;
      }

      if (yeu_cau.method === "GET" && duong_dan_url === "/api/xuat_pdf_ats") {
        try {
          const ket_qua = await tao_buffer_pdf_chuan_ats(thu_muc_goc);
          const ten_tep_pdf = ket_qua.du_lieu_cv.cau_hinh_chung.ten_tep_pdf || "ho_so_cv_ats.pdf";
          phan_hoi.writeHead(200, {
            "Content-Type": "application/pdf",
            "Content-Disposition": 'attachment; filename="' + ten_tep_pdf + '"',
            "Access-Control-Allow-Origin": "*"
          });
          phan_hoi.end(ket_qua.bo_dem_pdf);
        } catch (loi) {
          gui_json(phan_hoi, 500, { thanh_cong: false, loi: loi.message });
        }
        return;
      }

      if (yeu_cau.method === "POST" && duong_dan_url === "/api/xuat_pdf_ats") {
        try {
          const than = await doc_than_json(yeu_cau);
          const du_lieu_tho = than && than.du_lieu_cv ? than.du_lieu_cv : than;
          const du_lieu_chuan = chuan_hoa_du_lieu_cv(du_lieu_tho, "bieu_mau_web");

          if (than && than.luu_vao_cau_hinh === true) {
            const du_lieu_luu = JSON.parse(JSON.stringify(du_lieu_chuan));
            const anh_chuoi = du_lieu_luu.thong_tin_ca_nhan.duong_dan_anh || "";
            if (anh_chuoi.startsWith("data:image/")) {
              const chuoi_base64 = anh_chuoi.replace(/^data:image\/\w+;base64,/, "");
              fs.writeFileSync(path.join(thu_muc_luu_tru, "anh_ca_nhan_cv.jpg"), Buffer.from(chuoi_base64, "base64"));
              du_lieu_luu.thong_tin_ca_nhan.duong_dan_anh = "anh_ca_nhan_cv.jpg";
            }
            delete du_lieu_luu.ten_tep_nguon;
            delete du_lieu_luu.thong_tin_ca_nhan.url_anh_hien_thi;
            ghi_cau_hinh_cv(thu_muc_goc, du_lieu_luu);
          }

          const ket_qua = await tao_buffer_pdf_chuan_ats(thu_muc_goc, du_lieu_chuan);
          const ten_tep_pdf = ket_qua.du_lieu_cv.cau_hinh_chung.ten_tep_pdf || "ho_so_cv_ats.pdf";
          phan_hoi.writeHead(200, {
            "Content-Type": "application/pdf",
            "Content-Disposition": 'attachment; filename="' + ten_tep_pdf + '"',
            "Access-Control-Allow-Origin": "*"
          });
          phan_hoi.end(ket_qua.bo_dem_pdf);
        } catch (loi) {
          gui_json(phan_hoi, 400, { thanh_cong: false, loi: loi.message });
        }
        return;
      }

      if (yeu_cau.method === "POST" && duong_dan_url === "/api/gan_anh_the_vao_cv") {
        try {
          const than = await doc_than_json(yeu_cau);
          const chuoi_base64 = String(than.du_lieu_anh || "").replace(/^data:image\/\w+;base64,/, "");
          const bo_dem = Buffer.from(chuoi_base64, "base64");
          fs.writeFileSync(path.join(thu_muc_luu_tru, "anh_the_3x4.png"), bo_dem);
          const hien_pdf = typeof than.hien_thi_anh_tren_pdf === "boolean" ? than.hien_thi_anh_tren_pdf : undefined;
          cap_nhat_anh_trong_cau_hinh(thu_muc_goc, "anh_the_3x4.png", hien_pdf);
          gui_json(phan_hoi, 200, { thanh_cong: true, duong_dan_anh: "anh_the_3x4.png" });
        } catch (loi) {
          gui_json(phan_hoi, 400, { thanh_cong: false, loi: loi.message });
        }
        return;
      }

      if (yeu_cau.method === "POST" && duong_dan_url === "/api/tao_anh_the_3x4") {
        try {
          const than = await doc_than_json(yeu_cau);
          const ket_qua_png = await xu_ly_tao_anh_the_tu_data_url(thu_muc_goc, than.du_lieu_anh, {
            mau_nen: than.mau_nen,
            kieu_ao: than.kieu_ao
          });
          if (than.gan_vao_cv) {
            const chuoi_base64 = ket_qua_png.replace(/^data:image\/png;base64,/, "");
            fs.writeFileSync(path.join(thu_muc_luu_tru, "anh_the_3x4.png"), Buffer.from(chuoi_base64, "base64"));
            cap_nhat_anh_trong_cau_hinh(thu_muc_goc, "anh_the_3x4.png", Boolean(than.hien_tren_pdf));
          }
          gui_json(phan_hoi, 200, { thanh_cong: true, du_lieu_anh: ket_qua_png });
        } catch (loi) {
          gui_json(phan_hoi, 400, { thanh_cong: false, loi: loi.message });
        }
        return;
      }

      if (yeu_cau.method === "POST" && duong_dan_url === "/api/yeu_cau_cv_dong") {
        try {
          const than = await doc_than_json(yeu_cau);
          const ban_ghi = luu_yeu_cau_cv_dong(thu_muc_backend, than);
          gui_json(phan_hoi, 200, { thanh_cong: true, ma_yeu_cau: ban_ghi.ma_yeu_cau });
        } catch (loi) {
          gui_json(phan_hoi, 400, { thanh_cong: false, loi: loi.message });
        }
        return;
      }

      if (yeu_cau.method === "GET" && duong_dan_url.startsWith("/tep_luu_tru/")) {
        const ten_tep = path.basename(duong_dan_url.slice("/tep_luu_tru/".length));
        const duong_dan_tep = path.join(thu_muc_luu_tru, ten_tep);
        if (!fs.existsSync(duong_dan_tep) || fs.statSync(duong_dan_tep).isDirectory()) {
          phan_hoi.writeHead(404, { "Access-Control-Allow-Origin": "*" });
          phan_hoi.end("Khong tim thay tep");
          return;
        }
        const duoi = path.extname(duong_dan_tep).toLowerCase();
        phan_hoi.writeHead(200, {
          "Content-Type": BANG_MIME_LUU_TRU[duoi] || "application/octet-stream",
          "Access-Control-Allow-Origin": "*"
        });
        fs.createReadStream(duong_dan_tep).pipe(phan_hoi);
        return;
      }

      gui_json(phan_hoi, 404, { loi: "Đường dẫn API không tồn tại." });
    });

    may_chu.listen(cong_backend, () => {
      console.log("Backend REST API dang chay tai: http://localhost:" + cong_backend);
      giai_quyet(may_chu);
    });
  });
}

if (require.main === module) {
  khoi_dong_may_chu_api();
}

module.exports = {
  khoi_dong_may_chu_api
};

