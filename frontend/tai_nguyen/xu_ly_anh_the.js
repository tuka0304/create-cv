import { FilesetResolver, FaceLandmarker, ImageSegmenter } from "./mo_hinh_ai/vision_bundle.mjs";

const CHIEU_RONG_3X4 = 900;
const CHIEU_CAO_3X4 = 1200;

let bo_nhan_dien_mat = null;
let bo_phan_tach_anh = null;
let du_lieu_da_phan_tich = null;

const cau_hinh_hien_tai = {
  mau_nen: "xanh_dam",
  kieu_ao: "so_mi_trang",
  ti_le_phong_to: 1.0,
  dich_doc: 0,
  ti_le_rong_ao: 1.0,
  do_sang: 1.04,
  giu_toc_truoc_vai: true
};

function cap_nhat_trang_thai(noi_dung, loai) {
  const thanh = document.getElementById("thanh_trang_thai");
  if (!thanh) return;
  thanh.textContent = noi_dung;
  thanh.className = "thanh_trang_thai" + (loai ? " " + loai : "");
}

async function khoi_tao_bo_ai() {
  if (bo_nhan_dien_mat && bo_phan_tach_anh) {
    return;
  }
  cap_nhat_trang_thai("Đang nạp mô hình AI nhận diện khuôn mặt và tách nền...", "");
  const duong_dan_wasm = new URL("./mo_hinh_ai/wasm", import.meta.url).href;
  const duong_dan_face = new URL("./mo_hinh_ai/face_landmarker.task", import.meta.url).href;
  const duong_dan_seg = new URL("./mo_hinh_ai/selfie_multiclass_256x256.tflite", import.meta.url).href;
  const tap_wasm = await FilesetResolver.forVisionTasks(duong_dan_wasm);

  async function tao_voi_fallback(ham_tao) {
    try {
      return await ham_tao("GPU");
    } catch (loi) {
      return await ham_tao("CPU");
    }
  }

  bo_nhan_dien_mat = await tao_voi_fallback((bo_xu_ly) =>
    FaceLandmarker.createFromOptions(tap_wasm, {
      baseOptions: {
        modelAssetPath: duong_dan_face,
        delegate: bo_xu_ly
      },
      runningMode: "IMAGE",
      numFaces: 4
    })
  );

  bo_phan_tach_anh = await tao_voi_fallback((bo_xu_ly) =>
    ImageSegmenter.createFromOptions(tap_wasm, {
      baseOptions: {
        modelAssetPath: duong_dan_seg,
        delegate: bo_xu_ly
      },
      runningMode: "IMAGE",
      outputCategoryMask: false,
      outputConfidenceMasks: true
    })
  );
}

function tai_anh_tu_url(duong_dan_anh) {
  return new Promise((giai_quyet, tu_choi) => {
    const anh = new Image();
    anh.crossOrigin = "anonymous";
    anh.onload = () => giai_quyet(anh);
    anh.onerror = () => tu_choi(new Error("Không thể đọc tệp ảnh đầu vào."));
    anh.src = duong_dan_anh;
  });
}

function chon_guong_mat_chinh(danh_sach_mat, chieu_rong, chieu_cao) {
  let mat_lon_nhat = danh_sach_mat[0];
  let dien_tich_lon_nhat = 0;
  for (const diem_mat of danh_sach_mat) {
    let min_x = 1;
    let max_x = 0;
    let min_y = 1;
    let max_y = 0;
    for (const p of diem_mat) {
      if (p.x < min_x) min_x = p.x;
      if (p.x > max_x) max_x = p.x;
      if (p.y < min_y) min_y = p.y;
      if (p.y > max_y) max_y = p.y;
    }
    const dien_tich = (max_x - min_x) * chieu_rong * (max_y - min_y) * chieu_cao;
    if (dien_tich > dien_tich_lon_nhat) {
      dien_tich_lon_nhat = dien_tich;
      mat_lon_nhat = diem_mat;
    }
  }
  return mat_lon_nhat;
}

function tinh_trung_binh_diem(diem_mat, danh_sach_chi_so, rong, cao) {
  let tong_x = 0;
  let tong_y = 0;
  for (const idx of danh_sach_chi_so) {
    tong_x += diem_mat[idx].x * rong;
    tong_y += diem_mat[idx].y * cao;
  }
  return {
    x: tong_x / danh_sach_chi_so.length,
    y: tong_y / danh_sach_chi_so.length
  };
}

function lay_mau_da_khuon_mat(ngu_canh, diem_mat, rong, cao) {
  const cac_diem = [50, 280, 205, 425, 199];
  let tong_r = 0;
  let tong_g = 0;
  let tong_b = 0;
  let dem = 0;

  for (const chi_so of cac_diem) {
    const px = Math.min(rong - 1, Math.max(0, Math.round(diem_mat[chi_so].x * rong)));
    const py = Math.min(cao - 1, Math.max(0, Math.round(diem_mat[chi_so].y * cao)));
    const du_lieu = ngu_canh.getImageData(px, py, 1, 1).data;
    tong_r += du_lieu[0];
    tong_g += du_lieu[1];
    tong_b += du_lieu[2];
    dem++;
  }

  if (dem === 0) {
    return { r: 228, g: 188, b: 162 };
  }
  return {
    r: Math.max(0, Math.round((tong_r / dem) * 0.92)),
    g: Math.max(0, Math.round((tong_g / dem) * 0.90)),
    b: Math.max(0, Math.round((tong_b / dem) * 0.89))
  };
}

