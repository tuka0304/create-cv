(function (pham_vi) {
  function thoat_ky_tu_html(chuoi_dau_vao) {
    if (chuoi_dau_vao === null || chuoi_dau_vao === undefined) {
      return "";
    }
    return String(chuoi_dau_vao)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function chuyen_markdown_sang_html(van_ban) {
    var van_ban_an_toan = thoat_ky_tu_html(van_ban);
    return van_ban_an_toan
      .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>')
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/\*([^*]+)\*/g, "<em>$1</em>")
      .replace(/`([^`]+)`/g, '<code class="ma_noi_tuyen">$1</code>');
  }

  function rut_gon_duong_dan_hien_thi(duong_dan) {
    return String(duong_dan || "")
      .replace(/^https?:\/\/(www\.)?/, "")
      .replace(/\/$/, "");
  }

  pham_vi.dinh_dang_van_ban = {
    thoat_ky_tu_html: thoat_ky_tu_html,
    chuyen_markdown_sang_html: chuyen_markdown_sang_html,
    rut_gon_duong_dan_hien_thi: rut_gon_duong_dan_hien_thi
  };
})(window);

