const fs = require("fs");
const http = require("http");
const path = require("path");
const puppeteer = require("puppeteer-core");
const { chuan_bi_mo_hinh_ai } = require("../../frontend/cong_cu_giao_dien/tai_mo_hinh_ai");
const { cap_nhat_anh_trong_cau_hinh } = require("./dich_vu_du_lieu_cv");
const { tim_duong_dan_trinh_duyet } = require("./dich_vu_xuat_pdf");

const BANG_MIME_STUDIO = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".wasm": "application/wasm",
  ".task": "application/octet-stream",
  ".tflite": "application/octet-stream",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp"
};

function phan_tich_tham_so_cli(danh_sach_tham_so) {
  const ket_qua = {
    duong_dan_anh_vao: "",
    mau_nen: "xanh_dam",
    kieu_ao: "so_mi_trang",
    duong_dan_dau_ra: "",
    gan_vao_cv: false,
    hien_tren_pdf: false
  };

  for (const tham_so of danh_sach_tham_so) {
    if (tham_so.startsWith("--nen=")) {
      ket_qua.mau_nen = tham_so.slice("--nen=".length);
    } else if (tham_so.startsWith("--kieu_ao=")) {
      ket_qua.kieu_ao = tham_so.slice("--kieu_ao=".length);
    } else if (tham_so.startsWith("--dau_ra=")) {
      ket_qua.duong_dan_dau_ra = tham_so.slice("--dau_ra=".length);
    } else if (tham_so === "--gan_vao_cv") {
      ket_qua.gan_vao_cv = true;
    } else if (tham_so === "--hien_tren_pdf") {
      ket_qua.hien_tren_pdf = true;
    } else if (!tham_so.startsWith("--") && !ket_qua.duong_dan_anh_vao) {
      ket_qua.duong_dan_anh_vao = tham_so;
    }
  }
  return ket_qua;
}

function doc_anh_thanh_data_url(duong_dan_anh) {
  const phan_mo_rong = path.extname(duong_dan_anh).toLowerCase();
  let loai_mime = "image/jpeg";
  if (phan_mo_rong === ".png") loai_mime = "image/png";
  if (phan_mo_rong === ".webp") loai_mime = "image/webp";
  const bo_dem = fs.readFileSync(duong_dan_anh);
  return "data:" + loai_mime + ";base64," + bo_dem.toString("base64");
}

function mo_may_chu_frontend_tam(thu_muc_frontend) {
  return new Promise((giai_quyet) => {
    const may_chu = http.createServer((yeu_cau, phan_hoi) => {
      const url_sach = (yeu_cau.url || "/").split("?")[0];
      if (url_sach === "/cau_hinh_moi_truong.js") {
        phan_hoi.writeHead(200, { "Content-Type": "application/javascript; charset=utf-8" });
        phan_hoi.end('window.__CAU_HINH_FRONTEND__ = { dia_chi_api_backend: "" };');
        return;
      }
      const tep_sach = url_sach.replace(/^\/+/, "") || "tao_anh_the.html";
      const duong_dan_tep = path.join(thu_muc_frontend, tep_sach);
      if (!duong_dan_tep.startsWith(thu_muc_frontend) || !fs.existsSync(duong_dan_tep) || fs.statSync(duong_dan_tep).isDirectory()) {
        phan_hoi.writeHead(404);
        phan_hoi.end("Khong tim thay");
        return;
      }
      const duoi = path.extname(duong_dan_tep).toLowerCase();
      phan_hoi.writeHead(200, { "Content-Type": BANG_MIME_STUDIO[duoi] || "application/octet-stream" });
      fs.createReadStream(duong_dan_tep).pipe(phan_hoi);
    });

    may_chu.listen(0, "127.0.0.1", () => {
      giai_quyet({ may_chu, cong: may_chu.address().port });
    });
  });
}

