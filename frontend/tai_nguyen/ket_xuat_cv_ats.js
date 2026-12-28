(function () {
  var dd = window.dinh_dang_van_ban;
  var thoat = dd.thoat_ky_tu_html;
  var md = dd.chuyen_markdown_sang_html;
  var rut_gon = dd.rut_gon_duong_dan_hien_thi;

  function lay_nhan_muc_ats(ngon_ngu_muc_ats) {
    if (ngon_ngu_muc_ats === "tieng_anh") {
      return {
        muc_tieu: "CAREER OBJECTIVE",
        hoc_van: "EDUCATION",
        ky_nang: "TECHNICAL SKILLS",
        kinh_nghiem: "EXPERIENCE",
        du_an: "PROJECTS",
        chung_chi: "CERTIFICATIONS & AWARDS",
        hoat_dong: "EXTRACURRICULAR ACTIVITIES"
      };
    }
    return {
      muc_tieu: "MỤC TIÊU NGHỀ NGHIỆP",
      hoc_van: "HỌC VẤN",
      ky_nang: "KỸ NĂNG CHUYÊN MÔN",
      kinh_nghiem: "KINH NGHIỆM LÀM VIỆC",
      du_an: "DỰ ÁN TIÊU BIỂU",
      chung_chi: "CHỨNG CHỈ & GIẢI THƯỞNG",
      hoat_dong: "HOẠT ĐỘNG NGOẠI KHÓA"
    };
  }

  function ket_xuat_giao_dien_ats(du_lieu) {
    var cau_hinh_chung = du_lieu.cau_hinh_chung || {};
    var thong_tin_ca_nhan = du_lieu.thong_tin_ca_nhan || {};
    var muc_tieu_nghe_nghiep = du_lieu.muc_tieu_nghe_nghiep || "";
    var hoc_van = du_lieu.hoc_van || [];
    var ky_nang = du_lieu.ky_nang || [];
    var du_an = du_lieu.du_an || [];
    var kinh_nghiem = du_lieu.kinh_nghiem || [];
    var chung_chi_giai_thuong = du_lieu.chung_chi_giai_thuong || [];
    var hoat_dong_ngoai_khoa = du_lieu.hoat_dong_ngoai_khoa || [];

    document.title = (thong_tin_ca_nhan.ho_va_ten || "CV") + " — CV ATS";

    var kieu_mau_cv = cau_hinh_chung.kieu_mau_cv || "ats_co_dien";
    var mau_chu_dao = cau_hinh_chung.mau_chu_dao || "#1e3a8a";
    var khung_goc = document.getElementById("trang_giay_ats");
    if (khung_goc) {
      khung_goc.setAttribute("data-kieu-mau", kieu_mau_cv);
    }
    document.documentElement.style.setProperty("--mau_chu_dao_ats", mau_chu_dao);

    var nhan = lay_nhan_muc_ats(cau_hinh_chung.ngon_ngu_muc_ats);
    var danh_sach_lien_he = [];
    if (thong_tin_ca_nhan.dien_thoai) {
      danh_sach_lien_he.push("<span>" + thoat(thong_tin_ca_nhan.dien_thoai) + "</span>");
    }
    if (thong_tin_ca_nhan.email) {
      danh_sach_lien_he.push('<a href="mailto:' + thoat(thong_tin_ca_nhan.email) + '">' + thoat(thong_tin_ca_nhan.email) + "</a>");
    }
    if (thong_tin_ca_nhan.dia_chi) {
      danh_sach_lien_he.push("<span>" + thoat(thong_tin_ca_nhan.dia_chi) + "</span>");
    }
    if (thong_tin_ca_nhan.github) {
      danh_sach_lien_he.push('<a href="' + thoat(thong_tin_ca_nhan.github) + '">' + thoat(rut_gon(thong_tin_ca_nhan.github)) + "</a>");
    }
    if (thong_tin_ca_nhan.linkedin) {
      danh_sach_lien_he.push('<a href="' + thoat(thong_tin_ca_nhan.linkedin) + '">' + thoat(rut_gon(thong_tin_ca_nhan.linkedin)) + "</a>");
    }
    if (thong_tin_ca_nhan.portfolio) {
      danh_sach_lien_he.push('<a href="' + thoat(thong_tin_ca_nhan.portfolio) + '">' + thoat(rut_gon(thong_tin_ca_nhan.portfolio)) + "</a>");
    }

    var nguon_anh = thong_tin_ca_nhan.url_anh_hien_thi || thong_tin_ca_nhan.duong_dan_anh || "";
    var co_anh_ats = Boolean(nguon_anh && thong_tin_ca_nhan.hien_thi_anh_tren_pdf);
    var lop_anh_trai = kieu_mau_cv === "ats_anh_the_tieu_chuan" ? " phan_dau_anh_trai_ats" : "";
    var phan_dau_html = co_anh_ats
      ? '<header class="phan_dau_ats phan_dau_co_anh_ats' +
        lop_anh_trai +
        '"><div class="thong_tin_dau_trai_ats"><h1 class="ho_ten_ats">' +
        thoat(thong_tin_ca_nhan.ho_va_ten) +
        "</h1>" +
        (thong_tin_ca_nhan.vi_tri_ung_tuyen ? '<p class="vi_tri_ats">' + thoat(thong_tin_ca_nhan.vi_tri_ung_tuyen) + "</p>" : "") +
        '<div class="thong_tin_lien_he_ats">' +
        danh_sach_lien_he.join('<span class="ngan_cach_ats">|</span>') +
        '</div></div><img class="anh_the_ats" id="anh_the_ats_img" src="' +
        thoat(nguon_anh) +
        '" alt="' +
        thoat(thong_tin_ca_nhan.ho_va_ten) +
        '"></header>'
      : '<header class="phan_dau_ats"><h1 class="ho_ten_ats">' +
        thoat(thong_tin_ca_nhan.ho_va_ten) +
        "</h1>" +
        (thong_tin_ca_nhan.vi_tri_ung_tuyen ? '<p class="vi_tri_ats">' + thoat(thong_tin_ca_nhan.vi_tri_ung_tuyen) + "</p>" : "") +
        '<div class="thong_tin_lien_he_ats">' +
        danh_sach_lien_he.join('<span class="ngan_cach_ats">|</span>') +
        "</div></header>";

    var khoi_muc_tieu = muc_tieu_nghe_nghiep
      ? '<section class="muc_ats"><h2 class="tieu_de_muc_ats">' + nhan.muc_tieu + '</h2><p class="doan_van_ats">' + md(muc_tieu_nghe_nghiep) + "</p></section>"
      : "";

    var khoi_hoc_van = hoc_van.length
      ? '<section class="muc_ats"><h2 class="tieu_de_muc_ats">' +
        nhan.hoc_van +
        "</h2>" +
        hoc_van
          .map(function (hv) {
            var thanh_tich =
              Array.isArray(hv.thanh_tich_hoc_tap) && hv.thanh_tich_hoc_tap.length
                ? '<ul class="danh_sach_chi_tiet_ats">' +
                  hv.thanh_tich_hoc_tap
                    .map(function (dong) {
                      return "<li>" + md(dong) + "</li>";
                    })
                    .join("") +
                  "</ul>"
                : "";
            var gpa_chuoi = hv.diem_gpa ? "GPA: " + thoat(hv.diem_gpa) : "";
            return (
              '<article class="khoi_muc_ats"><div class="dong_tieu_de_ats"><span class="tieu_de_chinh_ats">' +
              thoat(hv.truong) +
              '</span><span class="thoi_gian_ats">' +
              thoat(hv.thoi_gian) +
              '</span></div><div class="dong_phu_ats"><span>' +
              thoat(hv.chuyen_nganh) +
              "</span><span>" +
              gpa_chuoi +
              "</span></div>" +
              thanh_tich +
              "</article>"
            );
          })
          .join("") +
        "</section>"
      : "";

    var khoi_ky_nang = ky_nang.length
      ? '<section class="muc_ats"><h2 class="tieu_de_muc_ats">' +
        nhan.ky_nang +
        "</h2>" +
        ky_nang
          .map(function (nhom_kn) {
            var danh_sach = Array.isArray(nhom_kn.danh_sach)
              ? nhom_kn.danh_sach
                  .map(function (muc) {
                    return thoat(muc);
                  })
                  .join(", ")
              : "";
            return '<p class="nhom_ky_nang_ats"><span class="ten_nhom_ky_nang_ats">' + thoat(nhom_kn.nhom) + ":</span> " + danh_sach + "</p>";
          })
          .join("") +
        "</section>"
      : "";

    var khoi_kinh_nghiem = kinh_nghiem.length
      ? '<section class="muc_ats"><h2 class="tieu_de_muc_ats">' +
        nhan.kinh_nghiem +
        "</h2>" +
        kinh_nghiem
          .map(function (kn) {
            var mo_ta =
              Array.isArray(kn.mo_ta_cong_viec) && kn.mo_ta_cong_viec.length
                ? '<ul class="danh_sach_chi_tiet_ats">' +
                  kn.mo_ta_cong_viec
                    .map(function (dong) {
                      return "<li>" + md(dong) + "</li>";
                    })
                    .join("") +
                  "</ul>"
                : "";
            return (
              '<article class="khoi_muc_ats"><div class="dong_tieu_de_ats"><span class="tieu_de_chinh_ats">' +
              thoat(kn.vi_tri) +
              " — " +
              thoat(kn.don_vi) +
              '</span><span class="thoi_gian_ats">' +
              thoat(kn.thoi_gian) +
              "</span></div>" +
              (kn.dia_diem ? '<div class="dong_phu_ats"><span>' + thoat(kn.dia_diem) + "</span></div>" : "") +
              mo_ta +
              "</article>"
            );
          })
          .join("") +
        "</section>"
      : "";

    var khoi_du_an = du_an.length
      ? '<section class="muc_ats"><h2 class="tieu_de_muc_ats">' +
        nhan.du_an +
        "</h2>" +
        du_an
          .map(function (da) {
            var cong_nghe = Array.isArray(da.cong_nghe)
              ? da.cong_nghe
                  .map(function (cn) {
                    return thoat(cn);
                  })
                  .join(", ")
              : "";
            var links = [];
            if (da.lien_ket_ma_nguon) links.push('<a href="' + thoat(da.lien_ket_ma_nguon) + '">GitHub</a>');
            if (da.lien_ket_chay_thu) links.push('<a href="' + thoat(da.lien_ket_chay_thu) + '">Demo</a>');
            var mo_ta =
              Array.isArray(da.mo_ta_ket_qua) && da.mo_ta_ket_qua.length
                ? '<ul class="danh_sach_chi_tiet_ats">' +
                  da.mo_ta_ket_qua
                    .map(function (dong) {
                      return "<li>" + md(dong) + "</li>";
                    })
                    .join("") +
                  "</ul>"
                : "";
            return (
              '<article class="khoi_muc_ats"><div class="dong_tieu_de_ats"><span class="tieu_de_chinh_ats">' +
              thoat(da.ten_du_an) +
              (da.vai_tro ? " (" + thoat(da.vai_tro) + ")" : "") +
              '</span><span class="thoi_gian_ats">' +
              thoat(da.thoi_gian) +
              '</span></div><div class="dong_phu_ats"><span>' +
              cong_nghe +
              '</span><span class="lien_ket_phu_ats">' +
              links.join(" | ") +
              "</span></div>" +
              mo_ta +
              "</article>"
            );
          })
          .join("") +
        "</section>"
      : "";

    var khoi_chung_chi = chung_chi_giai_thuong.length
      ? '<section class="muc_ats"><h2 class="tieu_de_muc_ats">' +
        nhan.chung_chi +
        "</h2>" +
        chung_chi_giai_thuong
          .map(function (cc) {
            return (
              '<div class="dong_tieu_de_ats khoi_muc_ats"><span><strong>' +
              thoat(cc.ten) +
              "</strong> — " +
              thoat(cc.to_chuc) +
              '</span><span class="thoi_gian_ats">' +
              thoat(cc.thoi_gian) +
              "</span></div>"
            );
          })
          .join("") +
        "</section>"
      : "";

    var khoi_hoat_dong = hoat_dong_ngoai_khoa.length
      ? '<section class="muc_ats"><h2 class="tieu_de_muc_ats">' +
        nhan.hoat_dong +
        "</h2>" +
        hoat_dong_ngoai_khoa
          .map(function (hd) {
            return (
              '<article class="khoi_muc_ats"><div class="dong_tieu_de_ats"><span class="tieu_de_chinh_ats">' +
              thoat(hd.to_chuc) +
              " — " +
              thoat(hd.vai_tro) +
              '</span><span class="thoi_gian_ats">' +
              thoat(hd.thoi_gian) +
              "</span></div>" +
              (hd.mo_ta ? '<p class="doan_van_ats">' + md(hd.mo_ta) + "</p>" : "") +
              "</article>"
            );
          })
          .join("") +
        "</section>"
      : "";

    var khung = document.getElementById("trang_giay_ats");
    khung.innerHTML =
      phan_dau_html + khoi_muc_tieu + khoi_hoc_van + khoi_ky_nang + khoi_kinh_nghiem + khoi_du_an + khoi_chung_chi + khoi_hoat_dong;

    function hoan_tat_ket_xuat() {
      tu_dong_can_chinh_mot_trang_client();
      window.__DA_KET_XUAT_ATS__ = true;
      var tham_so = new URLSearchParams(window.location.search);
      if (tham_so.get("tu_dong_in") === "1" && !window.__DA_GOI_IN_TU_DONG__) {
        window.__DA_GOI_IN_TU_DONG__ = true;
        setTimeout(function () {
          window.print();
        }, 120);
      }
    }

    var the_anh = document.getElementById("anh_the_ats_img");
    if (the_anh && !the_anh.complete) {
      the_anh.addEventListener("load", hoan_tat_ket_xuat);
      the_anh.addEventListener("error", hoan_tat_ket_xuat);
    } else {
      hoan_tat_ket_xuat();
    }
  }

  function tu_dong_can_chinh_mot_trang_client() {
    var khung = document.getElementById("trang_giay_ats");
    if (!khung) return;
    var chieu_cao_toi_da_a4 = 1110;
    var ti_le = 1.0;
    while (ti_le >= 0.76) {
      document.documentElement.style.setProperty("--ti_le_co_chu_ats", String(ti_le));
      if (Math.ceil(khung.scrollHeight) <= chieu_cao_toi_da_a4 || ti_le <= 0.76) {
        break;
      }
      ti_le = Number((ti_le - 0.02).toFixed(2));
    }
  }

  window.cap_nhat_giao_dien_ats = ket_xuat_giao_dien_ats;

  window.addEventListener("message", function (su_kien) {
    if (!su_kien.data || typeof su_kien.data !== "object") return;
    if (su_kien.data.loai === "CAP_NHAT_DU_LIEU_CV" && su_kien.data.du_lieu) {
      ket_xuat_giao_dien_ats(su_kien.data.du_lieu);
    } else if (su_kien.data.loai === "IN_PDF_TRUC_TIEP") {
      if (su_kien.data.du_lieu) {
        ket_xuat_giao_dien_ats(su_kien.data.du_lieu);
      }
      setTimeout(function () {
        window.print();
      }, 150);
    }
  });

  var tham_so_url = new URLSearchParams(window.location.search);
  var dung_ban_nhap = tham_so_url.get("dung_ban_nhap") === "1" || tham_so_url.get("tu_dong_in") === "1";
  var ban_nhap_da_doc = null;
  if (dung_ban_nhap) {
    try {
      var chuoi_nhap = localStorage.getItem("du_lieu_cv_dang_soan");
      if (chuoi_nhap) ban_nhap_da_doc = JSON.parse(chuoi_nhap);
    } catch (loi) {
      ban_nhap_da_doc = null;
    }
  }

  if (ban_nhap_da_doc) {
    ket_xuat_giao_dien_ats(ban_nhap_da_doc);
  } else {
    window.ket_noi_api
      .lay_du_lieu_ho_so_cv()
      .then(function (ket_qua) {
        ket_xuat_giao_dien_ats(ket_qua.du_lieu);
      })
      .catch(function (loi) {
        var khung = document.getElementById("trang_giay_ats");
        if (khung) {
          khung.innerHTML = "<p>Lỗi tải dữ liệu CV ATS: " + thoat(loi.message) + "</p>";
        }
        window.__DA_KET_XUAT_ATS__ = true;
      });
  }
})();

