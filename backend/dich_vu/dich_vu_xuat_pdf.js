const fs = require("fs");
const http = require("http");
const path = require("path");
const puppeteer = require("puppeteer-core");
const { doc_cau_hinh_cv } = require("./dich_vu_du_lieu_cv");

const BANG_MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp"
};

function tim_duong_dan_trinh_duyet() {
  const danh_sach_ung_vien = [
    process.env.DUONG_DAN_TRINH_DUYET,
    process.env.CHROME_PATH,
    "/usr/bin/google-chrome",
    "/usr/bin/google-chrome-stable",
    "/usr/bin/chromium-browser",
    "/usr/bin/chromium",
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
  ];

  for (const duong_dan of danh_sach_ung_vien) {
    if (duong_dan && fs.existsSync(duong_dan)) {
      return duong_dan;
    }
  }

  throw new Error(
    "Không tìm thấy trình duyệt Chrome/Chromium/Edge. Vui lòng cài Chrome hoặc thiết lập biến môi trường CHROME_PATH."
  );
}

async function tu_dong_can_chinh_mot_trang(trang) {
  const chieu_cao_toi_da_a4 = 1110;
  let ti_le = 1.0;
  let chieu_cao_thuc_te = 0;

  while (ti_le >= 0.76) {
    await trang.evaluate((ti_le_hien_tai) => {
      document.documentElement.style.setProperty("--ti_le_co_chu_ats", String(ti_le_hien_tai));
    }, ti_le);

    chieu_cao_thuc_te = await trang.evaluate(() => {
      const khung = document.getElementById("trang_giay_ats");
      return khung ? Math.ceil(khung.scrollHeight) : 0;
    });

    if (chieu_cao_thuc_te <= chieu_cao_toi_da_a4 || ti_le <= 0.76) {
      break;
    }

    ti_le = Number((ti_le - 0.02).toFixed(2));
  }

  if (chieu_cao_thuc_te > chieu_cao_toi_da_a4) {
    console.warn(
      "Cảnh báo: Nội dung CV hơi dài ngay cả khi đã co giãn xuống tỷ lệ 0.76. Bạn nên rút gọn bớt 1-2 dòng để bản PDF 1 trang thoáng đẹp nhất."
    );
  }

  return { ti_le, chieu_cao_thuc_te };
}

function mo_may_chu_ket_xuat_tam(thu_muc_goc, du_lieu_cv) {
  const thu_muc_frontend = path.join(thu_muc_goc, "frontend");
  const thu_muc_luu_tru = path.join(thu_muc_goc, "backend", "du_lieu_luu_tru");

  return new Promise((giai_quyet) => {
    const may_chu = http.createServer((yeu_cau, phan_hoi) => {
      const url_sach = (yeu_cau.url || "/").split("?")[0];

      if (url_sach === "/cau_hinh_moi_truong.js") {
        phan_hoi.writeHead(200, { "Content-Type": "application/javascript; charset=utf-8" });
        phan_hoi.end('window.__CAU_HINH_FRONTEND__ = { dia_chi_api_backend: "" };');
        return;
      }

      if (url_sach === "/tai_nguyen/du_lieu_cv_tinh.js") {
        phan_hoi.writeHead(200, { "Content-Type": "application/javascript; charset=utf-8" });
        phan_hoi.end("window.__DU_LIEU_CV_TINH__ = " + JSON.stringify(du_lieu_cv) + ";");
        return;
      }

      const ten_tep_sach = url_sach.replace(/^\/+/, "");
      const duong_dan_frontend = path.join(thu_muc_frontend, ten_tep_sach);
      const duong_dan_luu_tru = path.join(thu_muc_luu_tru, path.basename(ten_tep_sach));
      const duong_dan_goc = path.join(thu_muc_goc, path.basename(ten_tep_sach));

      let duong_dan_chon = null;
      if (duong_dan_frontend.startsWith(thu_muc_frontend) && fs.existsSync(duong_dan_frontend) && !fs.statSync(duong_dan_frontend).isDirectory()) {
        duong_dan_chon = duong_dan_frontend;
      } else if (fs.existsSync(duong_dan_luu_tru) && !fs.statSync(duong_dan_luu_tru).isDirectory()) {
        duong_dan_chon = duong_dan_luu_tru;
      } else if (fs.existsSync(duong_dan_goc) && !fs.statSync(duong_dan_goc).isDirectory()) {
        duong_dan_chon = duong_dan_goc;
      }

      if (!duong_dan_chon) {
        phan_hoi.writeHead(404);
        phan_hoi.end("Khong tim thay");
        return;
      }

      const duoi = path.extname(duong_dan_chon).toLowerCase();
      phan_hoi.writeHead(200, { "Content-Type": BANG_MIME[duoi] || "application/octet-stream" });
      fs.createReadStream(duong_dan_chon).pipe(phan_hoi);
    });

    may_chu.listen(0, "127.0.0.1", () => {
      giai_quyet({
        may_chu,
        cong: may_chu.address().port
      });
    });
  });
}