function lam_min_mang_alpha(mang_alpha, rong, cao) {
  const ket_qua = new Uint8ClampedArray(mang_alpha.length);
  for (let y = 0; y < cao; y++) {
    for (let x = 0; x < rong; x++) {
      let tong = 0;
      let trong_so = 0;
      for (let dy = -1; dy <= 1; dy++) {
        const ny = y + dy;
        if (ny < 0 || ny >= cao) continue;
        for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx;
          if (nx < 0 || nx >= rong) continue;
          const he_so = dx === 0 && dy === 0 ? 4 : dx === 0 || dy === 0 ? 2 : 1;
          tong += mang_alpha[ny * rong + nx] * he_so;
          trong_so += he_so;
        }
      }
      ket_qua[y * rong + x] = Math.round(tong / trong_so);
    }
  }
  return ket_qua;
}

async function phan_tich_anh_chan_dung(duong_dan_anh) {
  await khoi_tao_bo_ai();
  const anh_goc = await tai_anh_tu_url(duong_dan_anh);

  const ti_le_giam = Math.min(1, 1600 / Math.max(anh_goc.naturalWidth, anh_goc.naturalHeight));
  const rong_lam_viec = Math.max(1, Math.round(anh_goc.naturalWidth * ti_le_giam));
  const cao_lam_viec = Math.max(1, Math.round(anh_goc.naturalHeight * ti_le_giam));

  const khung_tam = document.createElement("canvas");
  khung_tam.width = rong_lam_viec;
  khung_tam.height = cao_lam_viec;
  const ctx_tam = khung_tam.getContext("2d", { willReadFrequently: true });
  ctx_tam.drawImage(anh_goc, 0, 0, rong_lam_viec, cao_lam_viec);

  const ket_qua_mat_ban_dau = bo_nhan_dien_mat.detect(khung_tam);
  if (!ket_qua_mat_ban_dau.faceLandmarks || ket_qua_mat_ban_dau.faceLandmarks.length === 0) {
    throw new Error("Không tìm thấy gương mặt trong ảnh. Vui lòng chọn ảnh khác có khuôn mặt rõ ràng.");
  }

  const mat_ban_dau = chon_guong_mat_chinh(ket_qua_mat_ban_dau.faceLandmarks, rong_lam_viec, cao_lam_viec);
  const mat_trai_tam = tinh_trung_binh_diem(mat_ban_dau, [33, 133], rong_lam_viec, cao_lam_viec);
  const mat_phai_tam = tinh_trung_binh_diem(mat_ban_dau, [362, 263], rong_lam_viec, cao_lam_viec);
  let goc_nghieng = Math.atan2(mat_phai_tam.y - mat_trai_tam.y, mat_phai_tam.x - mat_trai_tam.x);
  if (goc_nghieng > 0.35) goc_nghieng = 0.35;
  if (goc_nghieng < -0.35) goc_nghieng = -0.35;

  const khung_thang = document.createElement("canvas");
  khung_thang.width = rong_lam_viec;
  khung_thang.height = cao_lam_viec;
  const ctx_thang = khung_thang.getContext("2d", { willReadFrequently: true });
  const tam_xoay_x = (mat_trai_tam.x + mat_phai_tam.x) / 2;
  const tam_xoay_y = (mat_trai_tam.y + mat_phai_tam.y) / 2;
  ctx_thang.translate(tam_xoay_x, tam_xoay_y);
  ctx_thang.rotate(-goc_nghieng);
  ctx_thang.translate(-tam_xoay_x, -tam_xoay_y);
  ctx_thang.drawImage(khung_tam, 0, 0);
  ctx_thang.setTransform(1, 0, 0, 1, 0, 0);

  const ket_qua_mat_thang = bo_nhan_dien_mat.detect(khung_thang);
  const mat_chuan =
    ket_qua_mat_thang.faceLandmarks && ket_qua_mat_thang.faceLandmarks.length > 0
      ? chon_guong_mat_chinh(ket_qua_mat_thang.faceLandmarks, rong_lam_viec, cao_lam_viec)
      : mat_ban_dau;

  const ket_qua_phan_tach = bo_phan_tach_anh.segment(khung_thang);
  const danh_sach_mask = ket_qua_phan_tach.confidenceMasks;
  if (!danh_sach_mask || danh_sach_mask.length < 5) {
    throw new Error("Không thể tách nền khuôn mặt. Vui lòng thử lại với ảnh khác.");
  }

  const mask_toc = danh_sach_mask[1].getAsFloat32Array();
  const mask_da_co = danh_sach_mask[2].getAsFloat32Array();
  const mask_da_mat = danh_sach_mask[3].getAsFloat32Array();
  const mask_quan_ao = danh_sach_mask[4].getAsFloat32Array();
  const mask_kinh = danh_sach_mask.length > 5 ? danh_sach_mask[5].getAsFloat32Array() : null;

  const rong_mask = danh_sach_mask[0].width;
  const cao_mask = danh_sach_mask[0].height;
  const du_lieu_anh = ctx_thang.getImageData(0, 0, rong_lam_viec, cao_lam_viec);
  const diem_cam = mat_chuan[152];
  const y_cam_thuc = diem_cam.y * cao_lam_viec;
  const y_tran_thuc = mat_chuan[10].y * cao_lam_viec;
  const chieu_cao_mat_thuc = Math.max(40, y_cam_thuc - y_tran_thuc);

  const mang_alpha_chinh = new Uint8ClampedArray(rong_lam_viec * cao_lam_viec);
  const mang_alpha_toc = new Uint8ClampedArray(rong_lam_viec * cao_lam_viec);

  const x_trung_tam_mat = (mat_chuan[172].x + mat_chuan[397].x) * 0.5 * rong_lam_viec;
  const nua_rong_ham = Math.abs(mat_chuan[397].x - mat_chuan[172].x) * 0.5 * rong_lam_viec;

  for (let y = 0; y < cao_lam_viec; y++) {
    const my = Math.min(cao_mask - 1, Math.floor((y / cao_lam_viec) * cao_mask));
    for (let x = 0; x < rong_lam_viec; x++) {
      const mx = Math.min(rong_mask - 1, Math.floor((x / rong_lam_viec) * rong_mask));
      const vi_tri_mask = my * rong_mask + mx;
      const vi_tri_anh = y * rong_lam_viec + x;

      const p_toc = mask_toc[vi_tri_mask];
      const p_co = mask_da_co[vi_tri_mask];
      const p_mat = mask_da_mat[vi_tri_mask];
      const p_ao = mask_quan_ao[vi_tri_mask];
      const p_kinh = mask_kinh ? mask_kinh[vi_tri_mask] : 0;

      const o_duoi_cam = y > y_cam_thuc + chieu_cao_mat_thuc * 0.03;
      const trong_vung_co = Math.abs(x - x_trung_tam_mat) <= nua_rong_ham * 0.68;
      const co_hop_le = o_duoi_cam ? (trong_vung_co && p_co > p_ao && p_co > 0.42 ? p_co : 0) : p_co;
      const toc_hop_le = o_duoi_cam ? (p_toc > 0.65 ? p_toc : 0) : p_toc;
      const xac_suat_giu = Math.min(1, toc_hop_le + p_mat + p_kinh + co_hop_le);

      const alpha_chuan = Math.min(1, Math.max(0, (xac_suat_giu - 0.35) / 0.35));
      mang_alpha_chinh[vi_tri_anh] = Math.round(alpha_chuan * 255);

      const la_toc_truoc_vai = o_duoi_cam && p_toc > 0.68 && p_toc > p_ao;
      const alpha_toc = la_toc_truoc_vai ? Math.min(1, Math.max(0, (p_toc - 0.48) / 0.32)) : 0;
      mang_alpha_toc[vi_tri_anh] = Math.round(alpha_toc * 255);
    }
  }

  const alpha_chinh_min = lam_min_mang_alpha(mang_alpha_chinh, rong_lam_viec, cao_lam_viec);
  const alpha_toc_min = lam_min_mang_alpha(mang_alpha_toc, rong_lam_viec, cao_lam_viec);

  const khung_nguoi_tach = document.createElement("canvas");
  khung_nguoi_tach.width = rong_lam_viec;
  khung_nguoi_tach.height = cao_lam_viec;
  const ctx_tach = khung_nguoi_tach.getContext("2d");
  const anh_tach = ctx_tach.createImageData(rong_lam_viec, cao_lam_viec);

  const khung_toc_vai = document.createElement("canvas");
  khung_toc_vai.width = rong_lam_viec;
  khung_toc_vai.height = cao_lam_viec;
  const ctx_toc = khung_toc_vai.getContext("2d");
  const anh_toc = ctx_toc.createImageData(rong_lam_viec, cao_lam_viec);

  for (let i = 0; i < rong_lam_viec * cao_lam_viec; i++) {
    const idx4 = i * 4;
    anh_tach.data[idx4] = du_lieu_anh.data[idx4];
    anh_tach.data[idx4 + 1] = du_lieu_anh.data[idx4 + 1];
    anh_tach.data[idx4 + 2] = du_lieu_anh.data[idx4 + 2];
    anh_tach.data[idx4 + 3] = alpha_chinh_min[i];

    anh_toc.data[idx4] = du_lieu_anh.data[idx4];
    anh_toc.data[idx4 + 1] = du_lieu_anh.data[idx4 + 1];
    anh_toc.data[idx4 + 2] = du_lieu_anh.data[idx4 + 2];
    anh_toc.data[idx4 + 3] = alpha_toc_min[i];
  }
  ctx_tach.putImageData(anh_tach, 0, 0);
  ctx_toc.putImageData(anh_toc, 0, 0);

  const mau_da = lay_mau_da_khuon_mat(ctx_thang, mat_chuan, rong_lam_viec, cao_lam_viec);

  du_lieu_da_phan_tich = {
    khung_nguoi_tach,
    khung_toc_vai,
    rong: rong_lam_viec,
    cao: cao_lam_viec,
    mat_chuan,
    mau_da
  };
}

