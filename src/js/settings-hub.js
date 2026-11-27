function applyThemeAndWallpaper(settings = appState.settings) {
  const theme = settings?.theme || "ocean-glass";
  document.body.setAttribute("data-theme", theme);

  const wp = settings?.wallpaperDataUrl || "";
  if (wp) {
    document.documentElement.style.setProperty("--wallpaper-url", `url("${wp}")`);
  } else {
    document.documentElement.style.setProperty("--wallpaper-url", "none");
  }
}

function handleWallpaperFileUpload(file) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error("Chưa chọn ảnh nền."));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || "");
      updateState((draft) => {
        draft.settings.wallpaperDataUrl = dataUrl;
      });
      applyThemeAndWallpaper();
      resolve(dataUrl);
    };
    reader.onerror = () => reject(new Error("Không đọc được file ảnh."));
    reader.readAsDataURL(file);
  });
}

function renderSettingsModal() {
  const modal = document.getElementById("settingsModal");
  const body = document.getElementById("settingsModalBody");
  if (!modal || !body) return;

  const activeProfile = getActiveProfile();
  const s = appState.settings;
  const bankOptions = (typeof VN_BANKS !== "undefined" ? VN_BANKS : [])
    .map((b) => `<option value="${b.bin}" ${b.bin === s.vietqr.bankBin ? "selected" : ""}>${b.shortName} (${b.bin})</option>`)
    .join("");

  const profileOptions = (appState.profiles || [])
    .map((p) => `<option value="${p.id}" ${p.id === activeProfile.id ? "selected" : ""}>${p.name} - ${p.role}</option>`)
    .join("");

  body.innerHTML = `
    <div class="compact-row" style="justify-content:space-between;align-items:center;margin-bottom:8px;">
      <h3 class="section-title" style="margin:0;">Cài đặt trung tâm</h3>
      <button id="btnCloseSettings" type="button" class="icon-btn btn-soft-glass">Đóng</button>
    </div>

    <div class="section-card liquid-glass">
      <div class="section-title">Tài khoản đang hoạt động (tối đa ${MAX_PROFILES})</div>
      <div class="field-group">
        <select id="setActiveProfileSelect" class="input-glass">${profileOptions}</select>
      </div>
      <div class="compact-row field-group">
        <input id="setProfileName" type="text" class="input-glass" value="${activeProfile.name}" placeholder="Họ tên" />
        <input id="setProfilePhone" type="text" class="input-glass" value="${activeProfile.phone}" placeholder="Số điện thoại" />
      </div>
      <div class="compact-row field-group">
        <input id="setNewProfileName" type="text" class="input-glass" placeholder="Tên tài khoản mới..." />
        <button id="btnAddProfileSlot" type="button" class="icon-btn btn-soft-glass">+ Thêm slot</button>
      </div>
      <div class="compact-row">
        <button id="btnSaveProfile" type="button" class="icon-btn btn-primary-glass">Lưu hồ sơ</button>
        <button id="btnSyncGoogle" type="button" class="icon-btn btn-soft-glass">Đồng bộ ngay</button>
      </div>
    </div>

    <div class="section-card liquid-glass">
      <div class="section-title">Giao diện &amp; hình nền</div>
      <div class="compact-row field-group">
        <select id="setThemeSelect" class="input-glass">
          <option value="ocean-glass" ${s.theme === "ocean-glass" ? "selected" : ""}>Ocean Glass</option>
          <option value="mint-white" ${s.theme === "mint-white" ? "selected" : ""}>Mint White</option>
          <option value="royal-sapphire" ${s.theme === "royal-sapphire" ? "selected" : ""}>Royal Sapphire</option>
        </select>
        <select id="setCurrencySelect" class="input-glass">
          <option value="VND" ${s.currencyUnit === "VND" ? "selected" : ""}>VND (₫)</option>
          <option value="USD" ${s.currencyUnit === "USD" ? "selected" : ""}>USD ($)</option>
        </select>
      </div>
      <div class="compact-row">
        <input id="setWallpaperFile" type="file" accept="image/*" class="input-glass" />
        <button id="btnClearWallpaper" type="button" class="icon-btn btn-soft-glass">Xóa nền</button>
      </div>
    </div>

    <div class="section-card liquid-glass">
      <div class="section-title">VietQR &amp; máy in Bluetooth</div>
      <div class="compact-row field-group">
        <select id="setVietqrBank" class="input-glass">${bankOptions}</select>
        <input id="setVietqrAccount" type="text" class="input-glass" value="${s.vietqr.accountNo}" placeholder="Số tài khoản nhận tiền" />
      </div>
      <div class="compact-row field-group">
        <input id="setVietqrName" type="text" class="input-glass" value="${s.vietqr.accountName}" placeholder="Chủ tài khoản (không dấu)" />
        <input id="setPrinterName" type="text" class="input-glass" value="${s.bluetoothPrinterName}" placeholder="Tên máy in BT" />
      </div>
      <div class="compact-row">
        <button id="btnSaveSettings" type="button" class="icon-btn btn-primary-glass">Lưu cài đặt</button>
        <button id="btnExportJson" type="button" class="icon-btn btn-soft-glass">Xuất JSON</button>
        <button id="btnExportCsv" type="button" class="icon-btn btn-soft-glass">Xuất CSV</button>
      </div>
    </div>
  `;

  modal.classList.add("open");

  document.getElementById("btnCloseSettings")?.addEventListener("click", () => {
    modal.classList.remove("open");
  });

  document.getElementById("setActiveProfileSelect")?.addEventListener("change", (e) => {
    switchActiveProfile(e.target.value);
    renderSettingsModal();
    renderApp();
  });

  document.getElementById("btnAddProfileSlot")?.addEventListener("click", () => {
    const newName = document.getElementById("setNewProfileName")?.value || "";
    const res = createProfileSlot(newName);
    alert(res.message);
    if (res.ok) {
      renderSettingsModal();
      renderApp();
    }
  });

  document.getElementById("btnSaveProfile")?.addEventListener("click", () => {
    updateProfileDetails(activeProfile.id, {
      name: document.getElementById("setProfileName")?.value,
      phone: document.getElementById("setProfilePhone")?.value
    });
    renderApp();
    alert("Đã cập nhật thông tin tài khoản.");
  });

  document.getElementById("btnSyncGoogle")?.addEventListener("click", () => {
    const res = syncWithGoogleAccount();
    alert(res.message);
  });

  document.getElementById("setWallpaperFile")?.addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await handleWallpaperFileUpload(file);
      alert("Đã cập nhật hình nền.");
    } catch (err) {
      alert(err.message);
    }
  });

  document.getElementById("btnClearWallpaper")?.addEventListener("click", () => {
    updateState((draft) => {
      draft.settings.wallpaperDataUrl = "";
    });
    applyThemeAndWallpaper();
    alert("Đã xóa hình nền tùy chỉnh.");
  });

  document.getElementById("btnSaveSettings")?.addEventListener("click", () => {
    updateState((draft) => {
      draft.settings.theme = document.getElementById("setThemeSelect")?.value || "ocean-glass";
      draft.settings.currencyUnit = document.getElementById("setCurrencySelect")?.value || "VND";
      draft.settings.vietqr.bankBin = document.getElementById("setVietqrBank")?.value || "970436";
      draft.settings.vietqr.accountNo = document.getElementById("setVietqrAccount")?.value?.trim() || "";
      draft.settings.vietqr.accountName = document.getElementById("setVietqrName")?.value?.trim() || "";
      draft.settings.bluetoothPrinterName = document.getElementById("setPrinterName")?.value?.trim() || "";
    });
    applyThemeAndWallpaper();
    renderApp();
    alert("Đã lưu cấu hình.");
  });

  document.getElementById("btnExportJson")?.addEventListener("click", exportBusinessBackup);
  document.getElementById("btnExportCsv")?.addEventListener("click", exportOrdersCsv);
}