async function tao_buffer_pdf_chuan_ats(thu_muc_goc, du_lieu_tuy_chon) {
  const du_lieu_cv = du_lieu_tuy_chon || doc_cau_hinh_cv(thu_muc_goc);
  const { may_chu, cong } = await mo_may_chu_ket_xuat_tam(thu_muc_goc, du_lieu_cv);
  const duong_dan_trinh_duyet = tim_duong_dan_trinh_duyet();

  const trinh_duyet = await puppeteer.launch({
    executablePath: duong_dan_trinh_duyet,
    headless: "new",
    args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage"]
  });

  try {
    const trang = await trinh_duyet.newPage();
    await trang.setViewport({ width: 794, height: 1123, deviceScaleFactor: 1 });
    await trang.goto("http://127.0.0.1:" + cong + "/ban_in_ats.html", { waitUntil: "networkidle0" });
    await trang.waitForFunction(() => window.__DA_KET_XUAT_ATS__ === true, { timeout: 10000 });
    await trang.emulateMediaType("print");

    const ket_qua_can_chinh = await tu_dong_can_chinh_mot_trang(trang);

    const bo_dem_pdf = await trang.pdf({
      format: "A4",
      preferCSSPageSize: true,
      printBackground: false,
      pageRanges: "1"
    });

    return {
      bo_dem_pdf,
      du_lieu_cv,
      ti_le: ket_qua_can_chinh.ti_le,
      chieu_cao_thuc_te: ket_qua_can_chinh.chieu_cao_thuc_te
    };
  } finally {
    await trinh_duyet.close();
    may_chu.close();
  }
}

async function xuat_pdf_ra_tep(thu_muc_goc, duong_dan_dich_tuy_chon) {
  const ket_qua = await tao_buffer_pdf_chuan_ats(thu_muc_goc);
  const ten_tep_pdf = ket_qua.du_lieu_cv.cau_hinh_chung.ten_tep_pdf || "ho_so_cv_ats.pdf";
  const duong_dan_dich = duong_dan_dich_tuy_chon || path.join(thu_muc_goc, "dau_ra", ten_tep_pdf);

  fs.mkdirSync(path.dirname(duong_dan_dich), { recursive: true });
  fs.writeFileSync(duong_dan_dich, ket_qua.bo_dem_pdf);

  return {
    duong_dan_pdf_dau_ra: duong_dan_dich,
    ti_le: ket_qua.ti_le,
    chieu_cao_thuc_te: ket_qua.chieu_cao_thuc_te
  };
}

if (require.main === module) {
  const thu_muc_goc = path.resolve(__dirname, "..", "..");
  xuat_pdf_ra_tep(thu_muc_goc)
    .then((ket_qua) => {
      console.log(
        "Đã xuất PDF 1 trang chuẩn ATS: " +
          ket_qua.duong_dan_pdf_dau_ra +
          " (tỷ lệ co giãn: " +
          ket_qua.ti_le +
          ", chiều cao: " +
          ket_qua.chieu_cao_thuc_te +
          "px)"
      );
    })
    .catch((loi) => {
      console.error("Lỗi xuất PDF:", loi.message);
      process.exit(1);
    });
}

module.exports = {
  tim_duong_dan_trinh_duyet,
  tao_buffer_pdf_chuan_ats,
  xuat_pdf_ra_tep
};

