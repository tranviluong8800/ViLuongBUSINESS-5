let currentTab = "overview";

function updateHeaderInfo() {
  const profile = getActiveProfile();
  const subEl = document.getElementById("headerSubtitle");
  if (subEl && profile) {
    subEl.textContent = `${profile.name} • ${profile.role} • ${profile.phone || "Chưa có SĐT"}`;
  }
}

function renderOverviewTab(container) {
  const m = computeOverviewMetrics(appState);
  container.innerHTML = `
    <div class="section-card liquid-glass">
      <div class="section-title">Tổng quan kinh doanh hôm nay</div>
      <div class="compact-row" style="margin-bottom:6px;">
        <div class="list-item-compact liquid-glass-strong" style="margin:0;">
          <div class="field-label">Doanh thu hôm nay</div>
          <div style="font-weight:800;font-size:14px;">${formatMoney(m.todayRevenue)}</div>
        </div>
        <div class="list-item-compact liquid-glass-strong" style="margin:0;">
          <div class="field-label">Lợi nhuận hôm nay</div>
          <div style="font-weight:800;font-size:14px;color:var(--primary-dark);">${formatMoney(m.todayProfit)}</div>
        </div>
      </div>
      <div class="compact-row">
        <div class="list-item-compact liquid-glass-strong" style="margin:0;">
          <div class="field-label">Doanh thu tháng</div>
          <div style="font-weight:700;">${formatMoney(m.monthRevenue)}</div>
        </div>
        <div class="list-item-compact liquid-glass-strong" style="margin:0;">
          <div class="field-label">Công nợ chưa thu</div>
          <div style="font-weight:700;color:#b91c1c;">${formatMoney(m.unpaidBalance)}</div>
        </div>
      </div>
    </div>

    <div class="section-card liquid-glass">
      <div class="section-title">Nhanh &amp; Tồn kho (${m.totalStockUnits} đầu máy/món)</div>
      <div class="compact-row" style="margin-bottom:6px;">
        <button id="btnQuickNewOrder" type="button" class="icon-btn btn-primary-glass">+ Tạo đơn mới</button>
        <button id="btnQuickQr" type="button" class="icon-btn btn-soft-glass">Tạo mã VietQR</button>
      </div>
      ${
        m.lowStockItems.length > 0
          ? m.lowStockItems
              .map(
                (it) =>
                  `<div class="list-item-compact liquid-glass-strong">Sắp hết: <b>${it.name}</b> — còn <b>${it.stock}</b> ${it.unit}</div>`
              )
              .join("")
          : `<div class="list-item-compact liquid-glass-strong">Kho hàng đang ổn định (${m.inventoryCount} mặt hàng).</div>`
      }
    </div>
  `;

  document.getElementById("btnQuickNewOrder")?.addEventListener("click", () => {
    currentTab = "orders";
    setActiveNavTab("orders");
    renderApp();
  });

  document.getElementById("btnQuickQr")?.addEventListener("click", () => {
    currentTab = "finance";
    setActiveNavTab("finance");
    renderApp();
  });
}