function ve_phong_nen_anh_the(ctx, mau_nen) {
  if (mau_nen === "trang") {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, CHIEU_RONG_3X4, CHIEU_CAO_3X4);
    return;
  }

  const tam_x = CHIEU_RONG_3X4 * 0.5;
  const tam_y = CHIEU_CAO_3X4 * 0.42;
  const gradient = ctx.createRadialGradient(tam_x, tam_y, 80, tam_x, tam_y, 780);
  if (mau_nen === "xanh_nhat") {
    gradient.addColorStop(0, "#70aee8");
    gradient.addColorStop(1, "#4381c7");
  } else {
    gradient.addColorStop(0, "#2b78ec");
    gradient.addColorStop(1, "#1654ba");
  }
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, CHIEU_RONG_3X4, CHIEU_CAO_3X4);
}

function ve_thanh_co_ao_sau_gay(ctx, tam_x, y_co_ao, rong_co) {
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(tam_x, y_co_ao + 12, rong_co * 0.96, 62, 0, Math.PI, Math.PI * 2);
  ctx.closePath();
  const grad = ctx.createLinearGradient(tam_x, y_co_ao - 55, tam_x, y_co_ao + 25);
  grad.addColorStop(0, "#dbe4ef");
  grad.addColorStop(1, "#f1f5f9");
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = "#cbd5e1";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

function ve_bu_da_co(ctx, tam_x, y_cam, y_co_ao, rong_co, mau_da) {
  ctx.save();
  const rong_tru_co = rong_co * 0.68;
  const y_bat_dau_co = y_cam + 2;
  const y_ket_thuc_co = y_co_ao + 95;
  const grad_co = ctx.createLinearGradient(tam_x - rong_tru_co, y_cam, tam_x + rong_tru_co, y_cam);
  grad_co.addColorStop(0, `rgb(${Math.max(0, mau_da.r - 24)}, ${Math.max(0, mau_da.g - 24)}, ${Math.max(0, mau_da.b - 24)})`);
  grad_co.addColorStop(0.5, `rgb(${mau_da.r}, ${mau_da.g}, ${mau_da.b})`);
  grad_co.addColorStop(1, `rgb(${Math.max(0, mau_da.r - 22)}, ${Math.max(0, mau_da.g - 22)}, ${Math.max(0, mau_da.b - 22)})`);

  ctx.beginPath();
  ctx.moveTo(tam_x - rong_tru_co * 0.65, y_bat_dau_co);
  ctx.quadraticCurveTo(tam_x, y_bat_dau_co + 10, tam_x + rong_tru_co * 0.65, y_bat_dau_co);
  ctx.quadraticCurveTo(tam_x + rong_tru_co * 0.85, (y_bat_dau_co + y_ket_thuc_co) * 0.5, tam_x + rong_tru_co * 1.0, y_ket_thuc_co);
  ctx.lineTo(tam_x - rong_tru_co * 1.0, y_ket_thuc_co);
  ctx.quadraticCurveTo(tam_x - rong_tru_co * 0.85, (y_bat_dau_co + y_ket_thuc_co) * 0.5, tam_x - rong_tru_co * 0.65, y_bat_dau_co);
  ctx.closePath();
  ctx.fillStyle = grad_co;
  ctx.fill();

  const bong_cam = ctx.createRadialGradient(tam_x, y_cam + 4, 10, tam_x, y_cam + 12, rong_tru_co * 0.94);
  bong_cam.addColorStop(0, "rgba(0, 0, 0, 0.22)");
  bong_cam.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = bong_cam;
  ctx.fillRect(tam_x - rong_tru_co * 1.1, y_cam - 10, rong_tru_co * 2.2, 80);
  ctx.restore();
}

function ve_trang_phuc_studio(ctx, tam_x, y_co_ao, rong_co, kieu_ao, mau_nen) {
  ctx.save();
  const rong_vai = 430 * (rong_co / 120);
  const y_vai_giua = y_co_ao + 38;
  const y_vai_ngoai = y_co_ao + 115;

  if (mau_nen === "trang") {
    ctx.shadowColor = "rgba(15, 23, 42, 0.16)";
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = -2;
  }

  ctx.beginPath();
  ctx.moveTo(tam_x - rong_co * 0.92, y_co_ao);
  ctx.quadraticCurveTo(tam_x - rong_vai * 0.52, y_vai_giua - 8, tam_x - rong_vai * 0.92, y_vai_ngoai - 24);
  ctx.quadraticCurveTo(tam_x - rong_vai * 1.04, y_vai_ngoai + 10, tam_x - rong_vai * 1.12, CHIEU_CAO_3X4 + 20);
  ctx.lineTo(tam_x + rong_vai * 1.12, CHIEU_CAO_3X4 + 20);
  ctx.quadraticCurveTo(tam_x + rong_vai * 1.04, y_vai_ngoai + 10, tam_x + rong_vai * 0.92, y_vai_ngoai - 24);
  ctx.quadraticCurveTo(tam_x + rong_vai * 0.52, y_vai_giua - 8, tam_x + rong_co * 0.92, y_co_ao);
  ctx.quadraticCurveTo(tam_x, y_co_ao + 64, tam_x - rong_co * 0.92, y_co_ao);
  ctx.closePath();

  const grad_so_mi = ctx.createLinearGradient(tam_x - rong_vai, y_co_ao, tam_x + rong_vai, CHIEU_CAO_3X4);
  grad_so_mi.addColorStop(0, "#eef2f7");
  grad_so_mi.addColorStop(0.28, "#ffffff");
  grad_so_mi.addColorStop(0.72, "#ffffff");
  grad_so_mi.addColorStop(1, "#e2e8f0");
  ctx.fillStyle = grad_so_mi;
  ctx.fill();

  ctx.shadowColor = "transparent";
  ctx.strokeStyle = mau_nen === "trang" ? "#cbd5e1" : "rgba(203, 213, 225, 0.6)";
  ctx.lineWidth = 2;
  ctx.stroke();

  if (kieu_ao === "so_mi_trang" || kieu_ao === "vest_cong_so") {
    const y_cuc_dau = y_co_ao + 56;
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(tam_x - 16, y_cuc_dau, 32, CHIEU_CAO_3X4 - y_cuc_dau + 20);
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(tam_x - 16, y_cuc_dau);
    ctx.lineTo(tam_x - 16, CHIEU_CAO_3X4 + 10);
    ctx.moveTo(tam_x + 16, y_cuc_dau);
    ctx.lineTo(tam_x + 16, CHIEU_CAO_3X4 + 10);
    ctx.stroke();

    for (let i = 0; i < 3; i++) {
      const cy = y_cuc_dau + 34 + i * 108;
      if (cy < CHIEU_CAO_3X4 - 15) {
        ctx.beginPath();
        ctx.arc(tam_x, cy, 7.5, 0, Math.PI * 2);
        ctx.fillStyle = "#e2e8f0";
        ctx.fill();
        ctx.strokeStyle = "#94a3b8";
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }
    }

    const ve_la_co = (huong) => {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(tam_x, y_co_ao + 58);
      ctx.lineTo(tam_x + huong * (rong_co * 0.64), y_co_ao + 114);
      ctx.lineTo(tam_x + huong * (rong_co * 1.02), y_co_ao + 36);
      ctx.quadraticCurveTo(tam_x + huong * (rong_co * 0.96), y_co_ao - 8, tam_x + huong * (rong_co * 0.72), y_co_ao - 6);
      ctx.quadraticCurveTo(tam_x + huong * (rong_co * 0.32), y_co_ao + 24, tam_x, y_co_ao + 58);
      ctx.closePath();

      ctx.shadowColor = "rgba(15, 23, 42, 0.16)";
      ctx.shadowBlur = 12;
      ctx.shadowOffsetY = 6;
      const grad_co = ctx.createLinearGradient(tam_x, y_co_ao, tam_x + huong * rong_co, y_co_ao + 110);
      grad_co.addColorStop(0, "#ffffff");
      grad_co.addColorStop(1, "#f1f5f9");
      ctx.fillStyle = grad_co;
      ctx.fill();

      ctx.shadowColor = "transparent";
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    };

    ve_la_co(-1);
    ve_la_co(1);
  } else if (kieu_ao === "so_mi_nu") {
    const ve_co_v = (huong) => {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(tam_x, y_co_ao + 96);
      ctx.lineTo(tam_x + huong * (rong_co * 0.52), y_co_ao + 128);
      ctx.lineTo(tam_x + huong * (rong_co * 1.05), y_co_ao + 32);
      ctx.quadraticCurveTo(tam_x + huong * (rong_co * 0.88), y_co_ao - 6, tam_x + huong * (rong_co * 0.55), y_co_ao + 22);
      ctx.closePath();
      ctx.shadowColor = "rgba(15, 23, 42, 0.12)";
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 4;
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.shadowColor = "transparent";
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    };
    ve_co_v(-1);
    ve_co_v(1);
  }

  if (kieu_ao === "vest_cong_so") {
    const ve_than_vest = (huong) => {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(tam_x + huong * (rong_co * 0.92), y_co_ao + 2);
      ctx.quadraticCurveTo(tam_x + huong * (rong_vai * 0.56), y_vai_giua - 8, tam_x + huong * rong_vai, y_vai_ngoai);
      ctx.lineTo(tam_x + huong * (rong_vai * 1.10), CHIEU_CAO_3X4 + 20);
      ctx.lineTo(tam_x + huong * 22, CHIEU_CAO_3X4 + 20);
      ctx.lineTo(tam_x + huong * (rong_co * 0.72), y_co_ao + 130);
      ctx.closePath();
      const grad_vest = ctx.createLinearGradient(tam_x, y_co_ao, tam_x + huong * rong_vai, CHIEU_CAO_3X4);
      grad_vest.addColorStop(0, "#1e293b");
      grad_vest.addColorStop(1, "#0f172a");
      ctx.fillStyle = grad_vest;
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(tam_x + huong * (rong_co * 0.92), y_co_ao + 2);
      ctx.lineTo(tam_x + huong * (rong_co * 1.38), y_co_ao + 88);
      ctx.lineTo(tam_x + huong * (rong_co * 1.12), y_co_ao + 116);
      ctx.lineTo(tam_x + huong * (rong_co * 1.32), y_co_ao + 146);
      ctx.lineTo(tam_x + huong * 22, CHIEU_CAO_3X4 + 20);
      ctx.lineTo(tam_x + huong * (rong_co * 0.68), y_co_ao + 130);
      ctx.closePath();
      ctx.fillStyle = "#334155";
      ctx.fill();
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    };
    ve_than_vest(-1);
    ve_than_vest(1);
  }

  ctx.restore();
}

function ket_xuat_anh_the_3x4(khung_ve_tuy_chon) {
  if (!du_lieu_da_phan_tich) {
    return;
  }
  const khung_ve = khung_ve_tuy_chon || document.getElementById("khung_ve_ket_qua");
  if (!khung_ve) return;
  const ctx = khung_ve.getContext("2d");

  const { khung_nguoi_tach, khung_toc_vai, rong, cao, mat_chuan, mau_da } = du_lieu_da_phan_tich;
  const y_tran = mat_chuan[10].y * cao;
  const y_cam = mat_chuan[152].y * cao;
  const x_mui = mat_chuan[1].x * rong;
  const x_ham_trai = mat_chuan[172].x * rong;
  const x_ham_phai = mat_chuan[397].x * rong;
  const x_trung_tam_mat = (x_mui + (x_ham_trai + x_ham_phai) * 0.5) * 0.5;

  const chieu_cao_mat = Math.max(40, y_cam - y_tran);
  const ti_le_chuan = (430 * cau_hinh_hien_tai.ti_le_phong_to) / chieu_cao_mat;

  const tam_mat_dich_x = CHIEU_RONG_3X4 / 2;
  const y_cam_dich = 675 + cau_hinh_hien_tai.dich_doc;
  const dich_x = tam_mat_dich_x - x_trung_tam_mat * ti_le_chuan;
  const dich_y = y_cam_dich - y_cam * ti_le_chuan;

  const rong_ham_dich = Math.abs(x_ham_phai - x_ham_trai) * ti_le_chuan;
  const rong_co_ao = Math.max(96, Math.min(165, rong_ham_dich * 0.44 * cau_hinh_hien_tai.ti_le_rong_ao));
  const y_co_ao = y_cam_dich + 38;

  ctx.clearRect(0, 0, CHIEU_RONG_3X4, CHIEU_CAO_3X4);

  ve_phong_nen_anh_the(ctx, cau_hinh_hien_tai.mau_nen);
  ve_thanh_co_ao_sau_gay(ctx, tam_mat_dich_x, y_co_ao, rong_co_ao);
  ve_bu_da_co(ctx, tam_mat_dich_x, y_cam_dich, y_co_ao, rong_co_ao, mau_da);

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, CHIEU_RONG_3X4, y_co_ao + 85);
  ctx.clip();
  ctx.filter = `brightness(${cau_hinh_hien_tai.do_sang}) contrast(1.03) saturate(1.02)`;
  ctx.drawImage(khung_nguoi_tach, dich_x, dich_y, rong * ti_le_chuan, cao * ti_le_chuan);
  ctx.restore();

  ve_trang_phuc_studio(ctx, tam_mat_dich_x, y_co_ao, rong_co_ao, cau_hinh_hien_tai.kieu_ao, cau_hinh_hien_tai.mau_nen);

  if (cau_hinh_hien_tai.giu_toc_truoc_vai) {
    ctx.save();
    ctx.filter = `brightness(${cau_hinh_hien_tai.do_sang}) contrast(1.03)`;
    ctx.drawImage(khung_toc_vai, dich_x, dich_y, rong * ti_le_chuan, cao * ti_le_chuan);
    ctx.restore();
  }
}

