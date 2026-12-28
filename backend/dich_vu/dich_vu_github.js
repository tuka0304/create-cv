function trich_xuat_ten_github(dau_vao) {
  const chuoi = String(dau_vao || "").trim();
  if (!chuoi) {
    throw new Error("Vui lòng nhập đường dẫn hoặc tên tài khoản GitHub.");
  }

  let ten_nguoi_dung = chuoi;
  if (/github\.com/i.test(chuoi)) {
    const chuoi_co_giao_thuc = /^https?:\/\//i.test(chuoi) ? chuoi : "https://" + chuoi;
    try {
      const url_phan_tich = new URL(chuoi_co_giao_thuc);
      const cac_doan = url_phan_tich.pathname.split("/").filter(Boolean);
      if (cac_doan.length > 0) {
        ten_nguoi_dung = cac_doan[0];
      }
    } catch (loi) {
      throw new Error("Đường dẫn GitHub không hợp lệ.");
    }
  } else {
    ten_nguoi_dung = chuoi.replace(/^@/, "").split("/")[0];
  }

  if (!/^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/.test(ten_nguoi_dung)) {
    throw new Error("Tên tài khoản GitHub không hợp lệ.");
  }

  return ten_nguoi_dung;
}

async function lay_ho_so_tu_github(dau_vao) {
  const ten_nguoi_dung = trich_xuat_ten_github(dau_vao);
  const tieu_de_gui = {
    "User-Agent": "CreateCV-ATS-Student",
    Accept: "application/vnd.github+json"
  };

  const phan_hoi_user = await fetch("https://api.github.com/users/" + encodeURIComponent(ten_nguoi_dung), {
    headers: tieu_de_gui
  });
  if (!phan_hoi_user.ok) {
    throw new Error("Không tìm thấy tài khoản GitHub: " + ten_nguoi_dung + " (mã " + phan_hoi_user.status + ").");
  }
  const nguoi_dung = await phan_hoi_user.json();

  const phan_hoi_repos = await fetch(
    "https://api.github.com/users/" + encodeURIComponent(ten_nguoi_dung) + "/repos?sort=updated&per_page=15",
    { headers: tieu_de_gui }
  );
  const danh_sach_repo_tho = phan_hoi_repos.ok ? await phan_hoi_repos.json() : [];

  const kho_goc = (Array.isArray(danh_sach_repo_tho) ? danh_sach_repo_tho : [])
    .filter((repo) => !repo.fork)
    .sort((a, b) => (b.stargazers_count || 0) - (a.stargazers_count || 0));

  const tap_cong_nghe = [];
  for (const repo of kho_goc) {
    if (repo.language && tap_cong_nghe.indexOf(repo.language) === -1) {
      tap_cong_nghe.push(repo.language);
    }
    if (Array.isArray(repo.topics)) {
      for (const topic of repo.topics) {
        if (topic && tap_cong_nghe.indexOf(topic) === -1) {
          tap_cong_nghe.push(topic);
        }
      }
    }
  }

  const du_an = kho_goc.slice(0, 4).map((repo) => {
    const cong_nghe = [];
    if (repo.language) cong_nghe.push(repo.language);
    if (Array.isArray(repo.topics)) {
      repo.topics.slice(0, 3).forEach((t) => {
        if (cong_nghe.indexOf(t) === -1) cong_nghe.push(t);
      });
    }
    const nam_cap_nhat = repo.updated_at ? String(repo.updated_at).slice(0, 7).replace("-", "/") : "";
    return {
      ten_du_an: repo.name,
      vai_tro: "Tác giả dự án",
      thoi_gian: nam_cap_nhat ? "Cập nhật " + nam_cap_nhat : "",
      cong_nghe,
      lien_ket_ma_nguon: repo.html_url || "",
      lien_ket_chay_thu: repo.homepage || "",
      mo_ta_ket_qua: [
        repo.description || "Phát triển và quản lý mã nguồn dự án trên GitHub.",
        "Đạt **" + (repo.stargazers_count || 0) + " sao** và **" + (repo.forks_count || 0) + " lượt fork** trên GitHub"
      ]
    };
  });

  const ho_ten = nguoi_dung.name || nguoi_dung.login || ten_nguoi_dung;
  const cac_tu_ten = ho_ten.trim().split(/\s+/);
  const chu_viet_tat =
    cac_tu_ten.length >= 2
      ? (cac_tu_ten[0][0] + cac_tu_ten[cac_tu_ten.length - 1][0]).toUpperCase()
      : ho_ten.slice(0, 2).toUpperCase();

  return {
    thong_tin_ca_nhan: {
      ho_va_ten: ho_ten,
      email: nguoi_dung.email || "",
      dia_chi: nguoi_dung.location || "",
      github: nguoi_dung.html_url || "https://github.com/" + ten_nguoi_dung,
      portfolio: nguoi_dung.blog || "",
      anh_dai_dien_github: nguoi_dung.avatar_url || "",
      anh_dai_dien_chu: chu_viet_tat
    },
    muc_tieu_nghe_nghiep: nguoi_dung.bio || "",
    ky_nang: tap_cong_nghe.length
      ? [
          {
            nhom: "Ngôn ngữ & Công nghệ (từ GitHub)",
            danh_sach: tap_cong_nghe.slice(0, 12)
          }
        ]
      : [],
    du_an
  };
}

module.exports = {
  trich_xuat_ten_github,
  lay_ho_so_tu_github
};