function renderOrdersTab(container) {
  const invOptions = (appState.inventory || [])
    .map((it) => `<option value="${it.id}">${it.name} (${formatMoney(it.sellPrice)} - còn ${it.stock})</option>`)
    .join("");

  const addrDatalist = (typeof ADDRESS_SUGGESTIONS !== "undefined" ? ADDRESS_SUGGESTIONS : [])
    .map((addr) => `<option value="${addr}"></option>`)
    .join("");

  const orderListHtml =
    (appState.orders || []).length > 0
      ? appState.orders
          .map((o) => {
            const remain = Math.max(0, parseMoneyInput(o.totalAmount) - parseMoneyInput(o.paidAmount));
            return `
              <div class="list-item-compact liquid-glass-strong">
                <div class="compact-row" style="justify-content:space-between;align-items:center;">
                  <b>${o.id} — ${o.customerName}</b>
                  <span style="font-weight:700;">${formatMoney(o.totalAmount)}</span>
                </div>
                <div class="app-subtitle">Đã thu: ${formatMoney(o.paidAmount)} • Còn lại: ${formatMoney(remain)}</div>
                ${o.customerAddress ? `<div class="app-subtitle">ĐC: ${o.customerAddress}</div>` : ""}
                <div class="compact-row" style="margin-top:6px;">
                  ${
                    remain > 0
                      ? `<button type="button" class="icon-btn btn-soft-glass btn-collect-debt" data-order-id="${o.id}" data-remain="${remain}">Thu nốt ${formatMoney(remain)}</button>`
                      : ""
                  }
                  <button type="button" class="icon-btn btn-soft-glass btn-print-order" data-order-id="${o.id}">In hóa đơn</button>
                </div>
              </div>
            `;
          })
          .join("")
      : `<div class="list-item-compact liquid-glass-strong">Chưa có đơn hàng nào. Tạo đơn ở form phía trên nhé.</div>`;

  container.innerHTML = `
    <div class="section-card liquid-glass">
      <div class="section-title">Tạo đơn hàng mới</div>
      <div class="compact-row field-group">
        <input id="ordCustomerName" type="text" class="input-glass" placeholder="Tên khách hàng" />
        <input id="ordCustomerPhone" type="text" class="input-glass" placeholder="Số điện thoại" />
      </div>
      <div class="field-group">
        <input id="ordCustomerAddress" list="addressSuggestionList" type="text" class="input-glass" placeholder="Địa chỉ (gõ để gợi ý địa chỉ mới & cũ)..." />
        <datalist id="addressSuggestionList">${addrDatalist}</datalist>
      </div>
      <div class="compact-row field-group">
        <select id="ordProductSelect" class="input-glass">${invOptions}</select>
        <input id="ordQty" type="number" min="1" value="1" class="input-glass" style="max-width:86px;" />
      </div>
      <div class="field-group">
        <input id="ordPaidAmount" type="text" inputmode="numeric" class="input-glass" placeholder="Số tiền khách thanh toán ngay" />
        <div id="ordPaidPreview" class="money-preview"></div>
      </div>
      <div class="field-group">
        <input id="ordNote" type="text" class="input-glass" placeholder="Ghi chú đơn hàng..." />
      </div>
      <button id="btnSubmitOrder" type="button" class="icon-btn btn-primary-glass" style="width:100%;">Lưu &amp; tạo đơn hàng</button>
    </div>

    <div class="section-card liquid-glass">
      <div class="section-title">Danh sách đơn hàng (${(appState.orders || []).length})</div>
      ${orderListHtml}
    </div>
  `;

  attachMoneyInputFormatter(
    document.getElementById("ordPaidAmount"),
    document.getElementById("ordPaidPreview")
  );

  document.getElementById("btnSubmitOrder")?.addEventListener("click", () => {
    const custName = document.getElementById("ordCustomerName")?.value?.trim() || "Khách lẻ";
    const custPhone = document.getElementById("ordCustomerPhone")?.value?.trim() || "";
    const custAddr = document.getElementById("ordCustomerAddress")?.value?.trim() || "";
    const prodId = document.getElementById("ordProductSelect")?.value || "";
    const qty = Math.max(1, parseInt(document.getElementById("ordQty")?.value, 10) || 1);
    const paidAmount = parseMoneyInput(document.getElementById("ordPaidAmount")?.value || 0);
    const note = document.getElementById("ordNote")?.value?.trim() || "";

    const prod = (appState.inventory || []).find((p) => p.id === prodId) || appState.inventory?.[0];
    if (!prod) {
      alert("Kho đang trống, hãy thêm sản phẩm ở tab Kho máy trước.");
      return;
    }

    const created = submitNewOrder({
      customerName: custName,
      customerPhone: custPhone,
      customerAddress: custAddr,
      items: [
        {
          productId: prod.id,
          name: prod.name,
          qty,
          costPrice: prod.costPrice,
          sellPrice: prod.sellPrice
        }
      ],
      paidAmount,
      note
    });

    if (appState.settings?.autoPrintReceipt && created) {
      printOrderReceipt(created);
    }

    renderApp();
    alert(`Đã tạo đơn ${created.id} thành công.`);
  });

  container.querySelectorAll(".btn-collect-debt").forEach((btn) => {
    btn.addEventListener("click", () => {
      const orderId = btn.getAttribute("data-order-id");
      const remain = parseMoneyInput(btn.getAttribute("data-remain"));
      recordOrderPayment(orderId, remain, "transfer_qr", `Thu đủ công nợ đơn ${orderId}`);
      renderApp();
    });
  });

  container.querySelectorAll(".btn-print-order").forEach((btn) => {
    btn.addEventListener("click", () => {
      const orderId = btn.getAttribute("data-order-id");
      const found = (appState.orders || []).find((o) => o.id === orderId);
      const res = printOrderReceipt(found);
      if (!res.ok) alert(res.message);
    });
  });
}