function bat_cac_nut_xuat(trang_thai) {
  ["nut_tai_png", "nut_tai_jpg", "nut_tai_khay_4_anh", "nut_gan_vao_cv"].forEach((id) => {
    const nut = document.getElementById(id);
    if (nut) nut.disabled = !trang_thai;
  });
}

async function xu_ly_du_lieu_anh(duong_dan_anh) {
  const anh_goc = document.getElementById("anh_goc_xem_truoc");
  const cho_trong = document.getElementById("cho_trong_anh_goc");
  if (anh_goc && cho_trong) {
    anh_goc.src = duong_dan_anh;
    anh_goc.classList.remove("an_khoi");
    cho_trong.classList.add("an_khoi");
  }
  bat_cac_nut_xuat(false);
  try {
    cap_nhat_trang_thai("Đang phân tích khuôn mặt, tách phông nền và ghép áo sơ mi trắng...", "");
    await phan_tich_anh_chan_dung(duong_dan_anh);
    ket_xuat_anh_the_3x4();
    bat_cac_nut_xuat(true);
    cap_nhat_trang_thai("Hoàn tất! Ảnh thẻ 3x4 (900 × 1200 px) đã sẵn sàng để tải về hoặc gắn vào CV.", "trang_thai_xong");
  } catch (loi) {
    cap_nhat_trang_thai("Lỗi: " + loi.message, "trang_thai_loi");
  }
}

