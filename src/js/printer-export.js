function formatReceiptText(order) {
  const profile = getActiveProfile();
  const lines = [];
  lines.push("===============================");
  lines.push("      VI LUONG BUSINESS");
  lines.push("===============================");
  lines.push(`Ma don: ${order.id}`);
  lines.push(`Ngay: ${new Date(order.createdAt).toLocaleString("vi-VN")}`);
  lines.push(`Phu trach: ${profile?.name || "Tran Vi Luong"}`);
  lines.push(`Khach hang: ${order.customerName || "Khach le"}`);
  if (order.customerPhone) lines.push(`SDT: ${order.customerPhone}`);
  if (order.customerAddress) lines.push(`DC: ${order.customerAddress}`);
  lines.push("-------------------------------");

  (order.items || []).forEach((it) => {
    const lineTotal = parseMoneyInput(it.sellPrice) * (parseInt(it.qty, 10) || 1);
    lines.push(`${it.name} x${it.qty}`);
    lines.push(`  Don gia: ${formatMoney(it.sellPrice)} | Thanh tien: ${formatMoney(lineTotal)}`);
  });

  lines.push("-------------------------------");
  lines.push(`Tong cong: ${formatMoney(order.totalAmount)}`);
  lines.push(`Da thanh toan: ${formatMoney(order.paidAmount)}`);
  const remain = Math.max(0, parseMoneyInput(order.totalAmount) - parseMoneyInput(order.paidAmount));
  lines.push(`Con lai: ${formatMoney(remain)}`);
  if (order.note) lines.push(`Ghi chu: ${order.note}`);
  lines.push("===============================");
  lines.push("  Cam on quy khach da ung ho!");
  return lines.join("\n");
}

function printOrderReceipt(order) {
  if (!order) return { ok: false, message: "Không tìm thấy đơn hàng để in." };
  const receiptText = formatReceiptText(order);

  // Cầu nối native Android nếu đóng gói qua Capacitor/WebView interface
  if (window.AndroidBridge && typeof window.AndroidBridge.printBluetooth === "function") {
    try {
      const printerName = appState?.settings?.bluetoothPrinterName || "";
      window.AndroidBridge.printBluetooth(printerName, receiptText);
      return { ok: true, message: "Đã gửi lệnh in qua máy in Bluetooth." };
    } catch (err) {
      console.warn("Lỗi gọi AndroidBridge.printBluetooth:", err);
    }
  }

  // Fallback trên trình duyệt web: mở cửa sổ in hóa đơn
  const win = window.open("", "_blank", "width=380,height=600");
  if (win) {
    const safeText = receiptText.replace(/</g, "&lt;").replace(/>/g, "&gt;");
    win.document.write(`<pre style="font-family:monospace;font-size:13px;padding:12px;">${safeText}</pre>`);
    win.document.close();
    win.focus();
    win.print();
    return { ok: true, message: "Đã mở bản in hóa đơn." };
  }

  return { ok: false, message: "Không thể mở cửa sổ in." };
}

function downloadJsonFile(filename, dataObj) {
  const blob = new Blob([JSON.stringify(dataObj, null, 2)], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function downloadCsvFile(filename, rows) {
  const csvContent = rows
    .map((row) =>
      row
        .map((cell) => {
          const s = String(cell ?? "").replace(/"/g, '""');
          return `"${s}"`;
        })
        .join(",")
    )
    .join("\n");

  const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function exportBusinessBackup() {
  const dateTag = getDateKey(Date.now()) || "backup";
  downloadJsonFile(`vi-luong-business-${dateTag}.json`, appState);
}

function exportOrdersCsv() {
  const dateTag = getDateKey(Date.now()) || "orders";
  const header = ["Ma don", "Ngay tao", "Khach hang", "SDT", "Dia chi", "Tong tien", "Da thu", "Con lai", "Trang thai"];
  const body = (appState.orders || []).map((o) => {
    const total = parseMoneyInput(o.totalAmount);
    const paid = parseMoneyInput(o.paidAmount);
    const remain = Math.max(0, total - paid);
    return [o.id, o.createdAt, o.customerName, o.customerPhone, o.customerAddress, total, paid, remain, o.status];
  });
  downloadCsvFile(`don-hang-vi-luong-${dateTag}.csv`, [header, ...body]);
}