function renderInventoryTab(container) {
  const rowsHtml = (appState.inventory || [])
    .map(
      (it) => `
      <div class="list-item-compact liquid-glass-strong">
        <div class="compact-row" style="justify-content:space-between;align-items:center;">
          <b>${it.name}</b>
          <span>Tồn: <b>${it.stock}</b> ${it.unit}</span>
        </div>
        <div class="app-subtitle">Giá vốn: ${formatMoney(it.costPrice)} • Giá bán: ${formatMoney(it.sellPrice)}</div>
      </div>
    `
    )
    .join("");

  container.innerHTML = `
    <div class="section-card liquid-glass">
      <div class="section-title">Thêm hàng hóa / máy móc vào kho</div>
      <div class="field-group">
        <input id="invName" type="text" class="input-glass" placeholder="Tên máy hoặc phụ kiện" />
      </div>
      <div class="compact-row field-group">
        <input id="invCost" type="text" inputmode="numeric" class="input-glass" placeholder="Giá vốn" />
        <input id="invSell" type="text" inputmode="numeric" class="input-glass" placeholder="Giá bán" />
        <input id="invStock" type="number" min="1" value="1" class="input-glass" style="max-width:78px;" placeholder="SL" />
      </div>
      <button id="btnAddInventory" type="button" class="icon-btn btn-primary-glass" style="width:100%;">Thêm vào kho</button>
    </div>

    <div class="section-card liquid-glass">
      <div class="section-title">Danh sách tồn kho (${(appState.inventory || []).length})</div>
      ${rowsHtml}
    </div>
  `;

  attachMoneyInputFormatter(document.getElementById("invCost"));
  attachMoneyInputFormatter(document.getElementById("invSell"));

  document.getElementById("btnAddInventory")?.addEventListener("click", () => {
    const name = document.getElementById("invName")?.value?.trim() || "";
    const costPrice = parseMoneyInput(document.getElementById("invCost")?.value || 0);
    const sellPrice = parseMoneyInput(document.getElementById("invSell")?.value || 0);
    const stock = Math.max(1, parseInt(document.getElementById("invStock")?.value, 10) || 1);

    if (!name) {
      alert("Vui lòng nhập tên sản phẩm.");
      return;
    }

    updateState((draft) => {
      draft.inventory.unshift({
        id: `M-${Date.now().toString().slice(-5)}`,
        sku: `SP-${draft.inventory.length + 1}`,
        name,
        category: "Thiết bị",
        costPrice,
        sellPrice,
        stock,
        unit: "Cái"
      });
    });

    renderApp();
  });
}

function renderCustomersTab(container) {
  const addrDatalist = (typeof ADDRESS_SUGGESTIONS !== "undefined" ? ADDRESS_SUGGESTIONS : [])
    .map((addr) => `<option value="${addr}"></option>`)
    .join("");

  const listHtml = (appState.customers || [])
    .map((c) => {
      const history = getCustomerOrderHistory(c.id, c.phone);
      return `
        <div class="list-item-compact liquid-glass-strong">
          <b>${c.name}</b> — ${c.phone || "Chưa có SĐT"}
          <div class="app-subtitle">Địa chỉ: ${c.address || "Chưa cập nhật"}</div>
          <div class="app-subtitle">Lịch sử mua hàng: <b>${history.length}</b> đơn</div>
        </div>
      `;
    })
    .join("");

  container.innerHTML = `
    <div class="section-card liquid-glass">
      <div class="section-title">Thêm khách hàng mới</div>
      <div class="compact-row field-group">
        <input id="cusName" type="text" class="input-glass" placeholder="Tên khách hàng" />
        <input id="cusPhone" type="text" class="input-glass" placeholder="Số điện thoại" />
      </div>
      <div class="field-group">
        <input id="cusAddress" list="cusAddrList" type="text" class="input-glass" placeholder="Địa chỉ mới / cũ..." />
        <datalist id="cusAddrList">${addrDatalist}</datalist>
      </div>
      <button id="btnAddCustomer" type="button" class="icon-btn btn-primary-glass" style="width:100%;">Lưu khách hàng</button>
    </div>

    <div class="section-card liquid-glass">
      <div class="section-title">Danh bạ khách hàng (${(appState.customers || []).length})</div>
      ${listHtml}
    </div>
  `;

  document.getElementById("btnAddCustomer")?.addEventListener("click", () => {
    const name = document.getElementById("cusName")?.value?.trim() || "";
    const phone = document.getElementById("cusPhone")?.value?.trim() || "";
    const address = document.getElementById("cusAddress")?.value?.trim() || "";
    if (!name) {
      alert("Vui lòng nhập tên khách hàng.");
      return;
    }

    updateState((draft) => {
      draft.customers.unshift({
        id: `KH-${Date.now().toString().slice(-5)}`,
        name,
        phone,
        address,
        note: ""
      });
    });

    renderApp();
  });
}

