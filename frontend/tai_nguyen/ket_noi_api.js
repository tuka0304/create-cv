(function (pham_vi) {
  function lay_dia_chi_backend() {
    var cau_hinh = pham_vi.__CAU_HINH_FRONTEND__ || {};
    return String(cau_hinh.dia_chi_api_backend || "").replace(/\/$/, "");
  }

  async function lay_du_lieu_ho_so_cv() {
    if (pham_vi.__DU_LIEU_CV_TINH__ && typeof pham_vi.__DU_LIEU_CV_TINH__ === "object") {
      return {
        che_do_api: false,
        du_lieu: pham_vi.__DU_LIEU_CV_TINH__
      };
    }

    var dia_chi_backend = lay_dia_chi_backend();
    if (dia_chi_backend) {
      try {
        var phan_hoi = await fetch(dia_chi_backend + "/api/ho_so_cv", { cache: "no-store" });
        if (phan_hoi.ok) {
          var du_lieu_api = await phan_hoi.json();
          return {
            che_do_api: true,
            du_lieu: du_lieu_api
          };
        }
      } catch (loi) {
      }
    }

    var phan_hoi_tinh = await fetch("./du_lieu_cv.json", { cache: "no-store" });
    if (!phan_hoi_tinh.ok) {
      throw new Error("Không thể tải dữ liệu hồ sơ CV từ Backend API hoặc du_lieu_cv.json.");
    }
    return {
      che_do_api: false,
      du_lieu: await phan_hoi_tinh.json()
    };
  }

  function lay_duong_dan_tai_pdf(du_lieu_cv, che_do_api) {
    var dia_chi_backend = lay_dia_chi_backend();
    if (che_do_api && dia_chi_backend) {
      return dia_chi_backend + "/api/xuat_pdf_ats";
    }
    var ten_tep_pdf = (du_lieu_cv.cau_hinh_chung && du_lieu_cv.cau_hinh_chung.ten_tep_pdf) || "ho_so_cv_ats.pdf";
    return "./" + ten_tep_pdf;
  }

  async function gui_anh_the_len_backend(du_lieu_anh, hien_thi_anh_tren_pdf) {
    var dia_chi_backend = lay_dia_chi_backend();
    if (!dia_chi_backend) {
      throw new Error("Đang ở chế độ tĩnh, không có máy chủ Backend.");
    }
    var phan_hoi = await fetch(dia_chi_backend + "/api/gan_anh_the_vao_cv", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        du_lieu_anh: du_lieu_anh,
        hien_thi_anh_tren_pdf: Boolean(hien_thi_anh_tren_pdf)
      })
    });
    if (!phan_hoi.ok) {
      throw new Error("Backend từ chối lưu ảnh thẻ.");
    }
    return await phan_hoi.json();
  }

  async function gui_yeu_cau_cv_dong_len_backend(du_lieu_yeu_cau) {
    var dia_chi_backend = lay_dia_chi_backend();
    if (!dia_chi_backend) {
      throw new Error("Đang ở chế độ tĩnh, không có máy chủ Backend.");
    }
    var phan_hoi = await fetch(dia_chi_backend + "/api/yeu_cau_cv_dong", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(du_lieu_yeu_cau)
    });
    if (!phan_hoi.ok) {
      throw new Error("Không thể gửi yêu cầu tới Backend.");
    }
    return await phan_hoi.json();
  }

  pham_vi.ket_noi_api = {
    lay_dia_chi_backend: lay_dia_chi_backend,
    lay_du_lieu_ho_so_cv: lay_du_lieu_ho_so_cv,
    lay_duong_dan_tai_pdf: lay_duong_dan_tai_pdf,
    gui_anh_the_len_backend: gui_anh_the_len_backend,
    gui_yeu_cau_cv_dong_len_backend: gui_yeu_cau_cv_dong_len_backend
  };
})(window);

