(function (pham_vi) {
  var DANH_SACH_MAU_CV = [
    {
      ma_mau: "ats_co_dien",
      ten_mau: "Mẫu Harvard Cổ Điển (CNTT & Kỹ thuật)",
      nhom_nganh: "Công nghệ Thông tin • Kỹ thuật • Nghiên cứu",
      mo_ta_mau: "Bố cục học thuật căn giữa, đường kẻ mảnh sắc nét, ưu tiên GitHub và Dự án kỹ thuật.",
      mau_chu_dao_goi_y: "#1e3a8a",
      ngon_ngu_muc_ats: "tieng_viet",
      bat_anh_3x4_mac_dinh: false,
      hien_khung_github_noi_bat: true,
      cac_muc_bat_mac_dinh: {
        muc_github: true,
        muc_anh_the: true,
        muc_hoc_van: true,
        muc_ky_nang: true,
        muc_kinh_nghiem: true,
        muc_du_an: true,
        muc_chung_chi: true,
        muc_hoat_dong: true
      },
      du_lieu_mau_goi_y: {
        thong_tin_ca_nhan: {
          ho_va_ten: "Nguyễn Minh Tuấn",
          vi_tri_ung_tuyen: "Thực Tập Sinh Phát Triển Web Fullstack (Node.js / React)",
          dien_thoai: "0912 345 678",
          email: "minhtuan.dev@gmail.com",
          dia_chi: "Quận Cầu Giấy, Hà Nội",
          github: "https://github.com/nguyenminhtuan-dev",
          linkedin: "https://linkedin.com/in/nguyenminhtuan-dev",
          portfolio: "https://nguyenminhtuan-dev.github.io",
          anh_dai_dien_chu: "MT"
        },
        muc_tieu_nghe_nghiep:
          "Sinh viên năm 4 ngành Công nghệ Thông tin với nền tảng vững chắc về **JavaScript**, **TypeScript**, **React** và **Node.js**. Đã hoàn thành **3 dự án web thực tế** tích hợp RESTful API và CI/CD tự động.",
        hoc_van: [
          {
            truong: "Đại học Bách khoa Hà Nội",
            chuyen_nganh: "Kỹ thuật Phần mềm (Hệ Cử nhân)",
            thoi_gian: "09/2023 - 06/2027",
            diem_gpa: "3.58 / 4.0",
            thanh_tich_hoc_tap: [
              "Học bổng Khuyến khích Học tập Loại Giỏi **3 kỳ liên tiếp** (2024 - 2025)"
            ]
          }
        ],
        ky_nang: [
          { nhom: "Ngôn ngữ lập trình", danh_sach: ["JavaScript (ES6+)", "TypeScript", "Python", "SQL"] },
          { nhom: "Công nghệ & Công cụ", danh_sach: ["React", "Node.js", "PostgreSQL", "Git", "Docker"] }
        ]
      }
    },
    {
      ma_mau: "ats_hien_dai",
      ten_mau: "Mẫu Hiện Đại Thanh Lịch (Đa ngành)",
      nhom_nganh: "Kinh tế • Marketing • Thiết kế • CNTT",
      mo_ta_mau: "Tiêu đề căn trái trẻ trung với thanh nhấn màu chủ đạo, hỗ trợ ảnh 3x4 góc phải.",
      mau_chu_dao_goi_y: "#2563eb",
      ngon_ngu_muc_ats: "tieng_viet",
      bat_anh_3x4_mac_dinh: true,
      hien_khung_github_noi_bat: false,
      cac_muc_bat_mac_dinh: {
        muc_github: false,
        muc_anh_the: true,
        muc_hoc_van: true,
        muc_ky_nang: true,
        muc_kinh_nghiem: true,
        muc_du_an: true,
        muc_chung_chi: true,
        muc_hoat_dong: true
      },
      du_lieu_mau_goi_y: {
        thong_tin_ca_nhan: {
          ho_va_ten: "Trần Thảo Vy",
          vi_tri_ung_tuyen: "Thực Tập Sinh Digital Marketing & Content",
          dien_thoai: "0988 123 456",
          email: "thaovy.mkt@gmail.com",
          dia_chi: "Quận 1, TP. Hồ Chí Minh",
          github: "",
          linkedin: "https://linkedin.com/in/tranthaovy-mkt",
          portfolio: "https://behance.net/tranthaovy",
          anh_dai_dien_chu: "TV"
        },
        muc_tieu_nghe_nghiep:
          "Sinh viên năm cuối chuyên ngành Marketing với kinh nghiệm xây dựng nội dung đa kênh, tối ưu SEO và chạy chiến dịch quảng cáo đạt **ROAS 3.8x** cho dự án sinh viên.",
        hoc_van: [
          {
            truong: "Đại học Kinh tế TP. Hồ Chí Minh (UEH)",
            chuyen_nganh: "Digital Marketing",
            thoi_gian: "09/2023 - 06/2027",
            diem_gpa: "3.72 / 4.0",
            thanh_tich_hoc_tap: [
              "Top 10 cuộc thi **Young Marketers** khu vực phía Nam 2026"
            ]
          }
        ],
        ky_nang: [
          { nhom: "Chuyên môn Marketing", danh_sach: ["Content Strategy", "SEO On-page", "Facebook Ads", "Google Analytics"] },
          { nhom: "Công cụ thiết kế & văn phòng", danh_sach: ["Canva", "Figma", "CapCut", "Excel / PowerPoint"] }
        ]
      }
    },
    {
      ma_mau: "ats_anh_the_tieu_chuan",
      ten_mau: "Mẫu Hồ Sơ Chuẩn Doanh Nghiệp VN (Ảnh 3x4 Trái)",
      nhom_nganh: "Ngân hàng • Kế toán • Hành chính • Tập đoàn VN",
      mo_ta_mau: "Ảnh thẻ 3x4 áo trắng nền xanh đặt bên trái đầu trang, nền tiêu đề xám nhẹ trang nhã.",
      mau_chu_dao_goi_y: "#0f766e",
      ngon_ngu_muc_ats: "tieng_viet",
      bat_anh_3x4_mac_dinh: true,
      hien_khung_github_noi_bat: false,
      cac_muc_bat_mac_dinh: {
        muc_github: false,
        muc_anh_the: true,
        muc_hoc_van: true,
        muc_ky_nang: true,
        muc_kinh_nghiem: true,
        muc_du_an: true,
        muc_chung_chi: true,
        muc_hoat_dong: true
      },
      du_lieu_mau_goi_y: {
        thong_tin_ca_nhan: {
          ho_va_ten: "Phạm Quốc Bảo",
          vi_tri_ung_tuyen: "Thực Tập Sinh Tài Chính - Kế Toán Doanh Nghiệp",
          dien_thoai: "0905 789 234",
          email: "quocbao.finance@gmail.com",
          dia_chi: "Quận Hải Châu, Đà Nẵng",
          github: "",
          linkedin: "https://linkedin.com/in/phamquocbao",
          portfolio: "",
          anh_dai_dien_chu: "QB"
        },
        muc_tieu_nghe_nghiep:
          "Sinh viên năm 4 chuyên ngành Tài chính - Ngân hàng nắm vững chuẩn mực kế toán VAS, phân tích báo cáo tài chính và thành thạo **Excel nâng cao** cùng phần mềm **MISA**.",
        hoc_van: [
          {
            truong: "Đại học Kinh tế - Đại học Đà Nẵng",
            chuyen_nganh: "Tài chính Doanh nghiệp",
            thoi_gian: "09/2023 - 06/2027",
            diem_gpa: "3.64 / 4.0",
            thanh_tich_hoc_tap: [
              "Đạt chứng nhận **Sinh viên 5 Tốt** cấp Trường năm học 2025 - 2026"
            ]
          }
        ],
        ky_nang: [
          { nhom: "Nghiệp vụ chuyên môn", danh_sach: ["Lập & Phân tích BCTC", "Kế toán thuế", "Phần mềm MISA", "Định giá doanh nghiệp"] },
          { nhom: "Tin học & Ngoại ngữ", danh_sach: ["Excel (Pivot, VBA cơ bản)", "MOS Excel Specialist", "TOEIC 750"] }
        ]
      }
    },
    {
      ma_mau: "ats_toi_gian_song_ngu",
      ten_mau: "Mẫu Tối Giản Quốc Tế (English ATS)",
      nhom_nganh: "Công ty Đa quốc gia • Remote • Du học & Học bổng",
      mo_ta_mau: "Tiêu đề mục chuẩn tiếng Anh (EDUCATION, EXPERIENCE, PROJECTS), tối giản tuyệt đối.",
      mau_chu_dao_goi_y: "#334155",
      ngon_ngu_muc_ats: "tieng_anh",
      bat_anh_3x4_mac_dinh: false,
      hien_khung_github_noi_bat: true,
      cac_muc_bat_mac_dinh: {
        muc_github: true,
        muc_anh_the: true,
        muc_hoc_van: true,
        muc_ky_nang: true,
        muc_kinh_nghiem: true,
        muc_du_an: true,
        muc_chung_chi: true,
        muc_hoat_dong: false
      },
      du_lieu_mau_goi_y: {
        thong_tin_ca_nhan: {
          ho_va_ten: "Nguyen Minh Tuan",
          vi_tri_ung_tuyen: "Software Engineer Intern (Backend / Cloud)",
          dien_thoai: "+84 912 345 678",
          email: "minhtuan.dev@gmail.com",
          dia_chi: "Hanoi, Vietnam",
          github: "https://github.com/nguyenminhtuan-dev",
          linkedin: "https://linkedin.com/in/nguyenminhtuan-dev",
          portfolio: "https://nguyenminhtuan-dev.github.io",
          anh_dai_dien_chu: "MT"
        },
        muc_tieu_nghe_nghiep:
          "Senior Computer Science student with hands-on experience in **Node.js**, **TypeScript**, and **PostgreSQL**. Built **3 full-stack web applications** with automated CI/CD pipelines and clean architecture.",
        hoc_van: [
          {
            truong: "Hanoi University of Science and Technology",
            chuyen_nganh: "B.S. in Software Engineering",
            thoi_gian: "09/2023 - 06/2027",
            diem_gpa: "3.58 / 4.0",
            thanh_tich_hoc_tap: [
              "Awarded Academic Excellence Scholarship for **3 consecutive semesters**"
            ]
          }
        ],
        ky_nang: [
          { nhom: "Languages", danh_sach: ["JavaScript", "TypeScript", "Python", "SQL"] },
          { nhom: "Frameworks & Tools", danh_sach: ["React", "Node.js", "Docker", "GitHub Actions", "PostgreSQL"] }
        ]
      }
    }
  ];

  function tim_mau_theo_ma(ma_mau) {
    for (var i = 0; i < DANH_SACH_MAU_CV.length; i++) {
      if (DANH_SACH_MAU_CV[i].ma_mau === ma_mau) {
        return DANH_SACH_MAU_CV[i];
      }
    }
    return DANH_SACH_MAU_CV[0];
  }

  pham_vi.kho_mau_cv = {
    DANH_SACH_MAU_CV: DANH_SACH_MAU_CV,
    tim_mau_theo_ma: tim_mau_theo_ma
  };
})(window);
