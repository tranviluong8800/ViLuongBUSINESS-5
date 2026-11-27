function computeOrderProfit(order) {
  const revenue = parseMoneyInput(order.totalAmount);
  const cost = Array.isArray(order.items)
    ? order.items.reduce((sum, item) => {
        const unitCost = parseMoneyInput(item.costPrice);
        const qty = Math.max(0, parseInt(item.qty, 10) || 0);
        return sum + unitCost * qty;
      }, 0)
    : parseMoneyInput(order.costAmount);
  return revenue - cost;
}

function getDateKey(tsOrDateStr) {
  const d = tsOrDateStr ? new Date(tsOrDateStr) : new Date();
  if (Number.isNaN(d.getTime())) return "";
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function getMonthKey(tsOrDateStr) {
  const key = getDateKey(tsOrDateStr);
  return key ? key.slice(0, 7) : "";
}

function computeOverviewMetrics(state = appState) {
  const todayKey = getDateKey(Date.now());
  const monthKey = getMonthKey(Date.now());

  let todayRevenue = 0;
  let todayProfit = 0;
  let monthRevenue = 0;
  let monthProfit = 0;
  let totalRevenue = 0;
  let totalProfit = 0;
  let pendingOrdersCount = 0;
  let unpaidBalance = 0;

  (state.orders || []).forEach((order) => {
    const rev = parseMoneyInput(order.totalAmount);
    const paid = parseMoneyInput(order.paidAmount);
    const profit = computeOrderProfit(order);
    const oDateKey = getDateKey(order.createdAt);
    const oMonthKey = getMonthKey(order.createdAt);

    totalRevenue += rev;
    totalProfit += profit;

    if (oDateKey === todayKey) {
      todayRevenue += rev;
      todayProfit += profit;
    }
    if (oMonthKey === monthKey) {
      monthRevenue += rev;
      monthProfit += profit;
    }
    if (order.status !== "completed" && order.status !== "cancelled") {
      pendingOrdersCount += 1;
    }
    if (order.status !== "cancelled" && rev > paid) {
      unpaidBalance += rev - paid;
    }
  });

  const lowStockItems = (state.inventory || []).filter((item) => (parseInt(item.stock, 10) || 0) <= 2);
  const totalStockUnits = (state.inventory || []).reduce((sum, item) => sum + (parseInt(item.stock, 10) || 0), 0);

  return {
    todayRevenue,
    todayProfit,
    monthRevenue,
    monthProfit,
    totalRevenue,
    totalProfit,
    ordersCount: (state.orders || []).length,
    pendingOrdersCount,
    unpaidBalance,
    customersCount: (state.customers || []).length,
    inventoryCount: (state.inventory || []).length,
    totalStockUnits,
    lowStockItems
  };
}