function renderFinanceTab(container) {
  const qrCfg = appState.settings?.vietqr || {};
  const bankOptions = (typeof VN_BANKS !== "undefined" ? VN_BANKS : [])
    .map((b) => `<option value="${b.bin}" ${b.bin === qrCfg.bankBin ? "selected" : ""}>${b.shortName}</option>`)
    .join("");

  container.innerHTML = `
    <div class="section-card liquid-glass">
      <div class="section-title">Tạo mã thanh toán VietQR nhanh</div>
      <div class="compact-row field-group">
        <select id="qrBankBin" class="input-glass">${bankOptions}</select>
        <input id="qrAccountNo" type="text" class="input-glass" value="${qrCfg.accountNo || ""}" placeholder="Số tài khoản nhận" />
      </div>
      <div class="compact-row field-group">
        <input id="qrAmount" type="text" inputmode="numeric" class="input-glass" placeholder="Số tiền cần thu" />
        <input id="qrNote" type="text" class="input-glass" value="${qrCfg.defaultNote || ""}" placeholder="Nội dung chuyển khoản" />
      </div>
      <div id="qrAmountPreview" class="money-preview field-group"></div>
      <div id="qrImageBox" class="list-item-compact liquid-glass-strong" style="text-align:center;">
        <div class="app-subtitle">Nhập số tài khoản &amp; số tiền để hiển thị mã QR.</div>
      </div>
    </div>

    <div class="section-card liquid-glass">
      <div class="section-title">Sổ giao dịch thu chi (${(appState.transactions || []).length})</div>
      ${
        (appState.transactions || []).length > 0
          ? appState.transactions
              .slice(0, 20)
              .map(
                (tx) => `
                <div class="list-item-compact liquid-glass-strong">
                  <div class="compact-row" style="justify-content:space-between;">
                    <b>${tx.note || tx.id}</b>
                    <span style="font-weight:700;">+${formatMoney(tx.amount)}</span>
                  </div>
                  <div class="app-subtitle">${new Date(tx.createdAt).toLocaleString("vi-VN")}</div>
                </div>
              `
              )
              .join("")
          : `<div class="list-item-compact liquid-glass-strong">Chưa có giao dịch nào được ghi nhận.</div>`
      }
    </div>
  `;

  const updateQrPreview = () => {
    const bankBin = document.getElementById("qrBankBin")?.value || "";
    const accountNo = document.getElementById("qrAccountNo")?.value || "";
    const amount = parseMoneyInput(document.getElementById("qrAmount")?.value || 0);
    const note = document.getElementById("qrNote")?.value || "";
    const url = buildVietQrImageUrl({
      bankBin,
      accountNo,
      accountName: qrCfg.accountName || "",
      amount,
      note
    });
    const box = document.getElementById("qrImageBox");
    if (!box) return;
    if (url) {
      box.innerHTML = `<img src="${url}" alt="Mã VietQR" style="max-width:220px;width:100%;border-radius:12px;margin:0 auto;display:block;" />`;
    } else {
      box.innerHTML = `<div class="app-subtitle">Vui lòng nhập số tài khoản hợp lệ để tạo mã QR.</div>`;
    }
  };

  attachMoneyInputFormatter(
    document.getElementById("qrAmount"),
    document.getElementById("qrAmountPreview"),
    updateQrPreview
  );

  document.getElementById("qrBankBin")?.addEventListener("change", updateQrPreview);
  document.getElementById("qrAccountNo")?.addEventListener("input", updateQrPreview);
  document.getElementById("qrNote")?.addEventListener("input", updateQrPreview);
  updateQrPreview();
}

function setActiveNavTab(tabName) {
  document.querySelectorAll(".nav-tab").forEach((btn) => {
    btn.classList.toggle("active", btn.getAttribute("data-tab") === tabName);
  });
}

