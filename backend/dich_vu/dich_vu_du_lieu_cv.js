const fs = require("fs");
const path = require("path");
const yaml = require("js-yaml");

function lay_duong_dan_cau_hinh(thu_muc_goc) {
  const duong_dan_yaml = path.join(thu_muc_goc, "cv.yaml");
  const duong_dan_json = path.join(thu_muc_goc, "config.json");
  if (fs.existsSync(duong_dan_yaml)) {
    return { duong_dan: duong_dan_yaml, loai: "yaml", ten_tep: "cv.yaml" };
  }
  if (fs.existsSync(duong_dan_json)) {
    return { duong_dan: duong_dan_json, loai: "json", ten_tep: "config.json" };
  }
  throw new Error("Không tìm thấy tệp cấu hình cv.yaml hoặc config.json tại thư mục gốc.");
}

function chuan_hoa_du_lieu_cv(du_lieu_tho, ten_tep_nguon) {
  if (!du_lieu_tho || typeof du_lieu_tho !== "object") {
    throw new Error("Dữ liệu trong " + (ten_tep_nguon || "cấu hình") + " không hợp lệ.");
  }

  const cau_hinh_chung = Object.assign(
    {
      tieu_de_trang: "CV & Portfolio Sinh Viên",
      mau_chu_dao: "#2563eb",
      che_do_mac_dinh: "sang",
      ten_tep_pdf: "ho_so_cv_ats.pdf",
      ngon_ngu_muc_ats: "tieng_viet",
      kieu_mau_cv: "ats_co_dien"
    },
    du_lieu_tho.cau_hinh_chung || {}
  );

  const thong_tin_ca_nhan = Object.assign(
    {
      ho_va_ten: "Chưa nhập họ tên",
      vi_tri_ung_tuyen: "",
      dien_thoai: "",
      email: "",
      dia_chi: "",
      linkedin: "",
      github: "",
      portfolio: "",
      anh_dai_dien_chu: "CV",
      duong_dan_anh: "",
      hien_thi_anh_tren_pdf: false
    },
    du_lieu_tho.thong_tin_ca_nhan || {}
  );

  const dich_vu_lam_cv_dong = Object.assign(
    {
      hien_thi_nut: true,
      nhan_nut_noi: "Liên hệ ngay • Làm CV Web Động",
      tieu_de_hop_thoai: "Đặt Làm CV Web Động Theo Yêu Cầu",
      mo_ta_ngan: "Tư vấn thiết kế CV Web tương tác và tối ưu PDF chuẩn ATS theo ngành học.",
      ten_don_vi_ho_tro: "Dịch vụ CV Web Sinh Viên",
      so_dien_thoai_zalo: "",
      lien_ket_zalo: "",
      lien_ket_facebook: "https://www.facebook.com/phideptrai0304/?locale=vi_VN",
      lien_ket_messenger: "https://www.facebook.com/phideptrai0304/?locale=vi_VN",
      email_nhan_yeu_cau: "",
      danh_sach_goi_dich_vu: []
    },
    du_lieu_tho.dich_vu_lam_cv_dong || {}
  );

  return {
    ten_tep_nguon: ten_tep_nguon || "cv.yaml",
    cau_hinh_chung,
    thong_tin_ca_nhan,
    muc_tieu_nghe_nghiep: du_lieu_tho.muc_tieu_nghe_nghiep || "",
    hoc_van: Array.isArray(du_lieu_tho.hoc_van) ? du_lieu_tho.hoc_van : [],
    ky_nang: Array.isArray(du_lieu_tho.ky_nang) ? du_lieu_tho.ky_nang : [],
    du_an: Array.isArray(du_lieu_tho.du_an) ? du_lieu_tho.du_an : [],
    kinh_nghiem: Array.isArray(du_lieu_tho.kinh_nghiem) ? du_lieu_tho.kinh_nghiem : [],
    chung_chi_giai_thuong: Array.isArray(du_lieu_tho.chung_chi_giai_thuong) ? du_lieu_tho.chung_chi_giai_thuong : [],
    hoat_dong_ngoai_khoa: Array.isArray(du_lieu_tho.hoat_dong_ngoai_khoa) ? du_lieu_tho.hoat_dong_ngoai_khoa : [],
    dich_vu_lam_cv_dong
  };
}

