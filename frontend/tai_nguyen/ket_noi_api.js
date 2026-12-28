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

  function trich_xuat_username_github_client(dau_vao) {
    var chuoi = String(dau_vao || "").trim();
    if (!chuoi) {
      throw new Error("Vui lòng nhập đường dẫn hoặc tên tài khoản GitHub.");
    }
    if (/github\.com/i.test(chuoi)) {
      var url_chuan = /^https?:\/\//i.test(chuoi) ? chuoi : "https://" + chuoi;
      var cac_doan = new URL(url_chuan).pathname.split("/").filter(Boolean);
      if (cac_doan.length > 0) return cac_doan[0];
    }
    return chuoi.replace(/^@/, "").split("/")[0];
  }

  async function lay_thong_tin_github(lien_ket) {
    var dia_chi_backend = lay_dia_chi_backend();
    if (dia_chi_backend) {
      try {
        var phan_hoi_be = await fetch(
          dia_chi_backend + "/api/github?lien_ket=" + encodeURIComponent(lien_ket),
          { cache: "no-store" }
        );
        if (phan_hoi_be.ok) {
          return await phan_hoi_be.json();
        }
        var loi_be = await phan_hoi_be.json().catch(function () {
          return {};
        });
        if (phan_hoi_be.status === 400 && loi_be.loi) {
          throw new Error(loi_be.loi);
        }
      } catch (loi) {
        if (loi && loi.message && loi.message.indexOf("GitHub") !== -1) {
          throw loi;
        }
      }
    }

    var ten_nguoi_dung = trich_xuat_username_github_client(lien_ket);
    var tieu_de = { Accept: "application/vnd.github+json" };
    var phan_hoi_u = await fetch("https://api.github.com/users/" + encodeURIComponent(ten_nguoi_dung), { headers: tieu_de });
    if (!phan_hoi_u.ok) {
      throw new Error("Không tìm thấy tài khoản GitHub: " + ten_nguoi_dung);
    }
    var nguoi_dung = await phan_hoi_u.json();
    var phan_hoi_r = await fetch(
      "https://api.github.com/users/" + encodeURIComponent(ten_nguoi_dung) + "/repos?sort=updated&per_page=15",
      { headers: tieu_de }
    );
    var repos_tho = phan_hoi_r.ok ? await phan_hoi_r.json() : [];
    var kho_goc = (Array.isArray(repos_tho) ? repos_tho : [])
      .filter(function (r) {
        return !r.fork;
      })
      .sort(function (a, b) {
        return (b.stargazers_count || 0) - (a.stargazers_count || 0);
      });

    var tap_cn = [];
    kho_goc.forEach(function (r) {
      if (r.language && tap_cn.indexOf(r.language) === -1) tap_cn.push(r.language);
      if (Array.isArray(r.topics)) {
        r.topics.forEach(function (t) {
          if (t && tap_cn.indexOf(t) === -1) tap_cn.push(t);
        });
      }
    });

    var du_an = kho_goc.slice(0, 4).map(function (r) {
      var cn = [];
      if (r.language) cn.push(r.language);
      if (Array.isArray(r.topics)) {
        r.topics.slice(0, 3).forEach(function (t) {
          if (cn.indexOf(t) === -1) cn.push(t);
        });
      }
      var nam = r.updated_at ? String(r.updated_at).slice(0, 7).replace("-", "/") : "";
      return {
        ten_du_an: r.name,
        vai_tro: "Tác giả dự án",
        thoi_gian: nam ? "Cập nhật " + nam : "",
        cong_nghe: cn,
        lien_ket_ma_nguon: r.html_url || "",
        lien_ket_chay_thu: r.homepage || "",
        mo_ta_ket_qua: [
          r.description || "Phát triển và quản lý mã nguồn dự án trên GitHub.",
          "Đạt **" + (r.stargazers_count || 0) + " sao** và **" + (r.forks_count || 0) + " lượt fork** trên GitHub"
        ]
      };
    });

    var ho_ten = nguoi_dung.name || nguoi_dung.login || ten_nguoi_dung;
    var cac_tu = ho_ten.trim().split(/\s+/);
    var chu_tat =
      cac_tu.length >= 2
        ? (cac_tu[0][0] + cac_tu[cac_tu.length - 1][0]).toUpperCase()
        : ho_ten.slice(0, 2).toUpperCase();

    return {
      thong_tin_ca_nhan: {
        ho_va_ten: ho_ten,
        email: nguoi_dung.email || "",
        dia_chi: nguoi_dung.location || "",
        github: nguoi_dung.html_url || "https://github.com/" + ten_nguoi_dung,
        portfolio: nguoi_dung.blog || "",
        anh_dai_dien_github: nguoi_dung.avatar_url || "",
        anh_dai_dien_chu: chu_tat
      },
      muc_tieu_nghe_nghiep: nguoi_dung.bio || "",
      ky_nang: tap_cn.length ? [{ nhom: "Ngôn ngữ & Công nghệ (từ GitHub)", danh_sach: tap_cn.slice(0, 12) }] : [],
      du_an: du_an
    };
  }

  async function xuat_pdf_tu_du_lieu_dong(du_lieu_cv, luu_vao_cau_hinh) {
    var dia_chi_backend = lay_dia_chi_backend();
    if (dia_chi_backend) {
      try {
        var phan_hoi = await fetch(dia_chi_backend + "/api/xuat_pdf_ats", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            du_lieu_cv: du_lieu_cv,
            luu_vao_cau_hinh: Boolean(luu_vao_cau_hinh)
          })
        });
        if (phan_hoi.ok) {
          var tep_pdf = await phan_hoi.blob();
          var ho_ten = (du_lieu_cv.thong_tin_ca_nhan && du_lieu_cv.thong_tin_ca_nhan.ho_va_ten) || "ho_so_cv";
          var ten_file =
            ho_ten
              .toLowerCase()
              .normalize("NFD")
              .replace(/[\u0300-\u036f]/g, "")
              .replace(/[^a-z0-9]+/g, "_")
              .replace(/^_|_$/g, "") + "_cv_ats.pdf";
          var url_tam = URL.createObjectURL(tep_pdf);
          var the_a = document.createElement("a");
          the_a.href = url_tam;
          the_a.download = ten_file;
          document.body.appendChild(the_a);
          the_a.click();
          document.body.removeChild(the_a);
          setTimeout(function () {
            URL.revokeObjectURL(url_tam);
          }, 2000);
          return { che_do_in_trinh_duyet: false, ten_file: ten_file };
        }
      } catch (loi) {
      }
    }
    return { che_do_in_trinh_duyet: true };
  }

  async function luu_ho_so_cv_len_backend(du_lieu_cv) {
    var dia_chi_backend = lay_dia_chi_backend();
    if (!dia_chi_backend) {
      throw new Error("Đang chạy chế độ tĩnh, không có máy chủ Backend.");
    }
    var phan_hoi = await fetch(dia_chi_backend + "/api/ho_so_cv", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(du_lieu_cv)
    });
    if (!phan_hoi.ok) {
      throw new Error("Không thể lưu cấu hình vào Backend.");
    }
    return await phan_hoi.json();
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
    lay_thong_tin_github: lay_thong_tin_github,
    xuat_pdf_tu_du_lieu_dong: xuat_pdf_tu_du_lieu_dong,
    luu_ho_so_cv_len_backend: luu_ho_so_cv_len_backend,
    gui_anh_the_len_backend: gui_anh_the_len_backend,
    gui_yeu_cau_cv_dong_len_backend: gui_yeu_cau_cv_dong_len_backend
  };
})(window);
