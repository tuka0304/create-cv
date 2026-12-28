const { khoi_dong_may_chu_api } = require("../may_chu_api");
const { khoi_dong_may_chu_frontend } = require("../../frontend/cong_cu_giao_dien/may_chu_frontend");

async function khoi_dong_ca_hai_tang() {
  await khoi_dong_may_chu_api();
  await khoi_dong_may_chu_frontend();
}

khoi_dong_ca_hai_tang().catch((loi) => {
  console.error("Lỗi khởi chạy hệ thống:", loi.message);
  process.exit(1);
});

