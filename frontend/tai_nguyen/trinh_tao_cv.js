(function () {
  var dd = window.dinh_dang_van_ban;
  var thoat = dd.thoat_ky_tu_html;

  var du_lieu_hien_tai = null;
  var du_lieu_mac_dinh = null;
  var che_do_api_hien_tai = false;
  var anh_goc_tam_thoi = "";
  var anh_avatar_github = "";
  var bo_dem_cap_nhat = null;
  var cac_muc_hien_thi = {
    muc_github: true,
    muc_anh_the: true,
    muc_hoc_van: true,
    muc_ky_nang: true,
    muc_kinh_nghiem: true,
    muc_du_an: true,
    muc_chung_chi: true,
    muc_hoat_dong: true
  };

  function sao_chep_sau(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function dat_thong_bao(id_o, noi_dung, loai) {
    var o = document.getElementById(id_o);
    if (!o) return;
    o.textContent = noi_dung || "";
    o.className = "thanh_trang_thai_trinh_tao" + (loai ? " " + loai : "");
  }

  function luu_ban_nhap_tam() {
    try {
      localStorage.setItem("du_lieu_cv_dang_soan", JSON.stringify(du_lieu_hien_tai));
    } catch (loi) {
    }
  }

  function dong_bo_xem_truoc() {
    luu_ban_nhap_tam();
    if (window.ket_xuat_trang_web_tu_du_lieu) {
      window.ket_xuat_trang_web_tu_du_lieu(du_lieu_hien_tai, che_do_api_hien_tai);
    }
    var danh_sach_iframe = [
      document.getElementById("khung_iframe_xem_truoc_form"),
      document.getElementById("khung_iframe_ats_toan_man")
    ];
    danh_sach_iframe.forEach(function (khung) {
      if (khung && khung.contentWindow) {
        khung.contentWindow.postMessage(
          { loai: "CAP_NHAT_DU_LIEU_CV", du_lieu: du_lieu_hien_tai },
          "*"
        );
      }
    });
  }

  function hen_dong_bo_xem_truoc() {
    clearTimeout(bo_dem_cap_nhat);
    bo_dem_cap_nhat = setTimeout(dong_bo_xem_truoc, 180);
  }

  function tach_dong(chuoi) {
    return String(chuoi || "")
      .split(/\r?\n/)
      .map(function (d) {
        return d.trim();
      })
      .filter(Boolean);
  }

  function tach_phay(chuoi) {
    return String(chuoi || "")
      .split(",")
      .map(function (d) {
        return d.trim();
      })
      .filter(Boolean);
  }

  function cap_nhat_o_anh_nho() {
    var khung = document.getElementById("anh_xem_truoc_nho");
    if (!khung) return;
    var nguon =
      du_lieu_hien_tai.thong_tin_ca_nhan.url_anh_hien_thi ||
      du_lieu_hien_tai.thong_tin_ca_nhan.duong_dan_anh ||
      "";
    if (nguon) {
      khung.innerHTML = '<img src="' + thoat(nguon) + '" alt="Ảnh cá nhân 3x4">';
    } else {
      khung.innerHTML = "<span>Chưa có ảnh</span>";
    }
  }

  async function xu_ly_va_gan_anh(du_lieu_url) {
    if (!du_lieu_url) return;
    anh_goc_tam_thoi = du_lieu_url;
    var che_do_anh = (document.getElementById("chon_kieu_anh_3x4") || {}).value || "so_mi_xanh";
    dat_thong_bao("thong_bao_anh_ca_nhan", "Đang xử lý ảnh cá nhân sang chuẩn 3x4...", "");

    try {
      var ket_qua_anh = "";
      if (che_do_anh === "giu_anh_goc") {
        if (window.cat_anh_goc_3x4) {
          ket_qua_anh = await window.cat_anh_goc_3x4(du_lieu_url);
        } else {
          ket_qua_anh = du_lieu_url;
        }
      } else {
        if (!window.xu_ly_anh_the_tu_dong) {
          throw new Error("Bộ xử lý AI ảnh thẻ 3x4 đang tải, vui lòng thử lại sau 1 giây.");
        }
        var tuy_chon = { mau_nen: "xanh_dam", kieu_ao: "so_mi_trang", dinh_dang: "jpeg" };
        if (che_do_anh === "so_mi_trang") {
          tuy_chon.mau_nen = "trang";
        } else if (che_do_anh === "vest_xanh") {
          tuy_chon.mau_nen = "xanh_dam";
          tuy_chon.kieu_ao = "vest_cong_so";
        }
        ket_qua_anh = await window.xu_ly_anh_the_tu_dong(du_lieu_url, tuy_chon);
      }

      du_lieu_hien_tai.thong_tin_ca_nhan.duong_dan_anh = ket_qua_anh;
      delete du_lieu_hien_tai.thong_tin_ca_nhan.url_anh_hien_thi;
      du_lieu_hien_tai.thong_tin_ca_nhan.hien_thi_anh_tren_pdf = true;

      var hop_kiem_pdf = document.getElementById("hop_kiem_anh_vao_pdf_form");
      if (hop_kiem_pdf) hop_kiem_pdf.checked = true;

      cap_nhat_o_anh_nho();
      dong_bo_xem_truoc();
      dat_thong_bao("thong_bao_anh_ca_nhan", "Đã xử lý ảnh 3x4 và gắn vào CV xem trước!", "thanh_cong");
    } catch (loi) {
      dat_thong_bao("thong_bao_anh_ca_nhan", "Lỗi xử lý ảnh: " + loi.message, "loi");
    }
  }

  function ket_xuat_danh_sach_muc_con() {
    var vung_hv = document.getElementById("danh_sach_form_hoc_van");
    if (vung_hv) {
      vung_hv.innerHTML = (du_lieu_hien_tai.hoc_van || [])
        .map(function (hv, idx) {
          return (
            '<div class="khoi_muc_con_lap">' +
            '<div class="dau_muc_con_lap"><span>Học vấn #' +
            (idx + 1) +
            '</span><button type="button" class="nut_nho_xoa" data-xoa-muc="hoc_van" data-chi-so="' +
            idx +
            '">Xóa</button></div>' +
            '<div class="luoi_hai_o">' +
            '<div class="truong_nhap"><label>Trường học</label><input type="text" data-truong-lap="hoc_van.' +
            idx +
            '.truong" value="' +
            thoat(hv.truong) +
            '"></div>' +
            '<div class="truong_nhap"><label>Thời gian</label><input type="text" data-truong-lap="hoc_van.' +
            idx +
            '.thoi_gian" value="' +
            thoat(hv.thoi_gian) +
            '"></div>' +
            "</div>" +
            '<div class="luoi_hai_o">' +
            '<div class="truong_nhap"><label>Chuyên ngành</label><input type="text" data-truong-lap="hoc_van.' +
            idx +
            '.chuyen_nganh" value="' +
            thoat(hv.chuyen_nganh) +
            '"></div>' +
            '<div class="truong_nhap"><label>Điểm GPA</label><input type="text" data-truong-lap="hoc_van.' +
            idx +
            '.diem_gpa" value="' +
            thoat(hv.diem_gpa) +
            '"></div>' +
            "</div>" +
            '<div class="truong_nhap"><label>Thành tích học tập (mỗi dòng 1 ý)</label><textarea data-truong-lap-dong="hoc_van.' +
            idx +
            '.thanh_tich_hoc_tap">' +
            thoat((hv.thanh_tich_hoc_tap || []).join("\n")) +
            "</textarea></div>" +
            "</div>"
          );
        })
        .join("");
    }

    var vung_kn = document.getElementById("danh_sach_form_ky_nang");
    if (vung_kn) {
      vung_kn.innerHTML = (du_lieu_hien_tai.ky_nang || [])
        .map(function (kn, idx) {
          return (
            '<div class="khoi_muc_con_lap">' +
            '<div class="dau_muc_con_lap"><span>Nhóm kỹ năng #' +
            (idx + 1) +
            '</span><button type="button" class="nut_nho_xoa" data-xoa-muc="ky_nang" data-chi-so="' +
            idx +
            '">Xóa</button></div>' +
            '<div class="truong_nhap"><label>Tên nhóm</label><input type="text" data-truong-lap="ky_nang.' +
            idx +
            '.nhom" value="' +
            thoat(kn.nhom) +
            '"></div>' +
            '<div class="truong_nhap"><label>Các kỹ năng (ngăn cách bằng dấu phẩy)</label><input type="text" data-truong-lap-phay="ky_nang.' +
            idx +
            '.danh_sach" value="' +
            thoat((kn.danh_sach || []).join(", ")) +
            '"></div>' +
            "</div>"
          );
        })
        .join("");
    }

    var vung_kng = document.getElementById("danh_sach_form_kinh_nghiem");
    if (vung_kng) {
      vung_kng.innerHTML = (du_lieu_hien_tai.kinh_nghiem || [])
        .map(function (kn, idx) {
          return (
            '<div class="khoi_muc_con_lap">' +
            '<div class="dau_muc_con_lap"><span>Kinh nghiệm #' +
            (idx + 1) +
            '</span><button type="button" class="nut_nho_xoa" data-xoa-muc="kinh_nghiem" data-chi-so="' +
            idx +
            '">Xóa</button></div>' +
            '<div class="luoi_hai_o">' +
            '<div class="truong_nhap"><label>Vị trí công việc</label><input type="text" data-truong-lap="kinh_nghiem.' +
            idx +
            '.vi_tri" value="' +
            thoat(kn.vi_tri) +
            '"></div>' +
            '<div class="truong_nhap"><label>Đơn vị / Công ty</label><input type="text" data-truong-lap="kinh_nghiem.' +
            idx +
            '.don_vi" value="' +
            thoat(kn.don_vi) +
            '"></div>' +
            "</div>" +
            '<div class="luoi_hai_o">' +
            '<div class="truong_nhap"><label>Thời gian</label><input type="text" data-truong-lap="kinh_nghiem.' +
            idx +
            '.thoi_gian" value="' +
            thoat(kn.thoi_gian) +
            '"></div>' +
            '<div class="truong_nhap"><label>Địa điểm</label><input type="text" data-truong-lap="kinh_nghiem.' +
            idx +
            '.dia_diem" value="' +
            thoat(kn.dia_diem) +
            '"></div>' +
            "</div>" +
            '<div class="truong_nhap"><label>Mô tả công việc (mỗi dòng 1 ý)</label><textarea data-truong-lap-dong="kinh_nghiem.' +
            idx +
            '.mo_ta_cong_viec">' +
            thoat((kn.mo_ta_cong_viec || []).join("\n")) +
            "</textarea></div>" +
            "</div>"
          );
        })
        .join("");
    }

    var vung_da = document.getElementById("danh_sach_form_du_an");
    if (vung_da) {
      vung_da.innerHTML = (du_lieu_hien_tai.du_an || [])
        .map(function (da, idx) {
          return (
            '<div class="khoi_muc_con_lap">' +
            '<div class="dau_muc_con_lap"><span>Dự án #' +
            (idx + 1) +
            '</span><button type="button" class="nut_nho_xoa" data-xoa-muc="du_an" data-chi-so="' +
            idx +
            '">Xóa</button></div>' +
            '<div class="luoi_hai_o">' +
            '<div class="truong_nhap"><label>Tên dự án</label><input type="text" data-truong-lap="du_an.' +
            idx +
            '.ten_du_an" value="' +
            thoat(da.ten_du_an) +
            '"></div>' +
            '<div class="truong_nhap"><label>Vai trò</label><input type="text" data-truong-lap="du_an.' +
            idx +
            '.vai_tro" value="' +
            thoat(da.vai_tro) +
            '"></div>' +
            "</div>" +
            '<div class="luoi_hai_o">' +
            '<div class="truong_nhap"><label>Thời gian</label><input type="text" data-truong-lap="du_an.' +
            idx +
            '.thoi_gian" value="' +
            thoat(da.thoi_gian) +
            '"></div>' +
            '<div class="truong_nhap"><label>Công nghệ (ngăn cách dấu phẩy)</label><input type="text" data-truong-lap-phay="du_an.' +
            idx +
            '.cong_nghe" value="' +
            thoat((da.cong_nghe || []).join(", ")) +
            '"></div>' +
            "</div>" +
            '<div class="luoi_hai_o">' +
            '<div class="truong_nhap"><label>Link mã nguồn GitHub</label><input type="url" data-truong-lap="du_an.' +
            idx +
            '.lien_ket_ma_nguon" value="' +
            thoat(da.lien_ket_ma_nguon) +
            '"></div>' +
            '<div class="truong_nhap"><label>Link chạy thử (Demo)</label><input type="url" data-truong-lap="du_an.' +
            idx +
            '.lien_ket_chay_thu" value="' +
            thoat(da.lien_ket_chay_thu) +
            '"></div>' +
            "</div>" +
            '<div class="truong_nhap"><label>Mô tả kết quả (mỗi dòng 1 ý, hỗ trợ **in đậm**)</label><textarea data-truong-lap-dong="du_an.' +
            idx +
            '.mo_ta_ket_qua">' +
            thoat((da.mo_ta_ket_qua || []).join("\n")) +
            "</textarea></div>" +
            "</div>"
          );
        })
        .join("");
    }

    var vung_cc = document.getElementById("danh_sach_form_chung_chi");
    if (vung_cc) {
      vung_cc.innerHTML = (du_lieu_hien_tai.chung_chi_giai_thuong || [])
        .map(function (cc, idx) {
          return (
            '<div class="khoi_muc_con_lap">' +
            '<div class="dau_muc_con_lap"><span>Chứng chỉ / Giải thưởng #' +
            (idx + 1) +
            '</span><button type="button" class="nut_nho_xoa" data-xoa-muc="chung_chi_giai_thuong" data-chi-so="' +
            idx +
            '">Xóa</button></div>' +
            '<div class="truong_nhap"><label>Tên chứng chỉ / giải thưởng</label><input type="text" data-truong-lap="chung_chi_giai_thuong.' +
            idx +
            '.ten" value="' +
            thoat(cc.ten) +
            '"></div>' +
            '<div class="luoi_hai_o">' +
            '<div class="truong_nhap"><label>Tổ chức cấp</label><input type="text" data-truong-lap="chung_chi_giai_thuong.' +
            idx +
            '.to_chuc" value="' +
            thoat(cc.to_chuc) +
            '"></div>' +
            '<div class="truong_nhap"><label>Thời gian</label><input type="text" data-truong-lap="chung_chi_giai_thuong.' +
            idx +
            '.thoi_gian" value="' +
            thoat(cc.thoi_gian) +
            '"></div>' +
            "</div>" +
            "</div>"
          );
        })
        .join("");
    }

    var vung_hd = document.getElementById("danh_sach_form_hoat_dong");
    if (vung_hd) {
      vung_hd.innerHTML = (du_lieu_hien_tai.hoat_dong_ngoai_khoa || [])
        .map(function (hd, idx) {
          return (
            '<div class="khoi_muc_con_lap">' +
            '<div class="dau_muc_con_lap"><span>Hoạt động #' +
            (idx + 1) +
            '</span><button type="button" class="nut_nho_xoa" data-xoa-muc="hoat_dong_ngoai_khoa" data-chi-so="' +
            idx +
            '">Xóa</button></div>' +
            '<div class="luoi_hai_o">' +
            '<div class="truong_nhap"><label>Tổ chức / CLB</label><input type="text" data-truong-lap="hoat_dong_ngoai_khoa.' +
            idx +
            '.to_chuc" value="' +
            thoat(hd.to_chuc) +
            '"></div>' +
            '<div class="truong_nhap"><label>Vai trò</label><input type="text" data-truong-lap="hoat_dong_ngoai_khoa.' +
            idx +
            '.vai_tro" value="' +
            thoat(hd.vai_tro) +
            '"></div>' +
            "</div>" +
            '<div class="truong_nhap"><label>Thời gian</label><input type="text" data-truong-lap="hoat_dong_ngoai_khoa.' +
            idx +
            '.thoi_gian" value="' +
            thoat(hd.thoi_gian) +
            '"></div>' +
            '<div class="truong_nhap"><label>Mô tả ngắn</label><textarea data-truong-lap="hoat_dong_ngoai_khoa.' +
            idx +
            '.mo_ta">' +
            thoat(hd.mo_ta) +
            "</textarea></div>" +
            "</div>"
          );
        })
        .join("");
    }
  }

  function dien_gia_tri_vao_cac_o_co_ban() {
    var cn = du_lieu_hien_tai.thong_tin_ca_nhan || {};
    var chc = du_lieu_hien_tai.cau_hinh_chung || {};
    var map = {
      nhap_cv_ho_ten: cn.ho_va_ten || "",
      nhap_cv_vi_tri: cn.vi_tri_ung_tuyen || "",
      nhap_cv_dien_thoai: cn.dien_thoai || "",
      nhap_cv_email: cn.email || "",
      nhap_cv_dia_chi: cn.dia_chi || "",
      nhap_cv_github: cn.github || "",
      nhap_cv_linkedin: cn.linkedin || "",
      nhap_cv_portfolio: cn.portfolio || "",
      nhap_cv_muc_tieu: du_lieu_hien_tai.muc_tieu_nghe_nghiep || "",
      nhap_cv_ngon_ngu_ats: chc.ngon_ngu_muc_ats || "tieng_viet",
      nhap_cv_mau_chu_dao: chc.mau_chu_dao || "#2563eb"
    };
    Object.keys(map).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.value = map[id];
    });
    var hop_kiem_pdf = document.getElementById("hop_kiem_anh_vao_pdf_form");
    if (hop_kiem_pdf) {
      hop_kiem_pdf.checked = Boolean(cn.hien_thi_anh_tren_pdf);
    }
    cap_nhat_o_anh_nho();
  }

  function can_chinh_ti_le_khung_xem_truoc() {
    var khung_cuon = document.getElementById("khung_cuon_giay_a4");
    var iframe = document.getElementById("khung_iframe_xem_truoc_form");
    if (!khung_cuon || !iframe) return;
    var rong_kha_dung = Math.max(260, khung_cuon.clientWidth - 22);
    var ti_le = Math.min(1, rong_kha_dung / 794);
    iframe.style.transform = "scale(" + ti_le.toFixed(3) + ")";
    iframe.style.height = Math.round(1123 * ti_le) + "px";
    iframe.style.marginBottom = Math.round(-1123 * (1 - ti_le)) + "px";
  }

  function tao_mo_phong_mau_html(mau) {
    var la_co_dien = mau.ma_mau === "ats_co_dien";
    var co_anh_trai = mau.ma_mau === "ats_anh_the_tieu_chuan";
    var co_anh_phai = mau.ma_mau === "ats_hien_dai";
    var mau_nhan = mau.mau_chu_dao_goi_y || "#2563eb";
    var kieu_tieu_de_muc =
      mau.ma_mau === "ats_hien_dai"
        ? "border-left:3px solid " + mau_nhan + ";color:" + mau_nhan + ";"
        : mau.ma_mau === "ats_anh_the_tieu_chuan"
          ? "background:#f1f5f9;border-left:3px solid " + mau_nhan + ";color:#0f172a;"
          : "border-bottom:1px solid #334155;color:#0f172a;";

    return (
      '<div class="khung_mo_phong_a4" style="' +
      (la_co_dien ? "font-family:Georgia,serif;" : "") +
      '">' +
      '<div class="mini_dau ' +
      (la_co_dien ? "mini_dau_giua" : "") +
      '" style="border-bottom-color:' +
      (la_co_dien ? "#111827" : mau_nhan) +
      ';">' +
      (co_anh_trai ? '<div class="mini_anh_the"></div>' : "") +
      '<div style="flex:1;">' +
      '<div class="mini_ten" style="color:' +
      (mau.ma_mau === "ats_hien_dai" ? mau_nhan : "#111827") +
      ';">' +
      thoat(mau.du_lieu_mau_goi_y.thong_tin_ca_nhan.ho_va_ten) +
      "</div>" +
      '<div style="font-size:0.65rem;color:#475569;">' +
      thoat(mau.du_lieu_mau_goi_y.thong_tin_ca_nhan.vi_tri_ung_tuyen) +
      "</div>" +
      "</div>" +
      (co_anh_phai ? '<div class="mini_anh_the"></div>' : "") +
      "</div>" +
      '<div class="mini_muc" style="' +
      kieu_tieu_de_muc +
      '">' +
      (mau.ngon_ngu_muc_ats === "tieng_anh" ? "EDUCATION" : "HỌC VẤN") +
      "</div>" +
      '<div class="mini_dong_dai"></div><div class="mini_dong_ngan"></div>' +
      '<div class="mini_muc" style="' +
      kieu_tieu_de_muc +
      '">' +
      (mau.ngon_ngu_muc_ats === "tieng_anh" ? "SKILLS & PROJECTS" : "KỸ NĂNG & DỰ ÁN") +
      "</div>" +
      '<div class="mini_dong_dai"></div><div class="mini_dong_ngan"></div><div class="mini_dong_dai"></div>' +
      '<div class="mini_muc" style="' +
      kieu_tieu_de_muc +
      '">' +
      (mau.ngon_ngu_muc_ats === "tieng_anh" ? "EXPERIENCE" : "KINH NGHIỆM") +
      "</div>" +
      '<div class="mini_dong_dai"></div><div class="mini_dong_ngan"></div>' +
      "</div>"
    );
  }

  function ve_khoi_chon_mau_cv() {
    var khoi_chon = document.getElementById("khoi_chon_mau_cv");
    if (!khoi_chon || !window.kho_mau_cv) return;
    var kieu_dang_chon = (du_lieu_hien_tai.cau_hinh_chung && du_lieu_hien_tai.cau_hinh_chung.kieu_mau_cv) || "ats_co_dien";
    var danh_sach = window.kho_mau_cv.DANH_SACH_MAU_CV;

    khoi_chon.innerHTML =
      '<div class="tieu_de_trang_chon_mau">' +
      "<div>" +
      "<h1>Chọn Mẫu CV Chuẩn ATS Dành Cho Sinh Viên</h1>" +
      "<p>Chọn một mẫu phù hợp với ngành học của bạn, sau đó điền thông tin (hoặc lấy nhanh từ link GitHub, tải ảnh cá nhân 3x4) và bấm Xuất PDF 1 trang chuẩn chỉnh.</p>" +
      "</div>" +
      '<button type="button" class="nut_bam nut_chinh" id="nut_tiep_tuc_ban_nhap">Tiếp tục nhập với mẫu đang chọn</button>' +
      "</div>" +
      '<div class="luoi_mau_cv">' +
      danh_sach
        .map(function (mau) {
          var dang_chon = mau.ma_mau === kieu_dang_chon;
          return (
            '<article class="the_mau_cv ' +
            (dang_chon ? "dang_duoc_chon" : "") +
            '">' +
            tao_mo_phong_mau_html(mau) +
            '<span class="nhan_nganh_mau">' +
            thoat(mau.nhom_nganh) +
            "</span>" +
            '<h3 style="font-size:1.02rem;font-weight:800;">' +
            thoat(mau.ten_mau) +
            "</h3>" +
            '<p style="font-size:0.86rem;color:var(--mau_chu_phu);">' +
            thoat(mau.mo_ta_mau) +
            "</p>" +
            '<div class="nhom_nut_the_mau">' +
            '<button type="button" class="nut_bam nut_chinh" data-chon-mau-cv="' +
            thoat(mau.ma_mau) +
            '" data-kem-du-lieu="0">Chọn mẫu này & Điền thông tin</button>' +
            '<button type="button" class="nut_bam nut_vien" data-chon-mau-cv="' +
            thoat(mau.ma_mau) +
            '" data-kem-du-lieu="1">Dùng kèm nội dung gợi ý của mẫu</button>' +
            "</div>" +
            "</article>"
          );
        })
        .join("") +
      "</div>";

    var nut_tiep = document.getElementById("nut_tiep_tuc_ban_nhap");
    if (nut_tiep) {
      nut_tiep.addEventListener("click", function () {
        if (window.chuyen_tab_xem_cv) window.chuyen_tab_xem_cv("tao_cv");
      });
    }

    khoi_chon.querySelectorAll("[data-chon-mau-cv]").forEach(function (nut) {
      nut.addEventListener("click", function () {
        var ma_mau = nut.getAttribute("data-chon-mau-cv");
        var kem_du_lieu = nut.getAttribute("data-kem-du-lieu") === "1";
        ap_dung_mau_cv(ma_mau, kem_du_lieu);
        if (window.chuyen_tab_xem_cv) window.chuyen_tab_xem_cv("tao_cv");
      });
    });
  }

  function ap_dung_hien_thi_cac_muc_form() {
    var ban_do_id = {
      muc_github: "phan_nhap_github",
      muc_anh_the: "phan_nhap_anh_3x4",
      muc_hoc_van: "phan_nhap_hoc_van",
      muc_ky_nang: "phan_nhap_ky_nang",
      muc_kinh_nghiem: "phan_nhap_kinh_nghiem",
      muc_du_an: "phan_nhap_du_an",
      muc_chung_chi: "phan_nhap_chung_chi",
      muc_hoat_dong: "phan_nhap_hoat_dong"
    };
    Object.keys(ban_do_id).forEach(function (khoa) {
      var el = document.getElementById(ban_do_id[khoa]);
      if (el) {
        el.classList.toggle("an_khoi", !cac_muc_hien_thi[khoa]);
      }
      var hop_kiem = document.querySelector('[data-cong-tac-muc="' + khoa + '"]');
      if (hop_kiem) {
        hop_kiem.checked = Boolean(cac_muc_hien_thi[khoa]);
      }
    });
  }

  function ap_dung_mau_cv(ma_mau, kem_du_lieu_mau) {
    if (!window.kho_mau_cv) return;
    var mau = window.kho_mau_cv.tim_mau_theo_ma(ma_mau);
    du_lieu_hien_tai.cau_hinh_chung.kieu_mau_cv = mau.ma_mau;
    du_lieu_hien_tai.cau_hinh_chung.mau_chu_dao = mau.mau_chu_dao_goi_y;
    du_lieu_hien_tai.cau_hinh_chung.ngon_ngu_muc_ats = mau.ngon_ngu_muc_ats;

    if (mau.cac_muc_bat_mac_dinh) {
      cac_muc_hien_thi = Object.assign({}, cac_muc_hien_thi, mau.cac_muc_bat_mac_dinh);
    }

    if (mau.bat_anh_3x4_mac_dinh && du_lieu_hien_tai.thong_tin_ca_nhan.duong_dan_anh) {
      du_lieu_hien_tai.thong_tin_ca_nhan.hien_thi_anh_tren_pdf = true;
    }

    if (kem_du_lieu_mau && mau.du_lieu_mau_goi_y) {
      var goi_y = mau.du_lieu_mau_goi_y;
      du_lieu_hien_tai.thong_tin_ca_nhan = Object.assign(
        {},
        du_lieu_hien_tai.thong_tin_ca_nhan,
        goi_y.thong_tin_ca_nhan || {}
      );
      if (goi_y.muc_tieu_nghe_nghiep) du_lieu_hien_tai.muc_tieu_nghe_nghiep = goi_y.muc_tieu_nghe_nghiep;
      if (Array.isArray(goi_y.hoc_van)) du_lieu_hien_tai.hoc_van = sao_chep_sau(goi_y.hoc_van);
      if (Array.isArray(goi_y.ky_nang)) du_lieu_hien_tai.ky_nang = sao_chep_sau(goi_y.ky_nang);
    }

    var o_doi_nhanh = document.getElementById("chon_nhanh_mau_trong_form");
    if (o_doi_nhanh) o_doi_nhanh.value = mau.ma_mau;
    var nhan_ten_mau = document.getElementById("ten_mau_dang_chon_hien_tai");
    if (nhan_ten_mau) nhan_ten_mau.textContent = mau.ten_mau;

    dien_gia_tri_vao_cac_o_co_ban();
    ket_xuat_danh_sach_muc_con();
    ap_dung_hien_thi_cac_muc_form();
    ve_khoi_chon_mau_cv();
    dong_bo_xem_truoc();
  }

  function ve_khung_trinh_tao_cv() {
    var khoi = document.getElementById("khoi_tao_cv_truc_quan");
    if (!khoi) return;
    var mau_hien_tai = window.kho_mau_cv
      ? window.kho_mau_cv.tim_mau_theo_ma((du_lieu_hien_tai.cau_hinh_chung && du_lieu_hien_tai.cau_hinh_chung.kieu_mau_cv) || "ats_co_dien")
      : { ma_mau: "ats_co_dien", ten_mau: "Mẫu Harvard Cổ Điển" };
    var danh_sach_mau = window.kho_mau_cv ? window.kho_mau_cv.DANH_SACH_MAU_CV : [];

    khoi.innerHTML =
      '<div class="cot_bieu_mau_cv">' +
      '<section class="thanh_trang_thai_mau_dang_dung">' +
      '<div class="hang_tren_mau_dang_dung">' +
      '<div><span style="font-size:0.8rem;color:var(--mau_chu_phu);display:block;">Mẫu CV đang sử dụng</span><strong id="ten_mau_dang_chon_hien_tai">' +
      thoat(mau_hien_tai.ten_mau) +
      "</strong></div>" +
      '<div class="nhom_tac_vu_nhanh">' +
      '<select id="chon_nhanh_mau_trong_form" class="o_nhap_chuan" style="width:auto;min-width:210px;">' +
      danh_sach_mau
        .map(function (m) {
          return (
            '<option value="' +
            thoat(m.ma_mau) +
            '" ' +
            (m.ma_mau === mau_hien_tai.ma_mau ? "selected" : "") +
            ">" +
            thoat(m.ten_mau) +
            "</option>"
          );
        })
        .join("") +
      "</select>" +
      '<button type="button" class="nut_bam nut_vien" id="nut_quay_lai_chon_mau">Đổi mẫu khác</button>' +
      "</div>" +
      "</div>" +
      '<div class="nhom_cong_tac_muc">' +
      '<label class="nhan_cong_tac_muc"><input type="checkbox" data-cong-tac-muc="muc_github" checked><span>Link GitHub</span></label>' +
      '<label class="nhan_cong_tac_muc"><input type="checkbox" data-cong-tac-muc="muc_anh_the" checked><span>Ảnh thẻ 3x4</span></label>' +
      '<label class="nhan_cong_tac_muc"><input type="checkbox" data-cong-tac-muc="muc_hoc_van" checked><span>Học vấn</span></label>' +
      '<label class="nhan_cong_tac_muc"><input type="checkbox" data-cong-tac-muc="muc_ky_nang" checked><span>Kỹ năng</span></label>' +
      '<label class="nhan_cong_tac_muc"><input type="checkbox" data-cong-tac-muc="muc_kinh_nghiem" checked><span>Kinh nghiệm</span></label>' +
      '<label class="nhan_cong_tac_muc"><input type="checkbox" data-cong-tac-muc="muc_du_an" checked><span>Dự án</span></label>' +
      '<label class="nhan_cong_tac_muc"><input type="checkbox" data-cong-tac-muc="muc_chung_chi" checked><span>Chứng chỉ</span></label>' +
      '<label class="nhan_cong_tac_muc"><input type="checkbox" data-cong-tac-muc="muc_hoat_dong" checked><span>Hoạt động</span></label>' +
      "</div>" +
      "</section>" +
      '<section class="the_nhap_lieu" id="phan_nhap_github">' +
      '<h2 class="tieu_de_phan_nhap"><span>1. Nhập nhanh từ Link GitHub</span></h2>' +
      '<div class="hang_nhap_github">' +
      '<input type="text" id="nhap_link_github_nhanh" placeholder="Dán link GitHub (vd: https://github.com/tuka0304)">' +
      '<button type="button" class="nut_bam nut_chinh" id="nut_lay_tu_github">Lấy thông tin từ GitHub</button>' +
      "</div>" +
      '<div class="thanh_trang_thai_trinh_tao" id="thong_bao_github"></div>' +
      "</section>" +
      '<section class="the_nhap_lieu" id="phan_nhap_anh_3x4">' +
      '<h2 class="tieu_de_phan_nhap"><span>2. Ảnh cá nhân & Tự tạo ảnh thẻ 3x4</span></h2>' +
      '<div class="khung_tai_anh_nhanh">' +
      '<div class="anh_xem_truoc_nho" id="anh_xem_truoc_nho"><span>Chưa có ảnh</span></div>' +
      "<div>" +
      '<div class="nhom_nut_anh_nhanh">' +
      '<label class="nut_bam nut_chinh" for="tep_anh_ca_nhan_form" style="cursor:pointer;">Chọn ảnh từ máy<input type="file" id="tep_anh_ca_nhan_form" accept="image/*" class="an_khoi"></label>' +
      '<button type="button" class="nut_bam nut_vien an_khoi" id="nut_dung_avatar_github">Dùng ảnh GitHub</button>' +
      '<button type="button" class="nut_bam nut_vien" id="nut_xoa_anh_form">Xóa ảnh</button>' +
      "</div>" +
      '<div class="truong_nhap" style="margin-bottom:8px;">' +
      '<label for="chon_kieu_anh_3x4">Kiểu xử lý ảnh gắn vào CV</label>' +
      '<select id="chon_kieu_anh_3x4">' +
      '<option value="so_mi_xanh">Tự động mặc Áo sơ mi trắng • Nền xanh 3x4</option>' +
      '<option value="so_mi_trang">Tự động mặc Áo sơ mi trắng • Nền trắng 3x4</option>' +
      '<option value="vest_xanh">Tự động mặc Áo Vest công sở • Nền xanh 3x4</option>' +
      '<option value="giu_anh_goc">Giữ nguyên ảnh gốc (chỉ cắt khung 3x4)</option>' +
      "</select>" +
      "</div>" +
      '<label class="hop_kiem_dong"><input type="checkbox" id="hop_kiem_anh_vao_pdf_form"><span>Đính kèm ảnh cá nhân 3x4 vào file PDF ATS</span></label>' +
      "</div>" +
      "</div>" +
      '<div class="thanh_trang_thai_trinh_tao" id="thong_bao_anh_ca_nhan"></div>' +
      "</section>" +
      '<section class="the_nhap_lieu">' +
      '<h2 class="tieu_de_phan_nhap"><span>3. Thông tin cá nhân & Mục tiêu</span></h2>' +
      '<div class="luoi_hai_o">' +
      '<div class="truong_nhap"><label for="nhap_cv_ho_ten">Họ và tên</label><input type="text" id="nhap_cv_ho_ten"></div>' +
      '<div class="truong_nhap"><label for="nhap_cv_vi_tri">Vị trí ứng tuyển</label><input type="text" id="nhap_cv_vi_tri"></div>' +
      "</div>" +
      '<div class="luoi_hai_o">' +
      '<div class="truong_nhap"><label for="nhap_cv_dien_thoai">Số điện thoại</label><input type="text" id="nhap_cv_dien_thoai"></div>' +
      '<div class="truong_nhap"><label for="nhap_cv_email">Email</label><input type="email" id="nhap_cv_email"></div>' +
      "</div>" +
      '<div class="luoi_hai_o">' +
      '<div class="truong_nhap"><label for="nhap_cv_dia_chi">Địa chỉ</label><input type="text" id="nhap_cv_dia_chi"></div>' +
      '<div class="truong_nhap"><label for="nhap_cv_github">Link GitHub</label><input type="url" id="nhap_cv_github"></div>' +
      "</div>" +
      '<div class="luoi_hai_o">' +
      '<div class="truong_nhap"><label for="nhap_cv_linkedin">Link LinkedIn</label><input type="url" id="nhap_cv_linkedin"></div>' +
      '<div class="truong_nhap"><label for="nhap_cv_portfolio">Link Portfolio</label><input type="url" id="nhap_cv_portfolio"></div>' +
      "</div>" +
      '<div class="luoi_hai_o">' +
      '<div class="truong_nhap"><label for="nhap_cv_ngon_ngu_ats">Ngôn ngữ tiêu đề PDF ATS</label><select id="nhap_cv_ngon_ngu_ats"><option value="tieng_viet">Tiếng Việt</option><option value="tieng_anh">Tiếng Anh (English)</option></select></div>' +
      '<div class="truong_nhap"><label for="nhap_cv_mau_chu_dao">Màu chủ đạo Web & Mẫu</label><input type="color" id="nhap_cv_mau_chu_dao" style="height:38px;padding:2px;"></div>' +
      "</div>" +
      '<div class="truong_nhap"><label for="nhap_cv_muc_tieu">Mục tiêu nghề nghiệp (hỗ trợ **in đậm**)</label><textarea id="nhap_cv_muc_tieu"></textarea></div>' +
      "</section>" +
      '<section class="the_nhap_lieu" id="phan_nhap_hoc_van">' +
      '<h2 class="tieu_de_phan_nhap"><span>4. Học vấn</span><button type="button" class="nut_nho_them" data-them-muc="hoc_van">+ Thêm trường</button></h2>' +
      '<div id="danh_sach_form_hoc_van"></div>' +
      "</section>" +
      '<section class="the_nhap_lieu" id="phan_nhap_ky_nang">' +
      '<h2 class="tieu_de_phan_nhap"><span>5. Kỹ năng chuyên môn</span><button type="button" class="nut_nho_them" data-them-muc="ky_nang">+ Thêm nhóm</button></h2>' +
      '<div id="danh_sach_form_ky_nang"></div>' +
      "</section>" +
      '<section class="the_nhap_lieu" id="phan_nhap_kinh_nghiem">' +
      '<h2 class="tieu_de_phan_nhap"><span>6. Kinh nghiệm làm việc</span><button type="button" class="nut_nho_them" data-them-muc="kinh_nghiem">+ Thêm kinh nghiệm</button></h2>' +
      '<div id="danh_sach_form_kinh_nghiem"></div>' +
      "</section>" +
      '<section class="the_nhap_lieu" id="phan_nhap_du_an">' +
      '<h2 class="tieu_de_phan_nhap"><span>7. Dự án tiêu biểu</span><button type="button" class="nut_nho_them" data-them-muc="du_an">+ Thêm dự án</button></h2>' +
      '<div id="danh_sach_form_du_an"></div>' +
      "</section>" +
      '<section class="the_nhap_lieu" id="phan_nhap_chung_chi">' +
      '<h2 class="tieu_de_phan_nhap"><span>8. Chứng chỉ & Giải thưởng</span><button type="button" class="nut_nho_them" data-them-muc="chung_chi_giai_thuong">+ Thêm mục</button></h2>' +
      '<div id="danh_sach_form_chung_chi"></div>' +
      "</section>" +
      '<section class="the_nhap_lieu" id="phan_nhap_hoat_dong">' +
      '<h2 class="tieu_de_phan_nhap"><span>9. Hoạt động ngoại khóa</span><button type="button" class="nut_nho_them" data-them-muc="hoat_dong_ngoai_khoa">+ Thêm hoạt động</button></h2>' +
      '<div id="danh_sach_form_hoat_dong"></div>' +
      "</section>" +
      '<div class="thanh_hanh_dong_cuoi_form">' +
      '<div class="nhom_tac_vu_nhanh">' +
      '<button type="button" class="nut_bam nut_chinh" id="nut_xuat_pdf_form">Xuất PDF Chuẩn ATS (1 Trang)</button>' +
      '<button type="button" class="nut_bam nut_vien" id="nut_luu_cau_hinh_form">Lưu cấu hình</button>' +
      '<button type="button" class="nut_bam nut_vien" id="nut_khoi_phuc_mac_dinh">Khôi phục mẫu</button>' +
      "</div>" +
      '<div class="thanh_trang_thai_trinh_tao" id="thong_bao_xuat_pdf" style="margin-top:0;"></div>' +
      "</div>" +
      "</div>" +
      '<aside class="cot_xem_truoc_truc_tiep">' +
      '<div class="dau_xem_truoc_truc_tiep">' +
      "<strong>Xem trước Bản PDF Chuẩn ATS (1 Trang A4)</strong>" +
      '<button type="button" class="nut_bam nut_chinh" id="nut_xuat_pdf_cot_xem_truoc">Xuất PDF ngay</button>' +
      "</div>" +
      '<div class="khung_cuon_giay_a4" id="khung_cuon_giay_a4">' +
      '<iframe class="khung_iframe_truc_tiep" id="khung_iframe_xem_truoc_form" src="ban_in_ats.html?dung_ban_nhap=1" title="Xem trước CV PDF ATS"></iframe>' +
      "</div>" +
      "</aside>";

    dien_gia_tri_vao_cac_o_co_ban();
    ket_xuat_danh_sach_muc_con();
    ap_dung_hien_thi_cac_muc_form();
    gan_su_kien_cho_form();
    setTimeout(can_chinh_ti_le_khung_xem_truoc, 80);
  }

  function gan_su_kien_cho_form() {
    var chon_nhanh_mau = document.getElementById("chon_nhanh_mau_trong_form");
    if (chon_nhanh_mau) {
      chon_nhanh_mau.addEventListener("change", function () {
        ap_dung_mau_cv(chon_nhanh_mau.value, false);
      });
    }

    var nut_quay_lai = document.getElementById("nut_quay_lai_chon_mau");
    if (nut_quay_lai) {
      nut_quay_lai.addEventListener("click", function () {
        if (window.chuyen_tab_xem_cv) window.chuyen_tab_xem_cv("chon_mau");
      });
    }

    document.querySelectorAll("[data-cong-tac-muc]").forEach(function (hop) {
      hop.addEventListener("change", function () {
        var khoa = hop.getAttribute("data-cong-tac-muc");
        cac_muc_hien_thi[khoa] = hop.checked;
        ap_dung_hien_thi_cac_muc_form();
      });
    });

    var lien_ket_co_ban = {
      nhap_cv_ho_ten: function (v) {
        du_lieu_hien_tai.thong_tin_ca_nhan.ho_va_ten = v;
        var cac_tu = String(v || "").trim().split(/\s+/);
        if (cac_tu.length >= 2) {
          du_lieu_hien_tai.thong_tin_ca_nhan.anh_dai_dien_chu = (cac_tu[0][0] + cac_tu[cac_tu.length - 1][0]).toUpperCase();
        }
      },
      nhap_cv_vi_tri: function (v) {
        du_lieu_hien_tai.thong_tin_ca_nhan.vi_tri_ung_tuyen = v;
      },
      nhap_cv_dien_thoai: function (v) {
        du_lieu_hien_tai.thong_tin_ca_nhan.dien_thoai = v;
      },
      nhap_cv_email: function (v) {
        du_lieu_hien_tai.thong_tin_ca_nhan.email = v;
      },
      nhap_cv_dia_chi: function (v) {
        du_lieu_hien_tai.thong_tin_ca_nhan.dia_chi = v;
      },
      nhap_cv_github: function (v) {
        du_lieu_hien_tai.thong_tin_ca_nhan.github = v;
      },
      nhap_cv_linkedin: function (v) {
        du_lieu_hien_tai.thong_tin_ca_nhan.linkedin = v;
      },
      nhap_cv_portfolio: function (v) {
        du_lieu_hien_tai.thong_tin_ca_nhan.portfolio = v;
      },
      nhap_cv_muc_tieu: function (v) {
        du_lieu_hien_tai.muc_tieu_nghe_nghiep = v;
      },
      nhap_cv_ngon_ngu_ats: function (v) {
        du_lieu_hien_tai.cau_hinh_chung.ngon_ngu_muc_ats = v;
      },
      nhap_cv_mau_chu_dao: function (v) {
        du_lieu_hien_tai.cau_hinh_chung.mau_chu_dao = v;
      }
    };

    Object.keys(lien_ket_co_ban).forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("input", function () {
        lien_ket_co_ban[id](el.value);
        hen_dong_bo_xem_truoc();
      });
      el.addEventListener("change", function () {
        lien_ket_co_ban[id](el.value);
        dong_bo_xem_truoc();
      });
    });

    var hop_kiem_pdf = document.getElementById("hop_kiem_anh_vao_pdf_form");
    if (hop_kiem_pdf) {
      hop_kiem_pdf.addEventListener("change", function () {
        du_lieu_hien_tai.thong_tin_ca_nhan.hien_thi_anh_tren_pdf = hop_kiem_pdf.checked;
        dong_bo_xem_truoc();
      });
    }

    var tep_anh = document.getElementById("tep_anh_ca_nhan_form");
    if (tep_anh) {
      tep_anh.addEventListener("change", function (e) {
        var file = e.target.files && e.target.files[0];
        if (!file) return;
        var doc = new FileReader();
        doc.onload = function (ev) {
          xu_ly_va_gan_anh(ev.target.result);
        };
        doc.readAsDataURL(file);
      });
    }

    var chon_kieu_anh = document.getElementById("chon_kieu_anh_3x4");
    if (chon_kieu_anh) {
      chon_kieu_anh.addEventListener("change", function () {
        if (anh_goc_tam_thoi) {
          xu_ly_va_gan_anh(anh_goc_tam_thoi);
        }
      });
    }

    var nut_xoa_anh = document.getElementById("nut_xoa_anh_form");
    if (nut_xoa_anh) {
      nut_xoa_anh.addEventListener("click", function () {
        anh_goc_tam_thoi = "";
        du_lieu_hien_tai.thong_tin_ca_nhan.duong_dan_anh = "";
        delete du_lieu_hien_tai.thong_tin_ca_nhan.url_anh_hien_thi;
        du_lieu_hien_tai.thong_tin_ca_nhan.hien_thi_anh_tren_pdf = false;
        if (hop_kiem_pdf) hop_kiem_pdf.checked = false;
        cap_nhat_o_anh_nho();
        dong_bo_xem_truoc();
        dat_thong_bao("thong_bao_anh_ca_nhan", "Đã gỡ ảnh khỏi CV.", "");
      });
    }

    var nut_avatar_gh = document.getElementById("nut_dung_avatar_github");
    if (nut_avatar_gh) {
      nut_avatar_gh.addEventListener("click", function () {
        if (anh_avatar_github) {
          xu_ly_va_gan_anh(anh_avatar_github);
        }
      });
    }

    var nut_lay_github = document.getElementById("nut_lay_tu_github");
    if (nut_lay_github) {
      nut_lay_github.addEventListener("click", async function () {
        var o_nhap = document.getElementById("nhap_link_github_nhanh");
        var gia_tri = o_nhap ? o_nhap.value.trim() : "";
        dat_thong_bao("thong_bao_github", "Đang lấy dữ liệu hồ sơ và dự án từ GitHub...", "");
        try {
          var kq = await window.ket_noi_api.lay_thong_tin_github(gia_tri);
          var tt = kq.thong_tin_ca_nhan || {};
          if (tt.ho_va_ten) du_lieu_hien_tai.thong_tin_ca_nhan.ho_va_ten = tt.ho_va_ten;
          if (tt.email) du_lieu_hien_tai.thong_tin_ca_nhan.email = tt.email;
          if (tt.dia_chi) du_lieu_hien_tai.thong_tin_ca_nhan.dia_chi = tt.dia_chi;
          if (tt.github) du_lieu_hien_tai.thong_tin_ca_nhan.github = tt.github;
          if (tt.portfolio) du_lieu_hien_tai.thong_tin_ca_nhan.portfolio = tt.portfolio;
          if (tt.anh_dai_dien_chu) du_lieu_hien_tai.thong_tin_ca_nhan.anh_dai_dien_chu = tt.anh_dai_dien_chu;
          if (kq.muc_tieu_nghe_nghiep) du_lieu_hien_tai.muc_tieu_nghe_nghiep = kq.muc_tieu_nghe_nghiep;
          if (Array.isArray(kq.ky_nang) && kq.ky_nang.length) {
            du_lieu_hien_tai.ky_nang = kq.ky_nang;
          }
          if (Array.isArray(kq.du_an) && kq.du_an.length) {
            du_lieu_hien_tai.du_an = kq.du_an;
          }
          if (tt.anh_dai_dien_github) {
            anh_avatar_github = tt.anh_dai_dien_github;
            if (nut_avatar_gh) nut_avatar_gh.classList.remove("an_khoi");
          }

          dien_gia_tri_vao_cac_o_co_ban();
          ket_xuat_danh_sach_muc_con();
          dong_bo_xem_truoc();
          dat_thong_bao(
            "thong_bao_github",
            "Đã điền thông tin cá nhân, kỹ năng và " + (kq.du_an || []).length + " dự án từ GitHub!",
            "thanh_cong"
          );
        } catch (loi) {
          dat_thong_bao("thong_bao_github", "Lỗi: " + loi.message, "loi");
        }
      });
    }

    var cot_form = document.querySelector(".cot_bieu_mau_cv");
    if (cot_form) {
      cot_form.addEventListener("input", function (e) {
        var muc_tieu = e.target;
        var duong_dan =
          muc_tieu.getAttribute("data-truong-lap") ||
          muc_tieu.getAttribute("data-truong-lap-dong") ||
          muc_tieu.getAttribute("data-truong-lap-phay");
        if (!duong_dan) return;
        var phan = duong_dan.split(".");
        var mang = du_lieu_hien_tai[phan[0]];
        var idx = Number(phan[1]);
        if (!Array.isArray(mang) || !mang[idx]) return;
        if (muc_tieu.hasAttribute("data-truong-lap-dong")) {
          mang[idx][phan[2]] = tach_dong(muc_tieu.value);
        } else if (muc_tieu.hasAttribute("data-truong-lap-phay")) {
          mang[idx][phan[2]] = tach_phay(muc_tieu.value);
        } else {
          mang[idx][phan[2]] = muc_tieu.value;
        }
        hen_dong_bo_xem_truoc();
      });

      cot_form.addEventListener("click", function (e) {
        var nut_them = e.target.closest("[data-them-muc]");
        if (nut_them) {
          var khoa = nut_them.getAttribute("data-them-muc");
          if (!Array.isArray(du_lieu_hien_tai[khoa])) du_lieu_hien_tai[khoa] = [];
          var mau_rong = {
            hoc_van: { truong: "", chuyen_nganh: "", thoi_gian: "", diem_gpa: "", thanh_tich_hoc_tap: [] },
            ky_nang: { nhom: "", danh_sach: [] },
            kinh_nghiem: { don_vi: "", vi_tri: "", thoi_gian: "", dia_diem: "", mo_ta_cong_viec: [] },
            du_an: {
              ten_du_an: "",
              vai_tro: "",
              thoi_gian: "",
              cong_nghe: [],
              lien_ket_ma_nguon: "",
              lien_ket_chay_thu: "",
              mo_ta_ket_qua: []
            },
            chung_chi_giai_thuong: { ten: "", to_chuc: "", thoi_gian: "" },
            hoat_dong_ngoai_khoa: { to_chuc: "", vai_tro: "", thoi_gian: "", mo_ta: "" }
          };
          du_lieu_hien_tai[khoa].push(mau_rong[khoa] || {});
          ket_xuat_danh_sach_muc_con();
          dong_bo_xem_truoc();
          return;
        }

        var nut_xoa = e.target.closest("[data-xoa-muc]");
        if (nut_xoa) {
          var khoa_xoa = nut_xoa.getAttribute("data-xoa-muc");
          var chi_so = Number(nut_xoa.getAttribute("data-chi-so"));
          if (Array.isArray(du_lieu_hien_tai[khoa_xoa])) {
            du_lieu_hien_tai[khoa_xoa].splice(chi_so, 1);
            ket_xuat_danh_sach_muc_con();
            dong_bo_xem_truoc();
          }
        }
      });
    }

    async function xuat_pdf_hien_tai() {
      dat_thong_bao("thong_bao_xuat_pdf", "Đang xuất file PDF 1 trang chuẩn ATS...", "");
      luu_ban_nhap_tam();
      try {
        var ket_qua = await window.ket_noi_api.xuat_pdf_tu_du_lieu_dong(du_lieu_hien_tai, false);
        if (ket_qua.che_do_in_trinh_duyet) {
          window.open("ban_in_ats.html?tu_dong_in=1", "_blank", "noopener,noreferrer");
          dat_thong_bao(
            "thong_bao_xuat_pdf",
            "Đã mở cửa sổ in PDF chuẩn ATS (chọn Lưu dưới dạng PDF / Save as PDF).",
            "thanh_cong"
          );
        } else {
          dat_thong_bao("thong_bao_xuat_pdf", "Đã tải xuống: " + ket_qua.ten_file, "thanh_cong");
        }
      } catch (loi) {
        dat_thong_bao("thong_bao_xuat_pdf", "Lỗi xuất PDF: " + loi.message, "loi");
      }
    }

    window.thuc_hien_xuat_pdf_tu_trinh_tao = xuat_pdf_hien_tai;

    var nut_xuat_1 = document.getElementById("nut_xuat_pdf_form");
    var nut_xuat_2 = document.getElementById("nut_xuat_pdf_cot_xem_truoc");
    if (nut_xuat_1) nut_xuat_1.addEventListener("click", xuat_pdf_hien_tai);
    if (nut_xuat_2) nut_xuat_2.addEventListener("click", xuat_pdf_hien_tai);

    var nut_luu = document.getElementById("nut_luu_cau_hinh_form");
    if (nut_luu) {
      nut_luu.addEventListener("click", async function () {
        if (che_do_api_hien_tai) {
          try {
            await window.ket_noi_api.luu_ho_so_cv_len_backend(du_lieu_hien_tai);
            dat_thong_bao("thong_bao_xuat_pdf", "Đã lưu cấu hình mới vào cv.yaml trên Backend!", "thanh_cong");
            return;
          } catch (loi) {
          }
        }
        var chuoi_json = JSON.stringify(du_lieu_hien_tai, null, 2);
        var blob = new Blob([chuoi_json], { type: "application/json;charset=utf-8" });
        var url = URL.createObjectURL(blob);
        var the_a = document.createElement("a");
        the_a.href = url;
        the_a.download = "config.json";
        document.body.appendChild(the_a);
        the_a.click();
        document.body.removeChild(the_a);
        URL.revokeObjectURL(url);
        dat_thong_bao("thong_bao_xuat_pdf", "Đã tải về tệp config.json của bạn.", "thanh_cong");
      });
    }

    var nut_khoi_phuc = document.getElementById("nut_khoi_phuc_mac_dinh");
    if (nut_khoi_phuc) {
      nut_khoi_phuc.addEventListener("click", function () {
        du_lieu_hien_tai = sao_chep_sau(du_lieu_mac_dinh);
        anh_goc_tam_thoi = "";
        try {
          localStorage.removeItem("du_lieu_cv_dang_soan");
        } catch (loi) {
        }
        dien_gia_tri_vao_cac_o_co_ban();
        ket_xuat_danh_sach_muc_con();
        dong_bo_xem_truoc();
        dat_thong_bao("thong_bao_xuat_pdf", "Đã khôi phục về dữ liệu mẫu ban đầu.", "");
      });
    }

    var iframe_preview = document.getElementById("khung_iframe_xem_truoc_form");
    if (iframe_preview) {
      iframe_preview.addEventListener("load", function () {
        dong_bo_xem_truoc();
      });
    }
    window.addEventListener("resize", can_chinh_ti_le_khung_xem_truoc);
  }

  window.can_chinh_khung_xem_truoc_form = can_chinh_ti_le_khung_xem_truoc;

  window.lay_du_lieu_cv_dang_soan = function () {
    return du_lieu_hien_tai;
  };

  window.khoi_tao_trinh_tao_cv = function (du_lieu_khoi_tao, du_lieu_goc, che_do_api) {
    du_lieu_hien_tai = sao_chep_sau(du_lieu_khoi_tao);
    du_lieu_mac_dinh = sao_chep_sau(du_lieu_goc || du_lieu_khoi_tao);
    che_do_api_hien_tai = Boolean(che_do_api);
    luu_ban_nhap_tam();
    ve_khoi_chon_mau_cv();
    ve_khung_trinh_tao_cv();
  };
})();

