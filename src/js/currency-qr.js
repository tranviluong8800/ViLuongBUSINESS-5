function parseMoneyInput(rawValue) {
  if (typeof rawValue === "number") {
    return Number.isFinite(rawValue) ? Math.round(rawValue) : 0;
  }
  const digitsOnly = String(rawValue || "").replace(/[^\d-]/g, "");
  const num = parseInt(digitsOnly, 10);
  return Number.isNaN(num) ? 0 : num;
}

function formatMoney(amount, currencyUnit = appState?.settings?.currencyUnit || "VND") {
  const value = parseMoneyInput(amount);
  if (currencyUnit === "USD") {
    const usd = value / 25000;
    return `$${usd.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
  return `${value.toLocaleString("vi-VN")} ₫`;
}

function formatMoneyLivePreview(rawValue, currencyUnit = appState?.settings?.currencyUnit || "VND") {
  const num = parseMoneyInput(rawValue);
  if (!num) return `Nhập số tiền (${currencyUnit})`;
  return `Xem trước: ${formatMoney(num, currencyUnit)}`;
}

function attachMoneyInputFormatter(inputEl, previewEl, onChangeCallback) {
  if (!inputEl) return;

  const refresh = () => {
    const num = parseMoneyInput(inputEl.value);
    const caretAtEnd = document.activeElement === inputEl;
    inputEl.value = num > 0 ? num.toLocaleString("vi-VN") : "";
    if (caretAtEnd) {
      const len = inputEl.value.length;
      inputEl.setSelectionRange(len, len);
    }
    if (previewEl) {
      previewEl.textContent = formatMoneyLivePreview(num);
    }
    if (typeof onChangeCallback === "function") {
      onChangeCallback(num);
    }
  };

  inputEl.addEventListener("input", refresh);
  refresh();
}

function buildVietQrImageUrl({ bankBin, accountNo, accountName, amount, note, template = "compact2" }) {
  const cleanBin = String(bankBin || "").replace(/\D/g, "");
  const cleanAccount = String(accountNo || "").trim().replace(/\s+/g, "");
  const cleanAmount = Math.max(0, parseMoneyInput(amount));
  const cleanNote = encodeURIComponent(String(note || "").trim().slice(0, 60));
  const cleanName = encodeURIComponent(String(accountName || "").trim().slice(0, 50));

  if (!cleanBin || !cleanAccount) {
    return "";
  }

  const baseUrl = `https://img.vietqr.io/image/${cleanBin}-${cleanAccount}-${template}.png`;
  const params = [];
  if (cleanAmount > 0) params.push(`amount=${cleanAmount}`);
  if (cleanNote) params.push(`addInfo=${cleanNote}`);
  if (cleanName) params.push(`accountName=${cleanName}`);

  return params.length > 0 ? `${baseUrl}?${params.join("&")}` : baseUrl;
}
