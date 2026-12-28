(function () {
  var dd = window.dinh_dang_van_ban;
  var thoat = dd.thoat_ky_tu_html;
  var md = dd.chuyen_markdown_sang_html;

  function ket_xuat_trang_web(du_lieu, che_do_api) {
    var cau_hinh_chung = du_lieu.cau_hinh_chung || {};
    var thong_tin_ca_nhan = du_lieu.thong_tin_ca_nhan || {};
    var muc_tieu_nghe_nghiep = du_lieu.muc_tieu_nghe_nghiep || "";
    var hoc_van = du_lieu.hoc_van || [];
    var ky_nang = du_lieu.ky_nang || [];
    var du_an = du_lieu.du_an || [];
    var kinh_nghiem = du_lieu.kinh_nghiem || [];
    var chung_chi_giai_thuong = du_lieu.chung_chi_giai_thuong || [];
    var hoat_dong_ngoai_khoa = du_lieu.hoat_dong_ngoai_khoa || [];
    var dich_vu = du_lieu.dich_vu_lam_cv_dong || {};

    document.title = cau_hinh_chung.tieu_de_trang || "CV & Portfolio Sinh Viên";
    if (cau_hinh_chung.mau_chu_dao) {
      document.documentElement.style.setProperty("--mau_chu_dao", cau_hinh_chung.mau_chu_dao);
    }
    if (cau_hinh_chung.che_do_mac_dinh) {
      document.documentElement.setAttribute("data-giao-dien", cau_hinh_chung.che_do_mac_dinh);
    }

    var duong_dan_tai_pdf = window.ket_noi_api.lay_duong_dan_tai_pdf(du_lieu, che_do_api);
    var ten_tep_pdf = cau_hinh_chung.ten_tep_pdf || "ho_so_cv_ats.pdf";
    var link_fb = dich_vu.lien_ket_facebook || dich_vu.lien_ket_messenger || "https://www.facebook.com/phideptrai0304/?locale=vi_VN";

    var thanh_dieu_huong = document.getElementById("thanh_dieu_huong");
    thanh_dieu_huong.innerHTML =
      '<div class="khung_dieu_huong">' +
      '<div class="thuong_hieu_ca_nhan">' +
      '<span class="huy_hieu_ten">' +
      thoat(thong_tin_ca_nhan.anh_dai_dien_chu || "CV") +
      "</span>" +
      "<span>" +
      thoat(thong_tin_ca_nhan.ho_va_ten) +
      "</span>" +
      "</div>" +
      '<div class="nhom_chuyen_che_do">' +
      '<button type="button" class="nut_tab_che_do dang_chon" data-che-do-xem="chon_mau">1. Chọn Mẫu CV</button>' +
      '<button type="button" class="nut_tab_che_do" data-che-do-xem="tao_cv">2. Điền Mẫu & Xuất PDF</button>' +
      '<button type="button" class="nut_tab_che_do" data-che-do-xem="web">Web Portfolio</button>' +
      '<button type="button" class="nut_tab_che_do" data-che-do-xem="ats">Bản PDF ATS</button>' +
      "</div>" +
      '<div class="nhom_tac_vu_nhanh">' +
      '<button type="button" class="nut_bam nut_chinh" id="nut_xuat_pdf_nhanh_thanh_tren">Xuất PDF Chuẩn ATS</button>' +
      '<a class="nut_bam nut_vien" href="tao_anh_the.html">Studio Ảnh Thẻ 3x4</a>' +
      (dich_vu.hien_thi_nut
        ? '<button type="button" class="nut_bam nut_vien" data-mo-hop-thoai-dich-vu">Làm CV Web Động</button>'
        : "") +
      '<button type="button" class="nut_bam nut_vien" id="nut_doi_giao_dien">Tối</button>' +
      "</div>" +
      "</div>";

    var nguon_anh = thong_tin_ca_nhan.url_anh_hien_thi || thong_tin_ca_nhan.duong_dan_anh || "";
    var the_anh_dai_dien = nguon_anh
      ? '<img src="' + thoat(nguon_anh) + '" alt="' + thoat(thong_tin_ca_nhan.ho_va_ten) + '">'
      : thoat(thong_tin_ca_nhan.anh_dai_dien_chu || "CV");

    var danh_sach_chip = [];
    if (thong_tin_ca_nhan.email) {
      danh_sach_chip.push('<a class="chip_lien_he" href="mailto:' + thoat(thong_tin_ca_nhan.email) + '">Email: ' + thoat(thong_tin_ca_nhan.email) + "</a>");
    }
    if (thong_tin_ca_nhan.dien_thoai) {
      danh_sach_chip.push('<span class="chip_lien_he">SĐT: ' + thoat(thong_tin_ca_nhan.dien_thoai) + "</span>");
    }
    if (thong_tin_ca_nhan.dia_chi) {
      danh_sach_chip.push('<span class="chip_lien_he">' + thoat(thong_tin_ca_nhan.dia_chi) + "</span>");
    }
    if (thong_tin_ca_nhan.github) {
      danh_sach_chip.push('<a class="chip_lien_he" href="' + thoat(thong_tin_ca_nhan.github) + '" target="_blank" rel="noopener noreferrer">GitHub</a>');
    }
    if (thong_tin_ca_nhan.linkedin) {
      danh_sach_chip.push('<a class="chip_lien_he" href="' + thoat(thong_tin_ca_nhan.linkedin) + '" target="_blank" rel="noopener noreferrer">LinkedIn</a>');
    }

    var tap_cong_nghe = [];
    du_an.forEach(function (da) {
      if (Array.isArray(da.cong_nghe)) {
        da.cong_nghe.forEach(function (cn) {
          if (tap_cong_nghe.indexOf(cn) === -1) tap_cong_nghe.push(cn);
        });
      }
    });

    var khoi_web = document.getElementById("khoi_web_portfolio");
    khoi_web.innerHTML =
      '<section class="the_gioi_thieu">' +
      '<div class="anh_dai_dien_lon ' +
      (nguon_anh ? "co_anh_the" : "") +
      '" id="khung_anh_dai_dien_web">' +
      the_anh_dai_dien +
      "</div>" +
      "<div>" +
      '<h1 class="ho_ten_lon">' +
      thoat(thong_tin_ca_nhan.ho_va_ten) +
      "</h1>" +
      '<p class="vi_tri_muc_tieu">' +
      thoat(thong_tin_ca_nhan.vi_tri_ung_tuyen) +
      "</p>" +
      '<p class="tom_tat_ban_than">' +
      md(muc_tieu_nghe_nghiep) +
      "</p>" +
      '<div class="danh_sach_lien_he_chip">' +
      danh_sach_chip.join("") +
      "</div>" +
      "</div>" +
      "</section>" +
      '<div class="luoi_hai_cot">' +
      '<aside class="cot_trai">' +
      '<section class="the_muc"><h2 class="tieu_de_the">Kỹ năng chuyên môn</h2>' +
      ky_nang
        .map(function (nhom_kn) {
          return (
            '<div class="nhom_ky_nang_web"><div class="ten_nhom_web">' +
            thoat(nhom_kn.nhom) +
            '</div><div class="danh_sach_the_ky_nang">' +
            (nhom_kn.danh_sach || [])
              .map(function (muc) {
                return '<span class="the_ky_nang">' + thoat(muc) + "</span>";
              })
              .join("") +
            "</div></div>"
          );
        })
        .join("") +
      "</section>" +
      '<section class="the_muc"><h2 class="tieu_de_the">Học vấn</h2>' +
      hoc_van
        .map(function (hv) {
          return (
            '<div class="muc_hoc_van"><div class="tieu_de_dong_web"><span class="ten_chinh_web">' +
            thoat(hv.truong) +
            '</span><span class="nhan_thoi_gian">' +
            thoat(hv.thoi_gian) +
            '</span></div><p class="mo_ta_phu_web">' +
            thoat(hv.chuyen_nganh) +
            (hv.diem_gpa ? " • GPA: " + thoat(hv.diem_gpa) : "") +
            "</p>" +
            (Array.isArray(hv.thanh_tich_hoc_tap) && hv.thanh_tich_hoc_tap.length
              ? '<ul class="danh_sach_gach_dau_dong">' +
                hv.thanh_tich_hoc_tap
                  .map(function (dong) {
                    return "<li>" + md(dong) + "</li>";
                  })
                  .join("") +
                "</ul>"
              : "") +
            "</div>"
          );
        })
        .join("") +
      "</section>" +
      (chung_chi_giai_thuong.length
        ? '<section class="the_muc"><h2 class="tieu_de_the">Chứng chỉ & Giải thưởng</h2>' +
          chung_chi_giai_thuong
            .map(function (cc) {
              return (
                '<div class="muc_chung_chi"><div class="tieu_de_dong_web"><span class="ten_chinh_web">' +
                thoat(cc.ten) +
                '</span><span class="nhan_thoi_gian">' +
                thoat(cc.thoi_gian) +
                '</span></div><p style="font-size:0.88rem;color:var(--mau_chu_phu);margin-top:3px;">' +
                thoat(cc.to_chuc) +
                "</p></div>"
              );
            })
            .join("") +
          "</section>"
        : "") +
      "</aside>" +
      '<div class="cot_phai">' +
      (kinh_nghiem.length
        ? '<section class="the_muc"><h2 class="tieu_de_the">Kinh nghiệm làm việc</h2>' +
          kinh_nghiem
            .map(function (kn) {
              return (
                '<div class="muc_kinh_nghiem"><div class="tieu_de_dong_web"><span class="ten_chinh_web">' +
                thoat(kn.vi_tri) +
                '</span><span class="nhan_thoi_gian">' +
                thoat(kn.thoi_gian) +
                '</span></div><p class="mo_ta_phu_web">' +
                thoat(kn.don_vi) +
                (kn.dia_diem ? " • " + thoat(kn.dia_diem) : "") +
                '</p><ul class="danh_sach_gach_dau_dong">' +
                (kn.mo_ta_cong_viec || [])
                  .map(function (dong) {
                    return "<li>" + md(dong) + "</li>";
                  })
                  .join("") +
                "</ul></div>"
              );
            })
            .join("") +
          "</section>"
        : "") +
      '<section class="the_muc"><h2 class="tieu_de_the">Dự án tiêu biểu</h2>' +
      (tap_cong_nghe.length
        ? '<div class="thanh_loc_du_an"><button type="button" class="nut_loc_cong_nghe dang_loc" data-loc-cong-nghe="tat_ca">Tất cả</button>' +
          tap_cong_nghe
            .map(function (cn) {
              return '<button type="button" class="nut_loc_cong_nghe" data-loc-cong-nghe="' + thoat(cn) + '">' + thoat(cn) + "</button>";
            })
            .join("") +
          "</div>"
        : "") +
      '<div class="danh_sach_du_an_web">' +
      du_an
        .map(function (da) {
          var ds_cn = Array.isArray(da.cong_nghe) ? da.cong_nghe : [];
          return (
            '<article class="the_du_an" data-cong-nghe-du-an="' +
            thoat(ds_cn.join("|")) +
            '"><div class="tieu_de_dong_web"><span class="ten_chinh_web">' +
            thoat(da.ten_du_an) +
            '</span><span class="nhan_thoi_gian">' +
            thoat(da.thoi_gian) +
            '</span></div><p class="mo_ta_phu_web">' +
            thoat(da.vai_tro) +
            '</p><div class="danh_sach_the_ky_nang" style="margin-bottom:10px;">' +
            ds_cn
              .map(function (cn) {
                return '<span class="the_ky_nang">' + thoat(cn) + "</span>";
              })
              .join("") +
            '</div><ul class="danh_sach_gach_dau_dong">' +
            (da.mo_ta_ket_qua || [])
              .map(function (dong) {
                return "<li>" + md(dong) + "</li>";
              })
              .join("") +
            '</ul><div class="lien_ket_du_an">' +
            (da.lien_ket_ma_nguon
              ? '<a class="nut_lien_ket_nho" href="' + thoat(da.lien_ket_ma_nguon) + '" target="_blank" rel="noopener noreferrer">Mã nguồn GitHub</a>'
              : "") +
            (da.lien_ket_chay_thu
              ? '<a class="nut_lien_ket_nho" href="' + thoat(da.lien_ket_chay_thu) + '" target="_blank" rel="noopener noreferrer">Xem bản chạy thử</a>'
              : "") +
            "</div></article>"
          );
        })
        .join("") +
      "</div></section>" +
      (hoat_dong_ngoai_khoa.length
        ? '<section class="the_muc"><h2 class="tieu_de_the">Hoạt động ngoại khóa</h2>' +
          hoat_dong_ngoai_khoa
            .map(function (hd) {
              return (
                '<div class="muc_hoat_dong"><div class="tieu_de_dong_web"><span class="ten_chinh_web">' +
                thoat(hd.to_chuc) +
                '</span><span class="nhan_thoi_gian">' +
                thoat(hd.thoi_gian) +
                '</span></div><p class="mo_ta_phu_web">' +
                thoat(hd.vai_tro) +
                '</p><p style="font-size:0.93rem;color:var(--mau_chu_phu);">' +
                md(hd.mo_ta) +
                "</p></div>"
              );
            })
            .join("") +
          "</section>"
        : "") +
      "</div></div>" +
      (dich_vu.hien_thi_nut
        ? '<section class="khoi_keu_goi_dich_vu"><div><h3>' +
          thoat(dich_vu.tieu_de_hop_thoai) +
          "</h3><p>" +
          thoat(dich_vu.mo_ta_ngan) +
          '</p></div><a class="nut_keu_goi_trang" href="' +
          thoat(link_fb) +
          '" target="_blank" rel="noopener noreferrer">Liên hệ ngay qua Facebook</a></section>'
        : "");

    var khoi_xem_ats = document.getElementById("khoi_xem_ats");
    khoi_xem_ats.innerHTML =
      '<div class="thanh_thong_bao_ats"><div><strong>Bản dàn trang 1 cột chuẩn máy lọc hồ sơ (ATS)</strong><p style="font-size:0.86rem;color:var(--mau_chu_phu);">Tự động co giãn vừa khít đúng 1 trang A4 khi xuất PDF.</p></div><div class="nhom_tac_vu_nhanh"><button type="button" class="nut_bam nut_chinh" id="nut_xuat_pdf_trong_tab_ats">Xuất PDF Chuẩn ATS (1 Trang)</button><a class="nut_bam nut_vien" href="ban_in_ats.html?dung_ban_nhap=1" target="_blank" rel="noopener noreferrer">Mở toàn màn hình</a></div></div><div class="khung_giay_ats_nhung"><iframe class="khung_iframe_ats" id="khung_iframe_ats_toan_man" src="ban_in_ats.html?dung_ban_nhap=1" title="Bản xem trước CV chuẩn ATS"></iframe></div>';

    var vung_nut_noi = document.getElementById("vung_nut_noi_dich_vu");
    vung_nut_noi.innerHTML = dich_vu.hien_thi_nut
      ? '<a class="nut_lien_he_noi" href="' +
        thoat(link_fb) +
        '" target="_blank" rel="noopener noreferrer">' +
        thoat(dich_vu.nhan_nut_noi) +
        "</a>"
      : "";

    var khoi_goi = Array.isArray(dich_vu.danh_sach_goi_dich_vu)
      ? dich_vu.danh_sach_goi_dich_vu
          .map(function (goi, chi_so) {
            return (
              '<label class="the_goi_chon"><input type="radio" name="goi_dich_vu" value="' +
              thoat(goi.ten_goi) +
              '" ' +
              (chi_so === 1 || chi_so === 0 ? "checked" : "") +
              '><div><strong>' +
              thoat(goi.ten_goi) +
              '</strong><p style="font-size:0.84rem;color:var(--mau_chu_phu);margin-top:2px;">' +
              thoat(goi.mo_ta_goi) +
              "</p></div></label>"
            );
          })
          .join("")
      : "";

    var hop_thoai = document.getElementById("lop_phu_hop_thoai");
    hop_thoai.innerHTML =
      '<div class="hop_thoai_dich_vu" role="dialog" aria-modal="true" aria-labelledby="tieu_de_hop_thoai_dich_vu">' +
      '<div class="dau_hop_thoai"><div><h2 id="tieu_de_hop_thoai_dich_vu" style="font-size:1.2rem;">' +
      thoat(dich_vu.tieu_de_hop_thoai) +
      '</h2><p style="font-size:0.88rem;color:var(--mau_chu_phu);margin-top:4px;">' +
      thoat(dich_vu.mo_ta_ngan) +
      '</p></div><button type="button" class="nut_dong_hop_thoai" id="nut_dong_hop_thoai" aria-label="Đóng">×</button></div>' +
      '<div class="danh_sach_goi_chon">' +
      khoi_goi +
      "</div>" +
      '<div class="luoi_bieu_mau">' +
      '<div class="nhom_nhap_lieu"><label for="nhap_ho_ten_khach">Họ và tên của bạn</label><input type="text" id="nhap_ho_ten_khach" placeholder="Ví dụ: Lê Hoàng Nam"></div>' +
      '<div class="nhom_nhap_lieu"><label for="nhap_nganh_hoc_khach">Ngành học / Vị trí ứng tuyển</label><input type="text" id="nhap_nganh_hoc_khach" placeholder="Ví dụ: Thực tập sinh Data / Marketing"></div>' +
      "</div>" +
      '<div class="nhom_nhap_lieu"><label for="nhap_lien_he_khach">Số Zalo hoặc Email nhận phản hồi</label><input type="text" id="nhap_lien_he_khach" placeholder="Ví dụ: 0987 654 321"></div>' +
      '<div class="nhom_nhap_lieu"><label for="nhap_yeu_cau_rieng">Yêu cầu riêng cho CV web động</label><textarea id="nhap_yeu_cau_rieng" rows="3" placeholder="Ví dụ: Cần hiệu ứng chuyển cảnh mượt, thêm phần trưng bày đồ án, tên miền riêng..."></textarea></div>' +
      '<div class="nhom_nut_lien_he_nhanh">' +
      '<button type="button" class="nut_bam nut_chinh" id="nut_gui_messenger" data-lien-ket="' +
      thoat(link_fb) +
      '">Liên hệ ngay qua Facebook</button>' +
      (che_do_api ? '<button type="button" class="nut_bam nut_vien" id="nut_gui_truc_tiep_backend">Gửi yêu cầu trực tiếp</button>' : "") +
      (dich_vu.lien_ket_zalo
        ? '<button type="button" class="nut_bam nut_vien" id="nut_gui_zalo" data-lien-ket="' +
          thoat(dich_vu.lien_ket_zalo) +
          '">Nhắn ngay qua Zalo</button>'
        : "") +
      (dich_vu.email_nhan_yeu_cau
        ? '<button type="button" class="nut_bam nut_vien" id="nut_gui_email" data-email="' +
          thoat(dich_vu.email_nhan_yeu_cau) +
          '">Gửi Email đặt làm ngay</button>'
        : "") +
      '<button type="button" class="nut_bam nut_vien" id="nut_sao_chep_yeu_cau">Sao chép nội dung yêu cầu</button>' +
      "</div>" +
      '<p class="thong_bao_da_chep" id="thong_bao_da_chep"></p>' +
      "</div>";

    if (window.khoi_dong_tuong_tac_web) {
      window.khoi_dong_tuong_tac_web();
    }
  }

  window.ket_xuat_trang_web_tu_du_lieu = ket_xuat_trang_web;

  window.ket_noi_api
    .lay_du_lieu_ho_so_cv()
    .then(function (ket_qua) {
      var du_lieu_khoi_tao = ket_qua.du_lieu;
      try {
        var ban_nhap = localStorage.getItem("du_lieu_cv_dang_soan");
        if (ban_nhap) {
          var ban_nhap_json = JSON.parse(ban_nhap);
          if (ban_nhap_json && ban_nhap_json.thong_tin_ca_nhan) {
            du_lieu_khoi_tao = ban_nhap_json;
          }
        }
      } catch (loi) {
      }
      ket_xuat_trang_web(du_lieu_khoi_tao, ket_qua.che_do_api);
      if (window.khoi_tao_trinh_tao_cv) {
        window.khoi_tao_trinh_tao_cv(du_lieu_khoi_tao, ket_qua.du_lieu, ket_qua.che_do_api);
      }
    })
    .catch(function (loi) {
      var khoi_web = document.getElementById("khoi_web_portfolio");
      if (khoi_web) {
        khoi_web.innerHTML = "<p>Lỗi tải dữ liệu CV: " + thoat(loi.message) + "</p>";
      }
    });
})();