function xuat_khay_4_anh_10x15() {
  const khung_nguon = document.getElementById("khung_ve_ket_qua");
  if (!khung_nguon) return null;
  const khung_in = document.createElement("canvas");
  khung_in.width = 1800;
  khung_in.height = 1200;
  const ctx = khung_in.getContext("2d");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, 1800, 1200);

  const rong_anh = 410;
  const cao_anh = 547;
  const khoang_ngang = (1800 - 2 * rong_anh) / 3;
  const khoang_doc = (1200 - 2 * cao_anh) / 3;

  for (let hang = 0; hang < 2; hang++) {
    for (let cot = 0; cot < 2; cot++) {
      const x = khoang_ngang + cot * (rong_anh + khoang_ngang);
      const y = khoang_doc + hang * (cao_anh + khoang_doc);
      ctx.drawImage(khung_nguon, x, y, rong_anh, cao_anh);
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, rong_anh, cao_anh);
    }
  }
  return khung_in.toDataURL("image/jpeg", 0.96);
}

function tai_xuong_tu_url(data_url, ten_tep) {
  const the_a = document.createElement("a");
  the_a.href = data_url;
  the_a.download = ten_tep;
  document.body.appendChild(the_a);
  the_a.click();
  document.body.removeChild(the_a);
}