function doc_cau_hinh_cv(thu_muc_goc) {
  const thong_tin_tep = lay_duong_dan_cau_hinh(thu_muc_goc);
  const noi_dung = fs.readFileSync(thong_tin_tep.duong_dan, "utf8");
  const du_lieu_tho = thong_tin_tep.loai === "yaml" ? yaml.load(noi_dung) : JSON.parse(noi_dung);
  return chuan_hoa_du_lieu_cv(du_lieu_tho, thong_tin_tep.ten_tep);
}

function ghi_cau_hinh_cv(thu_muc_goc, du_lieu_moi) {
  const thong_tin_tep = lay_duong_dan_cau_hinh(thu_muc_goc);
  if (thong_tin_tep.loai === "yaml") {
    fs.writeFileSync(thong_tin_tep.duong_dan, yaml.dump(du_lieu_moi, { lineWidth: -1, noRefs: true }), "utf8");
  } else {
    fs.writeFileSync(thong_tin_tep.duong_dan, JSON.stringify(du_lieu_moi, null, 2), "utf8");
  }
  return thong_tin_tep.ten_tep;
}

function cap_nhat_anh_trong_cau_hinh(thu_muc_goc, ten_tep_anh, hien_thi_tren_pdf) {
  const thong_tin_tep = lay_duong_dan_cau_hinh(thu_muc_goc);
  const noi_dung = fs.readFileSync(thong_tin_tep.duong_dan, "utf8");
  const du_lieu_tho = (thong_tin_tep.loai === "yaml" ? yaml.load(noi_dung) : JSON.parse(noi_dung)) || {};

  if (!du_lieu_tho.thong_tin_ca_nhan) {
    du_lieu_tho.thong_tin_ca_nhan = {};
  }
  du_lieu_tho.thong_tin_ca_nhan.duong_dan_anh = ten_tep_anh;
  if (typeof hien_thi_tren_pdf === "boolean") {
    du_lieu_tho.thong_tin_ca_nhan.hien_thi_anh_tren_pdf = hien_thi_tren_pdf;
  }

  return ghi_cau_hinh_cv(thu_muc_goc, du_lieu_tho);
}

function luu_yeu_cau_cv_dong(thu_muc_backend, du_lieu_yeu_cau) {
  const thu_muc_luu_tru = path.join(thu_muc_backend, "du_lieu_luu_tru");
  fs.mkdirSync(thu_muc_luu_tru, { recursive: true });
  const tep_luu_tru = path.join(thu_muc_luu_tru, "danh_sach_yeu_cau_cv_dong.json");

  let danh_sach = [];
  if (fs.existsSync(tep_luu_tru)) {
    try {
      danh_sach = JSON.parse(fs.readFileSync(tep_luu_tru, "utf8"));
      if (!Array.isArray(danh_sach)) danh_sach = [];
    } catch (loi) {
      danh_sach = [];
    }
  }

  const ma_yeu_cau = "YC-" + Date.now();
  const ban_ghi_moi = Object.assign(
    {
      ma_yeu_cau,
      thoi_gian_tao: new Date().toISOString()
    },
    du_lieu_yeu_cau
  );

  danh_sach.push(ban_ghi_moi);
  fs.writeFileSync(tep_luu_tru, JSON.stringify(danh_sach, null, 2), "utf8");
  return ban_ghi_moi;
}

module.exports = {
  chuan_hoa_du_lieu_cv,
  doc_cau_hinh_cv,
  ghi_cau_hinh_cv,
  cap_nhat_anh_trong_cau_hinh,
  luu_yeu_cau_cv_dong
};