async function xu_ly_tao_anh_the_tu_data_url(thu_muc_goc, data_url_anh, tuy_chon) {
  const thu_muc_frontend = path.join(thu_muc_goc, "frontend");
  await chuan_bi_mo_hinh_ai(thu_muc_frontend);
  const { may_chu, cong } = await mo_may_chu_frontend_tam(thu_muc_frontend);
  const duong_dan_trinh_duyet = tim_duong_dan_trinh_duyet();

  const trinh_duyet = await puppeteer.launch({
    executablePath: duong_dan_trinh_duyet,
    headless: "new",
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-dev-shm-usage",
      "--use-gl=angle",
      "--use-angle=swiftshader",
      "--enable-webgl"
    ]
  });

  try {
    const trang = await trinh_duyet.newPage();
    await trang.goto("http://127.0.0.1:" + cong + "/tao_anh_the.html", { waitUntil: "networkidle0" });
    const du_lieu_png_base64 = await trang.evaluate(
      async (anh_vao, cau_hinh) => {
        return await window.xu_ly_anh_the_tu_dong(anh_vao, cau_hinh);
      },
      data_url_anh,
      {
        mau_nen: tuy_chon.mau_nen || "xanh_dam",
        kieu_ao: tuy_chon.kieu_ao || "so_mi_trang"
      }
    );
    return du_lieu_png_base64;
  } finally {
    await trinh_duyet.close();
    may_chu.close();
  }
}

async function tao_anh_the_tu_tep(thu_muc_goc, tuy_chon) {
  if (!tuy_chon.duong_dan_anh_vao) {
    throw new Error(
      "Thiếu đường dẫn ảnh đầu vào. Ví dụ: node backend/dich_vu/dich_vu_anh_the.js anh.jpg --nen=xanh_dam --gan_vao_cv"
    );
  }
  const duong_dan_anh_tuyet_doi = path.resolve(thu_muc_goc, tuy_chon.duong_dan_anh_vao);
  if (!fs.existsSync(duong_dan_anh_tuyet_doi)) {
    throw new Error("Không tìm thấy tệp ảnh: " + duong_dan_anh_tuyet_doi);
  }

  const data_url_anh = doc_anh_thanh_data_url(duong_dan_anh_tuyet_doi);
  const du_lieu_png_base64 = await xu_ly_tao_anh_the_tu_data_url(thu_muc_goc, data_url_anh, tuy_chon);
  const chuoi_base64 = du_lieu_png_base64.replace(/^data:image\/png;base64,/, "");
  const bo_dem_png = Buffer.from(chuoi_base64, "base64");

  const duong_dan_dich = tuy_chon.duong_dan_dau_ra
    ? path.resolve(thu_muc_goc, tuy_chon.duong_dan_dau_ra)
    : path.join(thu_muc_goc, "dau_ra", "anh_the_3x4.png");

  fs.mkdirSync(path.dirname(duong_dan_dich), { recursive: true });
  fs.writeFileSync(duong_dan_dich, bo_dem_png);

  if (tuy_chon.gan_vao_cv) {
    const thu_muc_luu_tru = path.join(thu_muc_goc, "backend", "du_lieu_luu_tru");
    fs.mkdirSync(thu_muc_luu_tru, { recursive: true });
    fs.writeFileSync(path.join(thu_muc_luu_tru, "anh_the_3x4.png"), bo_dem_png);
    cap_nhat_anh_trong_cau_hinh(thu_muc_goc, "anh_the_3x4.png", tuy_chon.hien_tren_pdf ? true : undefined);
    const { xuat_ban_tinh } = require("./xuat_ban_tinh");
    await xuat_ban_tinh(thu_muc_goc);
  }

  return duong_dan_dich;
}

if (require.main === module) {
  const thu_muc_goc = path.resolve(__dirname, "..", "..");
  const tuy_chon = phan_tich_tham_so_cli(process.argv.slice(2));
  tao_anh_the_tu_tep(thu_muc_goc, tuy_chon)
    .then((duong_dan_dich) => {
      console.log("Đã xuất ảnh thẻ 3x4 (900x1200 px) tại: " + duong_dan_dich);
      if (tuy_chon.gan_vao_cv) {
        console.log("Đã lưu ảnh vào Backend, cập nhật cv.yaml và xuất lại bản tĩnh + PDF ATS.");
      }
    })
    .catch((loi) => {
      console.error("Lỗi tạo ảnh thẻ 3x4:", loi.message);
      process.exit(1);
    });
}

module.exports = {
  xu_ly_tao_anh_the_tu_data_url,
  tao_anh_the_tu_tep
};

