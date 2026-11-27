function speakAssistantText(text, lang = "vi-VN") {
  const cleanText = String(text || "").trim();
  if (!cleanText) return;

  const cfg = appState?.settings?.voiceAssistant || {};
  const volume = typeof cfg.volume === "number" ? Math.max(0, Math.min(1, cfg.volume)) : 0.9;

  if (cfg.independentChannel && window.AndroidBridge && typeof window.AndroidBridge.speakIndependent === "function") {
    try {
      window.AndroidBridge.speakIndependent(cleanText, lang, volume);
      return;
    } catch (err) {
      console.warn("Lỗi AndroidBridge.speakIndependent:", err);
    }
  }

  if ("speechSynthesis" in window) {
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(cleanText);
      utter.lang = lang;
      utter.volume = volume;
      window.speechSynthesis.speak(utter);
    } catch (err) {
      console.warn("Lỗi speechSynthesis:", err);
    }
  }
}

function handleNotificationEvent({ appName, title, body, lang }) {
  const cfg = appState?.settings?.voiceAssistant || {};
  const detectedLang = lang || (/[一-龥]/.test(`${title} ${body}`) ? "yue-HK" : "vi-VN");
  const entry = {
    id: `TB-${Date.now().toString().slice(-6)}`,
    time: new Date().toISOString(),
    appName: String(appName || "Thông báo"),
    title: String(title || ""),
    body: String(body || ""),
    lang: detectedLang
  };

  updateState((draft) => {
    draft.notificationLogs = [entry, ...(draft.notificationLogs || [])].slice(0, 100);
  });

  if (cfg.enabled && cfg.readNotifications) {
    const allowedLangs = Array.isArray(cfg.notificationLanguages) ? cfg.notificationLanguages : ["vi", "yue"];
    const shortLang = detectedLang.startsWith("yue") ? "yue" : "vi";
    if (allowedLangs.includes(shortLang)) {
      speakAssistantText(`${entry.appName}: ${entry.title}. ${entry.body}`, detectedLang);
    }
  }

  return entry;
}

function processAssistantCommand(rawCommand) {
  const cmd = String(rawCommand || "").trim();
  if (!cmd) return "Bạn chưa nhập hoặc nói nội dung lệnh.";

  const lower = cmd.toLowerCase();
  const metrics = computeOverviewMetrics(appState);

  if (lower.includes("doanh thu") || lower.includes("lợi nhuận") || lower.includes("hôm nay")) {
    return `Hôm nay doanh thu ${formatMoney(metrics.todayRevenue)}, lợi nhuận ước tính ${formatMoney(metrics.todayProfit)}. Tháng này doanh thu ${formatMoney(metrics.monthRevenue)}.`;
  }

  if (lower.includes("tồn kho") || lower.includes("kho máy") || lower.includes("còn mấy")) {
    const lines = (appState.inventory || []).map((it) => `${it.name}: còn ${it.stock} ${it.unit}`);
    return lines.length > 0 ? `Tình trạng kho: ${lines.join("; ")}.` : "Kho hiện chưa có sản phẩm nào.";
  }

  if (lower.includes("công nợ") || lower.includes("chưa thu") || lower.includes("nợ")) {
    return `Tổng tiền khách chưa thanh toán hiện là ${formatMoney(metrics.unpaidBalance)}, có ${metrics.pendingOrdersCount} đơn đang xử lý.`;
  }

  // Hỗ trợ cú pháp nhanh: "tạo đơn <tên khách> <số tiền>"
  const createMatch = cmd.match(/tạo đơn\s+(.+?)\s+(\d[\d.,]*)/i);
  if (createMatch) {
    const custName = createMatch[1].trim();
    const amount = parseMoneyInput(createMatch[2]);
    if (amount > 0) {
      const sampleItem = appState.inventory?.[0];
      const order = submitNewOrder({
        customerName: custName,
        customerAddress: "Phường Bình Trị Đông, TP. Hồ Chí Minh (cũ: Phường Bình Hưng Hòa A, Quận Bình Tân)",
        items: [
          {
            productId: sampleItem?.id || "",
            name: sampleItem?.name || "Sản phẩm giao nhanh",
            qty: 1,
            costPrice: sampleItem?.costPrice || 0,
            sellPrice: amount
          }
        ],
        paidAmount: 0,
        note: `Tạo nhanh bằng giọng nói: ${cmd}`
      });
      return `Đã tạo đơn ${order.id} cho ${order.customerName}, tổng tiền ${formatMoney(order.totalAmount)}.`;
    }
  }

  return `Đã ghi nhận lệnh "${cmd}". Bạn có thể hỏi: "Doanh thu hôm nay", "Tồn kho", "Công nợ" hoặc nói "Tạo đơn [Tên khách] [Số tiền]".`;
}

window.handleNativeNotification = handleNotificationEvent;