function renderApp() {
  updateHeaderInfo();
  const main = document.getElementById("mainContent");
  if (!main) return;

  if (currentTab === "orders") renderOrdersTab(main);
  else if (currentTab === "inventory") renderInventoryTab(main);
  else if (currentTab === "customers") renderCustomersTab(main);
  else if (currentTab === "finance") renderFinanceTab(main);
  else renderOverviewTab(main);
}

function setupGlobalModalsAndEvents() {
  document.querySelectorAll(".nav-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      currentTab = btn.getAttribute("data-tab") || "overview";
      setActiveNavTab(currentTab);
      renderApp();
    });
  });

  document.getElementById("btnOpenSettings")?.addEventListener("click", renderSettingsModal);

  const searchModal = document.getElementById("searchModal");
  const searchInput = document.getElementById("globalSearchInput");
  const searchResults = document.getElementById("globalSearchResults");

  document.getElementById("btnGlobalSearch")?.addEventListener("click", () => {
    searchModal?.classList.add("open");
    searchInput?.focus();
  });

  document.getElementById("btnCloseSearch")?.addEventListener("click", () => {
    searchModal?.classList.remove("open");
  });

  searchInput?.addEventListener("input", () => {
    const q = (searchInput.value || "").trim().toLowerCase();
    if (!searchResults) return;
    if (!q) {
      searchResults.innerHTML = `<div class="app-subtitle">Nhập từ khóa để tìm nhanh đơn hàng, khách hàng hoặc sản phẩm.</div>`;
      return;
    }

    const matchedOrders = (appState.orders || []).filter((o) =>
      `${o.id} ${o.customerName} ${o.customerPhone} ${o.customerAddress}`.toLowerCase().includes(q)
    );
    const matchedInv = (appState.inventory || []).filter((i) =>
      `${i.name} ${i.sku}`.toLowerCase().includes(q)
    );

    searchResults.innerHTML = [
      ...matchedOrders.map((o) => `<div class="list-item-compact liquid-glass">Đơn <b>${o.id}</b> — ${o.customerName} (${formatMoney(o.totalAmount)})</div>`),
      ...matchedInv.map((i) => `<div class="list-item-compact liquid-glass">Kho: <b>${i.name}</b> — còn ${i.stock} ${i.unit}</div>`)
    ].join("") || `<div class="app-subtitle">Không tìm thấy kết quả phù hợp.</div>`;
  });

  const assistantModal = document.getElementById("assistantModal");
  const assistantInput = document.getElementById("assistantInput");
  const assistantReplyBox = document.getElementById("assistantReplyBox");

  document.getElementById("btnOpenAssistant")?.addEventListener("click", () => {
    assistantModal?.classList.add("open");
    assistantInput?.focus();
  });

  document.getElementById("btnCloseAssistant")?.addEventListener("click", () => {
    assistantModal?.classList.remove("open");
  });

  document.getElementById("btnAskAssistant")?.addEventListener("click", () => {
    const reply = processAssistantCommand(assistantInput?.value || "");
    if (assistantReplyBox) {
      assistantReplyBox.textContent = reply;
    }
    speakAssistantText(reply, "vi-VN");
    renderApp();
  });

  document.getElementById("btnToggleListen")?.addEventListener("click", () => {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    const statusEl = document.getElementById("assistantStatus");
    if (!SpeechRec) {
      if (statusEl) statusEl.textContent = "Thiết bị chưa hỗ trợ nhận diện giọng nói trực tiếp, hãy nhập lệnh bên dưới.";
      return;
    }
    const rec = new SpeechRec();
    rec.lang = "vi-VN";
    rec.interimResults = false;
    if (statusEl) statusEl.textContent = "Đang nghe bạn nói...";
    rec.onresult = (ev) => {
      const spoken = ev.results?.[0]?.[0]?.transcript || "";
      if (assistantInput) assistantInput.value = spoken;
      const reply = processAssistantCommand(spoken);
      if (assistantReplyBox) assistantReplyBox.textContent = reply;
      if (statusEl) statusEl.textContent = `Đã nghe: "${spoken}"`;
      speakAssistantText(reply, "vi-VN");
      renderApp();
    };
    rec.onerror = () => {
      if (statusEl) statusEl.textContent = "Không nghe rõ, thử lại hoặc nhập lệnh.";
    };
    rec.start();
  });
}

document.addEventListener("DOMContentLoaded", () => {
  loadState();
  applyThemeAndWallpaper();
  setupGlobalModalsAndEvents();
  renderApp();
});