function khoi_dong_giao_dien_studio() {
  if (!document.getElementById("khung_ve_ket_qua")) {
    return;
  }
  const nut_doi_che_do = document.getElementById("nut_doi_che_do_studio");
  if (nut_doi_che_do) {
    nut_doi_che_do.addEventListener("click", () => {
      const che_do_moi = document.documentElement.getAttribute("data-giao-dien") === "toi" ? "sang" : "toi";
      document.documentElement.setAttribute("data-giao-dien", che_do_moi);
      nut_doi_che_do.textContent = che_do_moi === "toi" ? "Sáng" : "Tối";
    });
  }

  const chon_tep_anh = document.getElementById("chon_tep_anh");
  const vung_tai_anh = document.getElementById("vung_tai_anh");

  function doc_tep_anh(tep) {
    if (!tep || !tep.type.startsWith("image/")) return;
    const trinh_doc = new FileReader();
    trinh_doc.onload = (su_kien) => xu_ly_du_lieu_anh(su_kien.target.result);
    trinh_doc.readAsDataURL(tep);
  }

  if (chon_tep_anh) {
    chon_tep_anh.addEventListener("change", (su_kien) => {
      if (su_kien.target.files && su_kien.target.files[0]) {
        doc_tep_anh(su_kien.target.files[0]);
      }
    });
  }

  if (vung_tai_anh) {
    vung_tai_anh.addEventListener("dragover", (e) => {
      e.preventDefault();
      vung_tai_anh.classList.add("dang_keo_qua");
    });
    vung_tai_anh.addEventListener("dragleave", () => {
      vung_tai_anh.classList.remove("dang_keo_qua");
    });
    vung_tai_anh.addEventListener("drop", (e) => {
      e.preventDefault();
      vung_tai_anh.classList.remove("dang_keo_qua");
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) {
        doc_tep_anh(e.dataTransfer.files[0]);
      }
    });
  }

  window.addEventListener("paste", (e) => {
    if (!e.clipboardData || !e.clipboardData.items) return;
    for (const item of e.clipboardData.items) {
      if (item.type.startsWith("image/")) {
        doc_tep_anh(item.getAsFile());
        break;
      }
    }
  });

  document.querySelectorAll("[data-chon-nen]").forEach((nut) => {
    nut.addEventListener("click", () => {
      document.querySelectorAll("[data-chon-nen]").forEach((n) => n.classList.remove("dang_chon"));
      nut.classList.add("dang_chon");
      cau_hinh_hien_tai.mau_nen = nut.getAttribute("data-chon-nen");
      ket_xuat_anh_the_3x4();
    });
  });

  document.querySelectorAll("[data-chon-ao]").forEach((nut) => {
    nut.addEventListener("click", () => {
      document.querySelectorAll("[data-chon-ao]").forEach((n) => n.classList.remove("dang_chon"));
      nut.classList.add("dang_chon");
      cau_hinh_hien_tai.kieu_ao = nut.getAttribute("data-chon-ao");
      ket_xuat_anh_the_3x4();
    });
  });

  const gan_thanh_truot = (id_thanh, id_gia_tri, khoa, hau_to) => {
    const thanh = document.getElementById(id_thanh);
    const nhan = document.getElementById(id_gia_tri);
    if (!thanh) return;
    thanh.addEventListener("input", () => {
      cau_hinh_hien_tai[khoa] = Number(thanh.value);
      if (nhan) {
        nhan.textContent = (hau_to ? Math.round(cau_hinh_hien_tai[khoa]) + hau_to : cau_hinh_hien_tai[khoa].toFixed(2));
      }
      ket_xuat_anh_the_3x4();
    });
  };

  gan_thanh_truot("thanh_thu_phong", "gia_tri_thu_phong", "ti_le_phong_to", "");
  gan_thanh_truot("thanh_dich_doc", "gia_tri_dich_doc", "dich_doc", " px");
  gan_thanh_truot("thanh_rong_ao", "gia_tri_rong_ao", "ti_le_rong_ao", "");
  gan_thanh_truot("thanh_do_sang", "gia_tri_do_sang", "do_sang", "");

  const hop_kiem_toc = document.getElementById("hop_kiem_toc_truoc_vai");
  if (hop_kiem_toc) {
    hop_kiem_toc.addEventListener("change", () => {
      cau_hinh_hien_tai.giu_toc_truoc_vai = hop_kiem_toc.checked;
      ket_xuat_anh_the_3x4();
    });
  }

  const nut_dat_lai = document.getElementById("nut_dat_lai_thong_so");
  if (nut_dat_lai) {
    nut_dat_lai.addEventListener("click", () => {
      cau_hinh_hien_tai.ti_le_phong_to = 1.0;
      cau_hinh_hien_tai.dich_doc = 0;
      cau_hinh_hien_tai.ti_le_rong_ao = 1.0;
      cau_hinh_hien_tai.do_sang = 1.04;
      cau_hinh_hien_tai.giu_toc_truoc_vai = true;
      document.getElementById("thanh_thu_phong").value = "1.00";
      document.getElementById("gia_tri_thu_phong").textContent = "1.00";
      document.getElementById("thanh_dich_doc").value = "0";
      document.getElementById("gia_tri_dich_doc").textContent = "0 px";
      document.getElementById("thanh_rong_ao").value = "1.00";
      document.getElementById("gia_tri_rong_ao").textContent = "1.00";
      document.getElementById("thanh_do_sang").value = "1.04";
      document.getElementById("gia_tri_do_sang").textContent = "1.04";
      document.getElementById("hop_kiem_toc_truoc_vai").checked = true;
      ket_xuat_anh_the_3x4();
    });
  }

  const khung_ve = document.getElementById("khung_ve_ket_qua");
  document.getElementById("nut_tai_png").addEventListener("click", () => {
    tai_xuong_tu_url(khung_ve.toDataURL("image/png"), "anh_the_3x4.png");
  });
  document.getElementById("nut_tai_jpg").addEventListener("click", () => {
    tai_xuong_tu_url(khung_ve.toDataURL("image/jpeg", 0.96), "anh_the_3x4.jpg");
  });
  document.getElementById("nut_tai_khay_4_anh").addEventListener("click", () => {
    const du_lieu = xuat_khay_4_anh_10x15();
    if (du_lieu) tai_xuong_tu_url(du_lieu, "khay_4_anh_3x4_10x15.jpg");
  });

  document.getElementById("nut_gan_vao_cv").addEventListener("click", async () => {
    const du_lieu_png = khung_ve.toDataURL("image/png");
    const hop_kiem_pdf = document.getElementById("hop_kiem_hien_anh_tren_pdf");
    const hien_tren_pdf = hop_kiem_pdf ? hop_kiem_pdf.checked : false;
    try {
      localStorage.setItem("anh_the_3x4_tam_cho_cv", du_lieu_png);
    } catch (loi) {
      cap_nhat_trang_thai("Không thể lưu tạm vào trình duyệt.", "trang_thai_loi");
    }

    try {
      if (window.ket_noi_api && window.ket_noi_api.lay_dia_chi_backend()) {
        await window.ket_noi_api.gui_anh_the_len_backend(du_lieu_png, hien_tren_pdf);
        cap_nhat_trang_thai("Đã gửi ảnh thẻ 3x4 sang Backend để lưu vào cv.yaml!", "trang_thai_xong");
        return;
      }
    } catch (loi) {
    }
    cap_nhat_trang_thai("Đã gắn ảnh 3x4 vào CV xem trước trên trình duyệt! Quay lại CV Portfolio để xem ngay.", "trang_thai_xong");
  });
}

