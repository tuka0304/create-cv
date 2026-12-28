const fs = require("fs");
const http = require("http");
const path = require("path");
const { chuan_bi_mo_hinh_ai } = require("./tai_mo_hinh_ai");

const thu_muc_frontend = path.resolve(__dirname, "..");
const cong_frontend = Number(process.env.FRONTEND_PORT || process.env.PORT || 3000);
const dia_chi_api_backend = process.env.BACKEND_URL || "http://localhost:4000";

const bang_loai_tep = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".wasm": "application/wasm",
  ".task": "application/octet-stream",
  ".tflite": "application/octet-stream",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml"
};

async function khoi_dong_may_chu_frontend() {
  await chuan_bi_mo_hinh_ai(thu_muc_frontend);

  const may_chu = http.createServer((yeu_cau, phan_hoi) => {
    const duong_dan_url = (yeu_cau.url || "/").split("?")[0];

    if (duong_dan_url === "/cau_hinh_moi_truong.js") {
      phan_hoi.writeHead(200, { "Content-Type": "application/javascript; charset=utf-8" });
      phan_hoi.end(
        "window.__CAU_HINH_FRONTEND__ = " + JSON.stringify({ dia_chi_api_backend: dia_chi_api_backend }) + ";"
      );
      return;
    }

    const tep_yeu_cau = duong_dan_url === "/" ? "index.html" : duong_dan_url.replace(/^\/+/, "");
    const duong_dan_tep = path.join(thu_muc_frontend, tep_yeu_cau);

    if (!duong_dan_tep.startsWith(thu_muc_frontend) || !fs.existsSync(duong_dan_tep) || fs.statSync(duong_dan_tep).isDirectory()) {
      phan_hoi.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      phan_hoi.end("Không tìm thấy tài nguyên Frontend.");
      return;
    }

    const phan_mo_rong = path.extname(duong_dan_tep).toLowerCase();
    phan_hoi.writeHead(200, { "Content-Type": bang_loai_tep[phan_mo_rong] || "application/octet-stream" });
    fs.createReadStream(duong_dan_tep).pipe(phan_hoi);
  });

  may_chu.listen(cong_frontend, () => {
    console.log("Frontend dang chay tai: http://localhost:" + cong_frontend + " (ket noi Backend: " + dia_chi_api_backend + ")");
  });
}

if (require.main === module) {
  khoi_dong_may_chu_frontend();
}

module.exports = {
  khoi_dong_may_chu_frontend
};

