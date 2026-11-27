function createOrderRecord({ customerId, customerName, customerPhone, customerAddress, items, paidAmount, note, status = "confirmed" }) {
  const normalizedItems = (items || [])
    .map((it) => ({
      productId: it.productId || "",
      name: String(it.name || "").trim(),
      qty: Math.max(1, parseInt(it.qty, 10) || 1),
      costPrice: parseMoneyInput(it.costPrice),
      sellPrice: parseMoneyInput(it.sellPrice)
    }))
    .filter((it) => it.name);

  const totalAmount = normalizedItems.reduce((sum, it) => sum + it.sellPrice * it.qty, 0);
  const costAmount = normalizedItems.reduce((sum, it) => sum + it.costPrice * it.qty, 0);
  const paid = Math.max(0, parseMoneyInput(paidAmount));
  const nowIso = new Date().toISOString();
  const orderId = `DH-${Date.now().toString().slice(-6)}`;

  return {
    id: orderId,
    createdAt: nowIso,
    customerId: customerId || "",
    customerName: String(customerName || "Khách lẻ").trim(),
    customerPhone: String(customerPhone || "").trim(),
    customerAddress: String(customerAddress || "").trim(),
    items: normalizedItems,
    costAmount,
    totalAmount,
    paidAmount: paid,
    status,
    note: String(note || "").trim()
  };
}

function submitNewOrder(orderInput) {
  let createdOrder = null;

  updateState((draft) => {
    const order = createOrderRecord(orderInput);
    createdOrder = order;
    draft.orders.unshift(order);

    // Trừ tồn kho tương ứng theo productId hoặc tên sản phẩm
    order.items.forEach((line) => {
      const invItem = draft.inventory.find(
        (prod) => (line.productId && prod.id === line.productId) || prod.name.toLowerCase() === line.name.toLowerCase()
      );
      if (invItem) {
        invItem.stock = Math.max(0, (parseInt(invItem.stock, 10) || 0) - line.qty);
      }
    });

    // Ghi nhận giao dịch thu tiền ban đầu nếu có thanh toán
    if (order.paidAmount > 0) {
      draft.transactions.unshift({
        id: `GD-${Date.now().toString().slice(-6)}`,
        orderId: order.id,
        createdAt: order.createdAt,
        type: "in",
        amount: order.paidAmount,
        method: "transfer_qr",
        customerName: order.customerName,
        note: `Thu tiền đơn ${order.id} - ${order.customerName}`
      });
    }
  });

  return createdOrder;
}

function recordOrderPayment(orderId, addedAmount, method = "transfer_qr", note = "") {
  const amt = Math.max(0, parseMoneyInput(addedAmount));
  if (!orderId || amt <= 0) return false;

  updateState((draft) => {
    const order = draft.orders.find((o) => o.id === orderId);
    if (!order) return;

    order.paidAmount = parseMoneyInput(order.paidAmount) + amt;
    if (order.paidAmount >= parseMoneyInput(order.totalAmount) && order.status === "confirmed") {
      order.status = "completed";
    }

    draft.transactions.unshift({
      id: `GD-${Date.now().toString().slice(-6)}`,
      orderId: order.id,
      createdAt: new Date().toISOString(),
      type: "in",
      amount: amt,
      method,
      customerName: order.customerName,
      note: note || `Bổ sung thanh toán đơn ${order.id}`
    });
  });

  return true;
}

function getCustomerOrderHistory(customerId, customerPhone = "") {
  const cleanPhone = String(customerPhone || "").replace(/\D/g, "");
  return (appState.orders || []).filter((o) => {
    const matchId = customerId && o.customerId === customerId;
    const matchPhone = cleanPhone && String(o.customerPhone || "").replace(/\D/g, "") === cleanPhone;
    return Boolean(matchId || matchPhone);
  });
}