window.xu_ly_anh_the_tu_dong = async function (du_lieu_anh_url, tuy_chon) {
  Object.assign(cau_hinh_hien_tai, tuy_chon || {});
  await phan_tich_anh_chan_dung(du_lieu_anh_url);
  let khung_ve = document.getElementById("khung_ve_ket_qua");
  if (!khung_ve) {
    khung_ve = document.createElement("canvas");
    khung_ve.width = CHIEU_RONG_3X4;
    khung_ve.height = CHIEU_CAO_3X4;
  }
  ket_xuat_anh_the_3x4(khung_ve);
  if (tuy_chon && tuy_chon.dinh_dang === "jpeg") {
    return khung_ve.toDataURL("image/jpeg", 0.92);
  }
  return khung_ve.toDataURL("image/png");
};

window.cat_anh_goc_3x4 = async function (du_lieu_anh_url) {
  const anh = await tai_anh_tu_url(du_lieu_anh_url);
  const rong_goc = anh.naturalWidth;
  const cao_goc = anh.naturalHeight;
  const ti_le_dich = 3 / 4;
  let rong_cat = rong_goc;
  let cao_cat = cao_goc;
  let x_cat = 0;
  let y_cat = 0;

  if (rong_goc / cao_goc > ti_le_dich) {
    rong_cat = Math.round(cao_goc * ti_le_dich);
    x_cat = Math.round((rong_goc - rong_cat) / 2);
  } else {
    cao_cat = Math.round(rong_goc / ti_le_dich);
    y_cat = Math.round((cao_goc - cao_cat) / 4);
  }

  const khung = document.createElement("canvas");
  khung.width = 600;
  khung.height = 800;
  const ctx = khung.getContext("2d");
  ctx.drawImage(anh, x_cat, y_cat, rong_cat, cao_cat, 0, 0, 600, 800);
  return khung.toDataURL("image/jpeg", 0.92);
};

khoi_dong_giao_dien_studio();

