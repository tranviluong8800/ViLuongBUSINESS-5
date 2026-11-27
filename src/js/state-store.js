const STORAGE_KEY = "VI_LUONG_BUSINESS_STATE_V1";
const MAX_PROFILES = 3;

function createDefaultProfile(index = 1) {
  return {
    id: `profile_${index}`,
    name: index === 1 ? "Trần Vĩ Lương" : `Tài khoản ${index}`,
    email: index === 1 ? "tranviluong8800@gmail.com" : "",
    role: index === 1 ? "Chủ quản lý" : "Nhân viên",
    phone: index === 1 ? "0795678923" : "",
    address: "48/4/20 Đường Số 6, Phường Bình Trị Đông, TP. Hồ Chí Minh (cũ: Phường Bình Hưng Hòa A, Quận Bình Tân)"
  };
}

function createInitialState() {
  const p1 = createDefaultProfile(1);
  return {
    activeProfileId: p1.id,
    profiles: [p1],
    settings: {
      theme: "ocean-glass",
      wallpaperDataUrl: "",
      currencyUnit: "VND",
      autoPrintReceipt: false,
      bluetoothPrinterName: "",
      vietqr: {
        bankBin: "970436",
        accountNo: "",
        accountName: "TRAN VI LUONG",
        defaultNote: "Thanh toan don hang VI LUONG BUSINESS"
      },
      voiceAssistant: {
        enabled: true,
        wakeWords: ["lương ơi", "trợ lý ơi"],
        volume: 0.9,
        independentChannel: true,
        readNotifications: true,
        notificationLanguages: ["vi", "yue"]
      },
      cloudSync: {
        enabled: false,
        lastSyncAt: "",
        autoSync: false
      }
    },
    inventory: [
      {
        id: "M001",
        sku: "MC-01",
        name: "Máy may bao bì công nghiệp",
        category: "Máy móc",
        costPrice: 8500000,
        sellPrice: 11200000,
        stock: 4,
        unit: "Máy"
      },
      {
        id: "M002",
        sku: "PK-02",
        name: "Bộ kim & dầu máy chuyên dụng",
        category: "Phụ kiện",
        costPrice: 180000,
        sellPrice: 320000,
        stock: 15,
        unit: "Bộ"
      }
    ],
    customers: [
      {
        id: "KH001",
        name: "Khách lẻ giao nhanh",
        phone: "0766660309",
        address: "Phường Bình Trị Đông, TP. Hồ Chí Minh (cũ: Phường Bình Hưng Hòa A, Quận Bình Tân)",
        note: "Khách quen"
      }
    ],
    orders: [],
    transactions: [],
    notificationLogs: []
  };
}

function normalizeState(raw) {
  const base = createInitialState();
  if (!raw || typeof raw !== "object") return base;

  const profiles = Array.isArray(raw.profiles) && raw.profiles.length > 0
    ? raw.profiles.slice(0, MAX_PROFILES).map((p, idx) => ({
        ...createDefaultProfile(idx + 1),
        ...p
      }))
    : base.profiles;

  const activeProfileId = profiles.some((p) => p.id === raw.activeProfileId)
    ? raw.activeProfileId
    : profiles[0].id;

  return {
    ...base,
    ...raw,
    profiles,
    activeProfileId,
    settings: {
      ...base.settings,
      ...(raw.settings || {}),
      vietqr: {
        ...base.settings.vietqr,
        ...((raw.settings && raw.settings.vietqr) || {})
      },
      voiceAssistant: {
        ...base.settings.voiceAssistant,
        ...((raw.settings && raw.settings.voiceAssistant) || {})
      },
      cloudSync: {
        ...base.settings.cloudSync,
        ...((raw.settings && raw.settings.cloudSync) || {})
      }
    },
    inventory: Array.isArray(raw.inventory) ? raw.inventory : base.inventory,
    customers: Array.isArray(raw.customers) ? raw.customers : base.customers,
    orders: Array.isArray(raw.orders) ? raw.orders : base.orders,
    transactions: Array.isArray(raw.transactions) ? raw.transactions : base.transactions,
    notificationLogs: Array.isArray(raw.notificationLogs) ? raw.notificationLogs : base.notificationLogs
  };
}

let appState = createInitialState();
const stateListeners = new Set();

function loadState() {
  try {
    const rawText = localStorage.getItem(STORAGE_KEY);
    if (rawText) {
      appState = normalizeState(JSON.parse(rawText));
    } else {
      appState = createInitialState();
    }
  } catch (err) {
    console.warn("Lỗi đọc state localStorage, khôi phục mặc định:", err);
    appState = createInitialState();
  }
  return appState;
}

function saveState(nextState = appState) {
  appState = normalizeState(nextState);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
  } catch (err) {
    console.warn("Không thể lưu vào localStorage:", err);
  }
  stateListeners.forEach((fn) => {
    try {
      fn(appState);
    } catch (e) {
      console.error("Lỗi listener state:", e);
    }
  });
  return appState;
}

function updateState(updaterFn) {
  const draft = JSON.parse(JSON.stringify(appState));
  const result = updaterFn(draft);
  return saveState(result || draft);
}

function subscribeState(listener) {
  stateListeners.add(listener);
  return () => stateListeners.delete(listener);
}

function getActiveProfile() {
  return appState.profiles.find((p) => p.id === appState.activeProfileId) || appState.profiles[0];
}
