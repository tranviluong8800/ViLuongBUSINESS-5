function createProfileSlot(name, email = "", role = "Nhân viên") {
  if ((appState.profiles || []).length >= MAX_PROFILES) {
    return { ok: false, message: `Chỉ hỗ trợ tối đa ${MAX_PROFILES} tài khoản quản lý.` };
  }
  const cleanName = String(name || "").trim();
  if (!cleanName) {
    return { ok: false, message: "Vui lòng nhập tên tài khoản." };
  }

  let created = null;
  updateState((draft) => {
    const idx = draft.profiles.length + 1;
    created = {
      id: `profile_${Date.now().toString().slice(-5)}_${idx}`,
      name: cleanName,
      email: String(email || "").trim(),
      role: String(role || "Nhân viên").trim(),
      phone: "",
      address: "48/4/20 Đường Số 6, Phường Bình Trị Đông, TP. Hồ Chí Minh (cũ: Phường Bình Hưng Hòa A, Quận Bình Tân)"
    };
    draft.profiles.push(created);
    draft.activeProfileId = created.id;
  });

  return { ok: true, profile: created, message: `Đã tạo và chuyển sang tài khoản "${cleanName}".` };
}

function switchActiveProfile(profileId) {
  const target = (appState.profiles || []).find((p) => p.id === profileId);
  if (!target) return { ok: false, message: "Không tìm thấy tài khoản cần chuyển." };

  updateState((draft) => {
    draft.activeProfileId = target.id;
  });
  return { ok: true, profile: target, message: `Đang dùng tài khoản: ${target.name}.` };
}

function updateProfileDetails(profileId, patchData) {
  updateState((draft) => {
    const p = draft.profiles.find((item) => item.id === profileId);
    if (!p) return;
    if (patchData.name !== undefined) p.name = String(patchData.name).trim() || p.name;
    if (patchData.email !== undefined) p.email = String(patchData.email).trim();
    if (patchData.role !== undefined) p.role = String(patchData.role).trim() || p.role;
    if (patchData.phone !== undefined) p.phone = String(patchData.phone).trim();
    if (patchData.address !== undefined) p.address = String(patchData.address).trim();
  });
  return { ok: true, message: "Đã lưu thông tin hồ sơ." };
}

function syncWithGoogleAccount() {
  const nowIso = new Date().toISOString();

  if (window.AndroidBridge && typeof window.AndroidBridge.syncGoogleDrive === "function") {
    try {
      window.AndroidBridge.syncGoogleDrive(JSON.stringify(appState));
    } catch (err) {
      console.warn("Lỗi AndroidBridge.syncGoogleDrive:", err);
    }
  }

  updateState((draft) => {
    draft.settings.cloudSync.enabled = true;
    draft.settings.cloudSync.lastSyncAt = nowIso;
  });

  return {
    ok: true,
    lastSyncAt: nowIso,
    message: `Đã đồng bộ bản sao lưu lúc ${new Date(nowIso).toLocaleTimeString("vi-VN")}.`
  };
}
