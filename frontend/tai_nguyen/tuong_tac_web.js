window.khoi_dong_tuong_tac_web = function () {
  var nut_tab_danh_sach = document.querySelectorAll("[data-che-do-xem]");
  var khoi_chon_mau_cv = document.getElementById("khoi_chon_mau_cv");
  var khoi_tao_cv_truc_quan = document.getElementById("khoi_tao_cv_truc_quan");
  var khoi_web_portfolio = document.getElementById("khoi_web_portfolio");
  var khoi_xem_ats = document.getElementById("khoi_xem_ats");
  var nut_doi_giao_dien = document.getElementById("nut_doi_giao_dien");
  var nut_loc_danh_sach = document.querySelectorAll("[data-loc-cong-nghe]");
  var danh_sach_the_du_an = document.querySelectorAll("[data-cong-nghe-du-an]");
  var lop_phu_hop_thoai = document.getElementById("lop_phu_hop_thoai");
  var nut_mo_hop_thoai_danh_sach = document.querySelectorAll("[data-mo-hop-thoai-dich-vu]");
  var nut_dong_hop_thoai = document.getElementById("nut_dong_hop_thoai");

  function dat_che_do_xem(che_do) {
    window.__CHE_DO_XEM_HIEN_TAI__ = che_do;
    nut_tab_danh_sach.forEach(function (nut) {
      var khop = nut.getAttribute("data-che-do-xem") === che_do;
      nut.classList.toggle("dang_chon", khop);
    });
    if (khoi_chon_mau_cv) {
      khoi_chon_mau_cv.classList.toggle("an_khoi", che_do !== "chon_mau");
    }
    if (khoi_tao_cv_truc_quan) {
      khoi_tao_cv_truc_quan.classList.toggle("an_khoi", che_do !== "tao_cv");
    }
    if (khoi_web_portfolio) {
      khoi_web_portfolio.classList.toggle("an_khoi", che_do !== "web");
    }
    if (khoi_xem_ats) {
      khoi_xem_ats.classList.toggle("an_khoi", che_do !== "ats");
    }
    if (che_do === "ats") {
      var iframe_toan_man = document.getElementById("khung_iframe_ats_toan_man");
      if (iframe_toan_man && iframe_toan_man.contentWindow && window.lay_du_lieu_cv_dang_soan) {
        iframe_toan_man.contentWindow.postMessage(
          { loai: "CAP_NHAT_DU_LIEU_CV", du_lieu: window.lay_du_lieu_cv_dang_soan() },
          "*"
        );
      }
    }
    if (che_do === "tao_cv" && window.can_chinh_khung_xem_truoc_form) {
      setTimeout(window.can_chinh_khung_xem_truoc_form, 60);
    }
  }

  window.chuyen_tab_xem_cv = dat_che_do_xem;
  dat_che_do_xem(window.__CHE_DO_XEM_HIEN_TAI__ || "chon_mau");

  nut_tab_danh_sach.forEach(function (nut) {
    nut.addEventListener("click", function () {
      dat_che_do_xem(nut.getAttribute("data-che-do-xem"));
    });
  });

  var nut_xuat_thanh_tren = document.getElementById("nut_xuat_pdf_nhanh_thanh_tren");
  if (nut_xuat_thanh_tren) {
    nut_xuat_thanh_tren.addEventListener("click", function () {
      if (window.thuc_hien_xuat_pdf_tu_trinh_tao) {
        window.thuc_hien_xuat_pdf_tu_trinh_tao();
      }
    });
  }

  var nut_xuat_tab_ats = document.getElementById("nut_xuat_pdf_trong_tab_ats");
  if (nut_xuat_tab_ats) {
    nut_xuat_tab_ats.addEventListener("click", function () {
      if (window.thuc_hien_xuat_pdf_tu_trinh_tao) {
        window.thuc_hien_xuat_pdf_tu_trinh_tao();
      }
    });
  }

  function ap_dung_giao_dien(che_do) {
    document.documentElement.setAttribute("data-giao-dien", che_do);
    if (nut_doi_giao_dien) {
      nut_doi_giao_dien.textContent = che_do === "toi" ? "Sáng" : "Tối";
    }
    try {
      localStorage.setItem("che_do_giao_dien_cv", che_do);
    } catch (loi) {
      return;
    }
  }

  if (nut_doi_giao_dien) {
    var giao_dien_luu = null;
    try {
      giao_dien_luu = localStorage.getItem("che_do_giao_dien_cv");
    } catch (loi) {
      giao_dien_luu = null;
    }
    var giao_dien_hien_tai = giao_dien_luu || document.documentElement.getAttribute("data-giao-dien") || "sang";
    ap_dung_giao_dien(giao_dien_hien_tai);

    nut_doi_giao_dien.addEventListener("click", function () {
      var che_do_moi = document.documentElement.getAttribute("data-giao-dien") === "toi" ? "sang" : "toi";
      ap_dung_giao_dien(che_do_moi);
    });
  }

  nut_loc_danh_sach.forEach(function (nut) {
    nut.addEventListener("click", function () {
      var cong_nghe_chon = nut.getAttribute("data-loc-cong-nghe");
      nut_loc_danh_sach.forEach(function (item) {
        item.classList.toggle("dang_loc", item === nut);
      });
      danh_sach_the_du_an.forEach(function (the) {
        if (cong_nghe_chon === "tat_ca") {
          the.classList.remove("an_khoi");
          return;
        }
        var danh_sach_cn = (the.getAttribute("data-cong-nghe-du-an") || "").split("|");
        var co_khop = danh_sach_cn.indexOf(cong_nghe_chon) !== -1;
        the.classList.toggle("an_khoi", !co_khop);
      });
    });
  });

  function mo_hop_thoai() {
    if (!lop_phu_hop_thoai) return;
    lop_phu_hop_thoai.classList.remove("an_khoi");
  }

  function dong_hop_thoai() {
    if (!lop_phu_hop_thoai) return;
    lop_phu_hop_thoai.classList.add("an_khoi");
  }

  nut_mo_hop_thoai_danh_sach.forEach(function (nut) {
    nut.addEventListener("click", mo_hop_thoai);
  });

  if (nut_dong_hop_thoai) {
    nut_dong_hop_thoai.addEventListener("click", dong_hop_thoai);
  }

  if (lop_phu_hop_thoai) {
    lop_phu_hop_thoai.addEventListener("click", function (su_kien) {
      if (su_kien.target === lop_phu_hop_thoai) {
        dong_hop_thoai();
      }
    });
  }

  function lay_du_lieu_yeu_cau() {
    var goi_duoc_chon = document.querySelector("input[name='goi_dich_vu']:checked");
    return {
      goi_dich_vu: goi_duoc_chon ? goi_duoc_chon.value : "CV Web Động Theo Yêu Cầu",
      ho_ten: ((document.getElementById("nhap_ho_ten_khach") || {}).value || "").trim(),
      nganh_hoc: ((document.getElementById("nhap_nganh_hoc_khach") || {}).value || "").trim(),
      lien_he: ((document.getElementById("nhap_lien_he_khach") || {}).value || "").trim(),
      yeu_cau_rieng: ((document.getElementById("nhap_yeu_cau_rieng") || {}).value || "").trim()
    };
  }

  function tao_noi_dung_yeu_cau() {
    var d = lay_du_lieu_yeu_cau();
    return [
      "YÊU CẦU LÀM CV WEB ĐỘNG & CHUẨN ATS",
      "- Gói quan tâm: " + d.goi_dich_vu,
      "- Họ tên sinh viên: " + (d.ho_ten || "(Chưa nhập)"),
      "- Ngành học / Vị trí mục tiêu: " + (d.nganh_hoc || "(Chưa nhập)"),
      "- Thông tin liên hệ: " + (d.lien_he || "(Chưa nhập)"),
      "- Yêu cầu chi tiết: " + (d.yeu_cau_rieng || "Tư vấn thiết kế CV web động và tối ưu PDF chuẩn ATS")
    ].join("\n");
  }

  function sao_chep_van_ban(van_ban, thong_bao) {
    var o_thong_bao = document.getElementById("thong_bao_da_chep");
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(van_ban).then(function () {
        if (o_thong_bao) o_thong_bao.textContent = thong_bao;
      });
    } else if (o_thong_bao) {
      o_thong_bao.textContent = thong_bao;
    }
  }

  var nut_gui_truc_tiep = document.getElementById("nut_gui_truc_tiep_backend");
  var nut_gui_zalo = document.getElementById("nut_gui_zalo");
  var nut_gui_messenger = document.getElementById("nut_gui_messenger");
  var nut_gui_email = document.getElementById("nut_gui_email");
  var nut_sao_chep_yeu_cau = document.getElementById("nut_sao_chep_yeu_cau");

  if (nut_gui_truc_tiep) {
    nut_gui_truc_tiep.addEventListener("click", function () {
      var o_thong_bao = document.getElementById("thong_bao_da_chep");
      window.ket_noi_api
        .gui_yeu_cau_cv_dong_len_backend(lay_du_lieu_yeu_cau())
        .then(function (ket_qua) {
          if (o_thong_bao) {
            o_thong_bao.textContent = "Đã gửi yêu cầu thành công tới Backend! Mã yêu cầu: " + ket_qua.ma_yeu_cau;
          }
        })
        .catch(function (loi) {
          if (o_thong_bao) {
            o_thong_bao.textContent = "Không gửi được qua API: " + loi.message;
          }
        });
    });
  }

  if (nut_gui_zalo) {
    nut_gui_zalo.addEventListener("click", function () {
      var noi_dung = tao_noi_dung_yeu_cau();
      sao_chep_van_ban(noi_dung, "Đã sao chép nội dung yêu cầu, đang mở Zalo để bạn dán và gửi ngay.");
      var lien_ket = nut_gui_zalo.getAttribute("data-lien-ket");
      if (lien_ket) window.open(lien_ket, "_blank", "noopener,noreferrer");
    });
  }

  if (nut_gui_messenger) {
    nut_gui_messenger.addEventListener("click", function () {
      var noi_dung = tao_noi_dung_yeu_cau();
      sao_chep_van_ban(noi_dung, "Đã sao chép nội dung yêu cầu, đang mở Messenger để bạn dán và gửi ngay.");
      var lien_ket = nut_gui_messenger.getAttribute("data-lien-ket");
      if (lien_ket) window.open(lien_ket, "_blank", "noopener,noreferrer");
    });
  }

  if (nut_gui_email) {
    nut_gui_email.addEventListener("click", function () {
      var email_nhan = nut_gui_email.getAttribute("data-email") || "";
      var noi_dung = tao_noi_dung_yeu_cau();
      var tieu_de = encodeURIComponent("[Đặt Làm CV Web Động] Yêu cầu thiết kế CV sinh viên");
      var than_thu = encodeURIComponent(noi_dung);
      window.location.href = "mailto:" + email_nhan + "?subject=" + tieu_de + "&body=" + than_thu;
    });
  }

  if (nut_sao_chep_yeu_cau) {
    nut_sao_chep_yeu_cau.addEventListener("click", function () {
      sao_chep_van_ban(tao_noi_dung_yeu_cau(), "Đã sao chép đầy đủ thông tin yêu cầu vào bộ nhớ tạm.");
    });
  }

  var khung_anh_web = document.getElementById("khung_anh_dai_dien_web");
  if (khung_anh_web && !khung_anh_web.querySelector("img")) {
    try {
      var anh_tam = localStorage.getItem("anh_the_3x4_tam_cho_cv");
      if (anh_tam) {
        khung_anh_web.classList.add("co_anh_the");
        khung_anh_web.innerHTML = '<img src="' + anh_tam + '" alt="Ảnh thẻ 3x4">';
      }
    } catch (loi) {
      return;
    }
  }
};

