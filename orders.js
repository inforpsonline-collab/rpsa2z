(() => {
  const KEYS = {
    orders: 'rps_customer_orders_v1',
    expenses: 'rps_shop_expenses_v1',
    stock: 'rps_stock_items_v1',
    sellers: 'rps_seller_purchases_v1',
    rent: 'rps_shop_rent_v1',
    operators: 'rps_operator_ids_v1',
    delivery: 'rps_delivery_ids_v1',
    session: 'rps_active_session_v1',
    allow: 'rps_home_allowed_v1',
    regSellers: 'rps_registered_sellers_v1',
    catalog: 'rps_photo_catalog_v1',
    itemPhotos: 'rps_item_photos_v1',
    siteSettings: 'rps_site_settings_v1',
    adminCreds: 'rps_admin_creds_v1',
    ads: 'rps_website_ads_v1'
  };

  let SERVICES = window.loadSyncedServices();
  const CFG = window.RPS_CONFIG;
  const THEMES = window.RPS_THEME_PRESETS;
  const $ = (id) => document.getElementById(id);

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function inr(num) {
    return '₹' + Math.round(Number(num) || 0).toLocaleString('en-IN');
  }

  function todayISO() {
    const d = new Date();
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  }

  function monthISO() {
    return todayISO().slice(0, 7);
  }

  function slug(str) {
    return String(str || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'id-' + Date.now();
  }

  function load(key, fallback) {
    try {
      const r = localStorage.getItem(key);
      return r ? JSON.parse(r) : fallback;
    } catch {
      return fallback;
    }
  }

  function save(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (err) {
      if (key === KEYS.itemPhotos && val && typeof val === 'object') window.__RPS_MEM_ITEM_PHOTOS = val;
      toast('⚠️ Browser storage full! Purani badi photo hata kar upload karein.');
      console.warn('Storage quota full for', key, err);
    }
  }

  // Default seed records so Operator & Delivery Boy IDs are immediately ready
  let orders = load(KEYS.orders, []);
  let expenses = load(KEYS.expenses, []);
  let stock = load(KEYS.stock, [
    { id: 'STK-1', name: '12×18 NT HD Sheet Frame', qty: 10, min: 4, unit: 'Pcs', rate: 260 },
    { id: 'STK-2', name: 'A4 (8×12) Frame', qty: 15, min: 5, unit: 'Pcs', rate: 110 },
    { id: 'STK-3', name: 'Glossy Photo Paper A4', qty: 3, min: 5, unit: 'Pack', rate: 320 }
  ]);
  let sellers = load(KEYS.sellers, []);
  let rentRecords = load(KEYS.rent, []);
  let operatorIds = load(KEYS.operators, [
    { id: 'OP-101', name: 'Admin', pin: '1234', branch: 'Kamta, Gomti Nagar' }
  ]);
  let deliveryBoys = load(KEYS.delivery, [
    { id: 'DB-201', name: 'Delivery Boy 1', phone: '8765951002', pin: '1234' }
  ]);
  let session = load(KEYS.session, null);
  if (!session || !session.role || !['admin', 'operator', 'delivery'].includes(session.role)) {
    window.location.replace(`login.html?next=${encodeURIComponent('orders.html' + window.location.search)}`);
    return;
  }
  let regSellers = load(KEYS.regSellers, []);
  let photoCatalog = load(KEYS.catalog, []);
  let itemPhotos = window.mergeItemPhotos ? window.mergeItemPhotos(load(KEYS.itemPhotos, {})) : load(KEYS.itemPhotos, {});
  let siteSettings = load(KEYS.siteSettings, { headline: '', subtext: '', offerText: '' });
  let websiteAds = load(KEYS.ads, []);
  let editingOrderId = null;
  let editingCatProdId = null;
  let editingOpId = null;
  let editingDbId = null;
  let editingCatId = null;
  let editingSubItem = null; // { catId, itemId }
  let pendingCatPhotos = [];
  let pendingOrderPhoto = '';
  let activeBillOrder = null;
  let activeOperatorFilter = 'All';
  let activeDbStatusPill = 'All';

  // Kill duplicate header/Site buttons when running inside index.html workspace iframe!
  if (window.top !== window.self) {
    $('ordersBackSiteBtn')?.classList.add('hidden');
    $('sidebarBrandLink')?.setAttribute('href', '#');
    $('sidebarBrandLink')?.addEventListener('click', (ev) => ev.preventDefault());
    $('logoutAdminBtn')?.classList.add('hidden');
  }

  function getImgs(val) {
    if (Array.isArray(val)) return val.filter(Boolean).slice(0, 4);
    if (typeof val === 'string' && val) return [val];
    return [];
  }
  function getProdImgs(p) {
    if (Array.isArray(p.images) && p.images.length) return p.images.filter(Boolean).slice(0, 4);
    if (p.image) return [p.image];
    return getImgs(itemPhotos[p.id]);
  }
  function renderCatFormPreviews() {
    const box = $('catProdPhotosPreview');
    if (!box) return;
    box.innerHTML = pendingCatPhotos.map((src, i) => `
      <div class="relative w-12 h-12 rounded-lg overflow-hidden border border-indigo-300 bg-white">
        <img src="${esc(src)}" class="w-full h-full object-cover" alt="Photo ${i + 1}" />
        <button type="button" data-rm-form-photo="${i}" class="absolute top-0 right-0 w-4 h-4 bg-rose-600 text-white text-[9px] font-bold flex items-center justify-center rounded-bl">&times;</button>
      </div>`).join('') + (pendingCatPhotos.length < 4 ? `<span class="text-[10px] text-slate-500 self-center">${pendingCatPhotos.length}/4 photos</span>` : `<span class="text-[10px] text-emerald-700 font-bold self-center">4/4 Max</span>`);
  }
  function resetCatProdForm() {
    editingCatProdId = null;
    pendingCatPhotos = [];
    $('catalogForm')?.reset();
    if ($('catProdSubmitBtn')) $('catProdSubmitBtn').textContent = '+ Add Catalog Product';
    $('catProdCancelEdit')?.classList.add('hidden');
    renderCatFormPreviews();
  }

  // Persist initial stock/operator defaults once
  if (!localStorage.getItem(KEYS.stock)) save(KEYS.stock, stock);
  if (!localStorage.getItem(KEYS.operators)) save(KEYS.operators, operatorIds);
  if (!localStorage.getItem(KEYS.delivery)) save(KEYS.delivery, deliveryBoys);

  // ---- Loader (ONLY for Refresh / Save / Import!) ----
  let loaderTimer = null;
  function showLoader(label = 'Refreshing Data...', ms = 480, cb = null) {
    const ov = $('rpsLoader');
    $('rpsLoaderText').textContent = label;
    ov.classList.remove('hidden');
    clearTimeout(loaderTimer);
    loaderTimer = setTimeout(() => {
      if (cb) cb();
      ov.classList.add('hidden');
    }, ms);
  }

  function toast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(window.__rpsT);
    window.__rpsT = setTimeout(() => el.classList.add('hidden'), 2400);
  }

  // ---- Tabs (Instant — zero spinner!) ----
  const TAB_TITLES = {
    dashboard: '📊 Dashboard',
    'add-order': '📝 Add New Order',
    customers: '👥 Customers Details',
    stock: '📦 Stock Available',
    sellers: '🏪 Seller / Purchase Ledger',
    rent: '🏠 Shop Rent Manager',
    operators: '🧑‍💼 Operator & Delivery Summary',
    monthly: '📅 Monthly Summary & Expenses',
    admin: '⚙️ Admin Panel'
  };

  function switchTab(tabId) {
    if (session.role === 'delivery' && !['customers', 'dashboard'].includes(tabId)) {
      toast('Delivery Boy view: Customers Details & Dashboard only');
      tabId = 'customers';
    }
    document.querySelectorAll('.dash-view').forEach((v) => v.classList.add('hidden'));
    $(`view-${tabId}`)?.classList.remove('hidden');
    document.querySelectorAll('.dash-nav-btn[data-tab]').forEach((b) => {
      b.classList.toggle('active', b.dataset.tab === tabId);
    });
    $('activeViewTitle').textContent = TAB_TITLES[tabId] || 'Dashboard';
    closeSidebar();
    renderAll();
  }

  function openSidebar() {
    $('dashSidebar').classList.remove('-translate-x-full');
    $('sidebarBackdrop').classList.remove('hidden');
  }
  function closeSidebar() {
    $('dashSidebar').classList.add('-translate-x-full');
    $('sidebarBackdrop').classList.add('hidden');
  }

  function updateSessionUI() {
    const badge = $('activeSessionBadge');
    const roleLabel = $('sidebarRoleLabel');
    if (session.role === 'admin') {
      badge.textContent = '👑 Admin';
      roleLabel.textContent = 'Admin';
    } else if (session.role === 'operator') {
      badge.textContent = `🧑‍💼 ${session.id} (${session.name})`;
      roleLabel.textContent = session.id;
    } else {
      badge.textContent = `🛵 ${session.id} (${session.name})`;
      roleLabel.textContent = session.id;
    }
  }

  // ---- Helpers ----
  function nextOrderId() {
    let maxNum = 1000;
    orders.forEach((o) => {
      const m = String(o.id || '').match(/(\d+)$/);
      if (m) maxNum = Math.max(maxNum, Number(m[1]));
    });
    return `RPS-${maxNum + 1}`;
  }

  function statusClass(st) {
    const map = {
      New: 'bg-sky-50 text-sky-700 border-sky-200',
      Pending: 'bg-amber-50 text-amber-800 border-amber-200',
      Confirmed: 'bg-blue-50 text-blue-700 border-blue-200',
      Processing: 'bg-purple-50 text-purple-700 border-purple-200',
      Designing: 'bg-purple-50 text-purple-700 border-purple-200',
      Printing: 'bg-amber-50 text-amber-800 border-amber-200',
      Ready: 'bg-cyan-50 text-cyan-800 border-cyan-200',
      Shipped: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      Assigned: 'bg-sky-50 text-sky-700 border-sky-200',
      Accepted: 'bg-cyan-50 text-cyan-800 border-cyan-200',
      'Picked Up': 'bg-violet-50 text-violet-700 border-violet-200',
      'Out for Delivery': 'bg-indigo-50 text-indigo-700 border-indigo-200',
      Delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      Cancelled: 'bg-rose-50 text-rose-700 border-rose-200',
      Returned: 'bg-orange-50 text-orange-700 border-orange-200',
      Failed: 'bg-rose-100 text-rose-800 border-rose-300'
    };
    return map[st] || 'bg-slate-100 text-slate-700 border-slate-200';
  }

  function loadAllowedSetLocal() {
    try {
      const r = localStorage.getItem(KEYS.allow);
      if (r) {
        const p = JSON.parse(r);
        if (Array.isArray(p)) return new Set(p);
      }
    } catch {}
    const d = [];
    SERVICES.forEach((s) => s.items.forEach((i) => { if (i.showOnHome) d.push(i.id); }));
    return new Set(d);
  }

  function populateDropdowns() {
    $('ordCategory').innerHTML = SERVICES.map(
      (s) => `<option value="${esc(s.id)}">${esc(s.emoji)} ${esc(s.titleEn)} / ${esc(s.titleHi)}</option>`
    ).join('');
    populateSubItems();

    $('ordOperator').innerHTML = operatorIds
      .map((op) => `<option value="${esc(op.id)}">${esc(op.id)} — ${esc(op.name)}</option>`)
      .join('');
    if (session.role === 'operator' && operatorIds.some((o) => o.id === session.id)) {
      $('ordOperator').value = session.id;
    }

    const dbOptions = `<option value="">-- Unassigned --</option>` + deliveryBoys
      .map((d) => `<option value="${esc(d.id)}">${esc(d.id)} — ${esc(d.name)}</option>`)
      .join('');
    $('ordDeliveryBoy').innerHTML = dbOptions;
    $('filterDeliveryBoy').innerHTML = `<option value="All">All Delivery Boys</option>` +
      `<option value="__none">Unassigned</option>` +
      deliveryBoys.map((d) => `<option value="${esc(d.id)}">${esc(d.name)} (${esc(d.id)})</option>`).join('');

    $('stockItemsDatalist').innerHTML = stock.map((st) => `<option value="${esc(st.name)}"></option>`).join('');
  }

  function populateSubItems(selId = null) {
    const svc = SERVICES.find((s) => s.id === $('ordCategory').value) || SERVICES[0];
    if (!svc) return;
    $('ordSubItem').innerHTML = svc.items
      .map((it) => `<option value="${esc(it.id)}">${esc(it.nameEn)} / ${esc(it.nameHi)}</option>`)
      .join('');
    if (selId && svc.items.some((i) => i.id === selId)) $('ordSubItem').value = selId;
  }

  function updateBalancePreview() {
    const total = Math.max(0, Number($('ordTotal').value) || 0);
    const paid = Math.max(0, Number($('ordPaid').value) || 0);
    const kharch = Math.max(0, Number($('ordKharch')?.value) || 0);
    const due = total - paid;
    const bachat = total - kharch;
    const el = $('ordBalancePreview');
    if (el) {
      if (due <= 0 && total > 0) {
        el.textContent = due < 0 ? `Adv: ${inr(Math.abs(due))}` : '₹0 (Paid)';
        el.className = 'w-full px-2 py-1 rounded-lg border border-emerald-200 bg-emerald-50 text-[11px] font-extrabold text-emerald-700 leading-tight';
      } else {
        el.textContent = `Due: ${inr(Math.max(0, due))}`;
        el.className = 'w-full px-2 py-1 rounded-lg border border-rose-200 bg-rose-50 text-[11px] font-extrabold text-rose-600 leading-tight';
      }
    }
    const pEl = $('ordProfitPreview');
    if (pEl) {
      if (bachat < 0) {
        pEl.textContent = `नुकसान: -${inr(Math.abs(bachat))}`;
        pEl.className = 'w-full px-2 py-1 rounded-lg border border-rose-300 bg-rose-100 text-[11px] font-extrabold text-rose-700 leading-tight';
      } else {
        pEl.textContent = `बचत: ${inr(bachat)}`;
        pEl.className = 'w-full px-2 py-1 rounded-lg border border-teal-200 bg-teal-50 text-[11px] font-extrabold text-teal-700 leading-tight';
      }
    }
  }

  function updateSellerDuePreview() {
    const total = (Number($('selPrice').value) || 0) + (Number($('selKharcha').value) || 0);
    const paid = Number($('selPaid').value) || 0;
    $('selDuePreview').textContent = inr(Math.max(0, total - paid));
  }

  function syncOrderPhotoPreview(url) {
    pendingOrderPhoto = url || '';
    const img = $('ordPhotoPreview');
    const clr = $('ordPhotoClearBtn');
    if (img) {
      if (pendingOrderPhoto) { img.src = pendingOrderPhoto; img.classList.remove('hidden'); }
      else { img.src = ''; img.classList.add('hidden'); }
    }
    if (clr) clr.classList.toggle('hidden', !pendingOrderPhoto);
  }

  function resetOrderForm() {
    editingOrderId = null;
    $('manualOrderForm').reset();
    $('ordDate').value = todayISO();
    $('ordQty').value = 1;
    if ($('ordRate')) $('ordRate').value = '';
    $('ordTotal').value = 0;
    $('ordPaid').value = 0;
    if ($('ordKharch')) $('ordKharch').value = 0;
    syncOrderPhotoPreview('');
    populateDropdowns();
    $('orderFormTitle').textContent = '+ Add New Customer Order';
    $('formOrderIdBadge').textContent = `Next: ${nextOrderId()}`;
    $('saveOrderBtn').textContent = '💾 Save Order';
    $('cancelEditBtn').classList.add('hidden');
    updateBalancePreview();
  }

  function findOperatorLabel(idOrName) {
    const f = operatorIds.find((o) => o.id === idOrName || o.name === idOrName);
    return f ? `${f.name} (${f.id})` : (idOrName || 'Admin');
  }

  function findDeliveryBoy(dbId) {
    return deliveryBoys.find((d) => d.id === dbId) || null;
  }

  // ---- Dashboard KPIs (Expenses = Manual Exp + Rent + Seller Purchases) ----
  function renderDashboard() {
    const uniqueCust = new Set();
    let totalBilling = 0;
    let totalPaid = 0;
    let orderKharch = 0;
    orders.forEach((o) => {
      const k = (String(o.phone || '').replace(/\D/g, '').slice(-10) || o.customer || '').toLowerCase();
      if (k) uniqueCust.add(k);
      if (o.status !== 'Cancelled') {
        totalBilling += Number(o.total) || 0;
        totalPaid += Number(o.paid) || 0;
        orderKharch += Number(o.kharch) || 0;
      }
    });
    const totalDue = Math.max(0, totalBilling - totalPaid);
    const manualExp = expenses.reduce((s, e) => s + (Number(e.amount) || 0), 0);
    const rentExp = rentRecords.reduce((s, r) => s + (Number(r.rent) || 0) + (Number(r.light) || 0), 0);
    const sellerExp = sellers.reduce((s, p) => s + (Number(p.price) || 0) + (Number(p.kharcha) || 0), 0);
    const totalExpense = orderKharch + manualExp + rentExp + sellerExp;
    const totalSavings = totalBilling - totalExpense;

    $('kpiCustomers').textContent = uniqueCust.size;
    $('kpiReceived').textContent = inr(totalPaid);
    $('kpiDue').textContent = inr(totalDue);
    $('kpiTotalBilling').textContent = inr(totalBilling);
    $('kpiExpenses').textContent = inr(totalExpense);
    $('kpiSavings').textContent = totalSavings < 0 ? `-${inr(Math.abs(totalSavings))}` : inr(totalSavings);
    if ($('kpiExpensesSub')) $('kpiExpensesSub').textContent = `Order: ${inr(orderKharch)} · Other: ${inr(manualExp + rentExp + sellerExp)}`;
    if ($('kpiSavingsSub')) $('kpiSavingsSub').textContent = `Order Bachat: ${inr(totalBilling - orderKharch)}`;
    // Live Admin Notification Bell Count (Pending Orders)
    const pendCnt = orders.filter((o) => o.status === 'Pending').length;
    if ($('adminNotifCount')) $('adminNotifCount').textContent = pendCnt;
    if ($('adminNotifBellBtn')) $('adminNotifBellBtn').className = pendCnt > 0
      ? 'relative inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-600 text-white text-[11px] font-extrabold animate-pulse'
      : 'relative inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 text-[11px] font-bold';

    // Compact Mini Alerts
    const lowStock = stock.filter((s) => (Number(s.qty) || 0) <= (Number(s.min) || 0)).length;
    const rentDue = rentRecords.reduce((s, r) => s + Math.max(0, (Number(r.rent) || 0) + (Number(r.light) || 0) - (Number(r.paid) || 0)), 0);
    const selDue = sellers.reduce((s, p) => s + Math.max(0, (Number(p.price) || 0) + (Number(p.kharcha) || 0) - (Number(p.paid) || 0)), 0);
    $('dashMiniAlerts').innerHTML = [
      lowStock > 0 ? `<button type="button" data-go-tab="stock" class="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700">⚠️ ${lowStock} Low Stock</button>` : '',
      rentDue > 0 ? `<button type="button" data-go-tab="rent" class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">🏠 Rent Due ${inr(rentDue)}</button>` : '',
      selDue > 0 ? `<button type="button" data-go-tab="sellers" class="px-2 py-0.5 rounded-full bg-orange-100 text-orange-800">🏪 Seller Baki ${inr(selDue)}</button>` : ''
    ].join('');

    // Work-wise Summary (🛠️ कार्यवार सारांश)
    const workMap = new Map();
    orders.forEach((o) => {
      if (o.status === 'Cancelled') return;
      const k = o.categoryName || 'Other';
      const cur = workMap.get(k) || { entries: 0, qty: 0, total: 0, paid: 0, kharch: 0, delivered: 0, pending: 0 };
      cur.entries += 1;
      cur.qty += Number(o.qty) || 1;
      cur.total += Number(o.total) || 0;
      cur.paid += Number(o.paid) || 0;
      cur.kharch += Number(o.kharch) || 0;
      if (o.status === 'Delivered') cur.delivered += 1;
      else cur.pending += 1;
      workMap.set(k, cur);
    });
    const workBody = $('workSummaryBody');
    if (workBody) {
      workBody.innerHTML = workMap.size
        ? [...workMap.entries()].sort((a, b) => b[1].total - a[1].total).map(([k, v]) => {
            const due = Math.max(0, v.total - v.paid);
            const bachat = v.total - v.kharch;
            return `<tr class="hover:bg-slate-50">
              <td class="px-3 py-2 font-bold text-navy">${esc(k)}</td>
              <td class="px-3 py-2 text-center font-semibold">${v.entries}</td>
              <td class="px-3 py-2 text-center font-semibold">${v.qty}</td>
              <td class="px-3 py-2 text-right font-bold text-navy">${inr(v.total)}</td>
              <td class="px-3 py-2 text-right font-bold text-emerald-600">${inr(v.paid)}</td>
              <td class="px-3 py-2 text-right font-bold ${due > 0 ? 'text-rose-600' : 'text-slate-500'}">${inr(due)}</td>
              <td class="px-3 py-2 text-right font-semibold text-purple-700">${inr(v.kharch)}</td>
              <td class="px-3 py-2 text-right font-bold ${bachat < 0 ? 'text-rose-600' : 'text-teal-700'}">${bachat < 0 ? '-' + inr(Math.abs(bachat)) : inr(bachat)}</td>
              <td class="px-3 py-2 text-center font-bold text-emerald-600">${v.delivered}</td>
              <td class="px-3 py-2 text-center font-bold text-rose-600">${v.pending}</td>
            </tr>`;
          }).join('')
        : `<tr><td colspan="10" class="px-3 py-5 text-center text-slate-500">No orders yet.</td></tr>`;
    }

    // Recent 10 Entries Orders
    const tbody = $('recentOrdersBody');
    const recent = orders.slice(0, 10);
    if (!recent.length) {
      tbody.innerHTML = `<tr><td colspan="6" class="px-3 py-6 text-center text-slate-500">No orders yet. Click "+ Add Order" to start.</td></tr>`;
      return;
    }
    tbody.innerHTML = recent.map((o) => {
      const due = Math.max(0, (Number(o.total) || 0) - (Number(o.paid) || 0));
      const db = findDeliveryBoy(o.deliveryBoyId);
      return `
        <tr class="hover:bg-slate-50">
          <td class="px-3 py-2 whitespace-nowrap"><div class="flex items-center gap-2">${o.orderPhoto ? `<button type="button" data-view-photo="${esc(o.id)}" class="shrink-0 w-9 h-9 rounded-lg overflow-hidden border border-indigo-200 hover:scale-105 transition" title="View Order Photo"><img src="${o.orderPhoto}" class="w-full h-full object-cover" alt="" /></button>` : ''}<div><span class="font-extrabold text-royal">${esc(o.id)}</span><div class="text-[10px] text-slate-500">${esc(o.date)}</div></div></div></td>
          <td class="px-3 py-2"><div class="font-bold text-navy">${esc(o.customer)}</div><div class="text-[10px] text-slate-500">${esc(o.phone)}</div></td>
          <td class="px-3 py-2"><div class="font-semibold text-navy truncate max-w-[180px]">${esc(o.details)}</div><div class="text-[10px] text-slate-500">${esc(o.categoryName)}</div></td>
          <td class="px-3 py-2 text-[11px]"><div>🧑‍💼 ${esc(findOperatorLabel(o.operatorId || o.operator))}</div>${db ? `<div class="text-emerald-700 font-semibold">🛵 ${esc(db.name)}</div>` : `<div class="text-slate-400">Unassigned</div>`}</td>
          <td class="px-3 py-2 whitespace-nowrap"><strong>${inr(o.total)}</strong> / <span class="text-emerald-600 font-semibold">${inr(o.paid)}</span> / <span class="${due > 0 ? 'text-rose-600 font-bold' : 'text-emerald-700'}">${inr(due)}</span></td>
          <td class="px-3 py-2"><span class="px-2 py-0.5 rounded-full border text-[10px] font-bold ${statusClass(o.status)}">${esc(o.status)}</span></td>
        </tr>`;
    }).join('');
  }

  // ---- Customers Details Table (Admin 8 Filters + Delivery Boy 6 Pills + Payment Slip!) ----
  function renderCustomers() {
    const fId = ($('filterOrderId')?.value || '').trim().toLowerCase();
    const q = ($('filterSearch')?.value || '').trim().toLowerCase();
    const fMob = ($('filterMobile')?.value || '').replace(/\D/g, '');
    const fFrom = $('filterDateFrom')?.value || '';
    const fTo = $('filterDateTo')?.value || '';
    const fPay = $('filterPayment')?.value || 'All';
    const dbF = $('filterDeliveryBoy')?.value || 'All';
    const st = $('filterStatus')?.value || 'All';
    const fProd = ($('filterProduct')?.value || '').trim().toLowerCase();
    const dueOnly = $('filterDueOnly')?.checked;

    const list = orders.filter((o) => {
      if (session.role === 'delivery' && o.deliveryBoyId !== session.id) return false;
      if (activeOperatorFilter !== 'All' && (o.operatorId || o.operator || 'Admin') !== activeOperatorFilter) return false;
      if (fId && !String(o.id || '').toLowerCase().includes(fId)) return false;
      if (q && !String(o.customer || '').toLowerCase().includes(q)) return false;
      if (fMob && !String(o.phone || '').replace(/\D/g, '').includes(fMob)) return false;
      if (fFrom && String(o.date || '') < fFrom) return false;
      if (fTo && String(o.date || '') > fTo) return false;
      if (fProd && !`${o.details || ''} ${o.categoryName || ''} ${o.subItemName || ''}`.toLowerCase().includes(fProd)) return false;
      if (st !== 'All' && o.status !== st) return false;
      if (activeDbStatusPill !== 'All') {
        const dst = o.deliveryStatus || (o.deliveryBoyId ? 'Assigned' : '');
        if (activeDbStatusPill === 'Delivered') {
          if (o.status !== 'Delivered' && dst !== 'Delivered') return false;
        } else if (dst !== activeDbStatusPill) return false;
      }
      if (dbF === '__none' && o.deliveryBoyId) return false;
      if (dbF !== 'All' && dbF !== '__none' && o.deliveryBoyId !== dbF) return false;
      const tot = Number(o.total) || 0;
      const pd = Number(o.paid) || 0;
      const due = Math.max(0, tot - pd);
      if (dueOnly && due <= 0) return false;
      if (fPay === 'Paid' && due > 0) return false;
      if (fPay === 'Partial' && (pd <= 0 || due <= 0)) return false;
      if (fPay === 'Due' && pd > 0) return false;
      if (fPay === 'Slip' && !o.paymentSlip) return false;
      return true;
    });

    $('tableCountLabel').textContent = `Showing ${list.length} of ${orders.length} orders`;
    const body = $('ordersTableBody');
    const empty = $('ordersEmptyState');
    if (!list.length) {
      body.innerHTML = '';
      empty.classList.remove('hidden');
      return;
    }
    empty.classList.add('hidden');
    body.innerHTML = list.map((o, idx) => {
      const total = Number(o.total) || 0;
      const paid = Number(o.paid) || 0;
      const kharch = Number(o.kharch) || 0;
      const due = Math.max(0, total - paid);
      const bachat = total - kharch;
      const custPhone = String(o.phone || '').replace(/\D/g, '').slice(-10);
      const db = findDeliveryBoy(o.deliveryBoyId);

      // Days elapsed between order date & delivery date (or today)
      let daysText = '—';
      if (o.date) {
        const d1 = new Date(o.date);
        const d2 = o.deliveredDate ? new Date(o.deliveredDate) : (o.deliveryDate ? new Date(o.deliveryDate) : new Date());
        const diff = Math.max(0, Math.round((d2 - d1) / 86400000));
        daysText = `${diff} दिन`;
      }

      const custWa = `https://wa.me/91${custPhone}?text=${encodeURIComponent(`*${CFG.brandName}*\nOrder: ${o.id}\nCustomer: ${o.customer}\nItem: ${o.details} (Qty ${o.qty})\nTotal: ${inr(total)}\nPaid: ${inr(paid)}\nDue: ${inr(due)}\nStatus: ${o.status}`)}`;
      const opObj = operatorIds.find((x) => x.id === o.operatorId || x.name === o.operator);
      const opText = opObj ? `${opObj.name} - ${opObj.id}` : (o.operator || 'Admin');

      return `
        <tr class="hover:bg-slate-50 align-middle">
          <td class="px-2.5 py-2.5 text-slate-500 font-semibold">${idx + 1}</td>
          <td class="px-2.5 py-2.5 whitespace-nowrap">
            <div class="flex items-center gap-1.5">
              ${o.orderPhoto ? `<button type="button" data-view-photo="${esc(o.id)}" title="View Order Photo" class="shrink-0 w-7 h-7 rounded-md overflow-hidden border border-indigo-300 hover:scale-110 transition"><img src="${o.orderPhoto}" class="w-full h-full object-cover" alt="" /></button>` : ''}
              <span class="font-extrabold text-rose-600">${esc(o.id)}</span>
            </div>
          </td>
          <td class="px-2.5 py-2.5 font-bold text-navy whitespace-nowrap">${esc(o.customer)}</td>
          <td class="px-2.5 py-2.5 whitespace-nowrap"><a href="tel:+91${custPhone}" class="text-slate-700 hover:text-royal font-medium">${esc(o.phone)}</a></td>
          <td class="px-2.5 py-2.5 text-slate-700 max-w-[140px]">
            <div class="truncate" title="${esc(o.address || o.branch || '')}">${esc(o.address || o.branch || '—')}</div>
            ${(o.mapsUrl || (o.lat && o.lng)) ? `<a href="${esc(o.mapsUrl || `https://www.google.com/maps?q=${o.lat},${o.lng}`)}" target="_blank" rel="noopener" class="text-[9px] font-bold text-royal hover:underline">📍 Map Pin</a>` : ''}
          </td>
          <td class="px-2.5 py-2.5 text-navy font-semibold max-w-[130px] leading-snug">${esc(o.subItemName || o.categoryName || o.details)}</td>
          <td class="px-2.5 py-2.5 text-center font-bold text-navy">${o.qty}</td>
          <td class="px-2.5 py-2.5 text-right font-bold text-emerald-600 whitespace-nowrap">${inr(paid)}</td>
          <td class="px-2.5 py-2.5 text-right whitespace-nowrap">
            <span class="inline-block px-2 py-0.5 rounded-full font-bold text-[11px] ${due > 0 ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-700'}">${inr(due)}</span>
          </td>
          <td class="px-2.5 py-2.5 text-right font-extrabold text-navy whitespace-nowrap">${inr(total)}</td>
          <td class="px-2.5 py-2.5 text-right font-semibold text-purple-600 whitespace-nowrap">${inr(kharch)}</td>
          <td class="px-2.5 py-2.5 text-right font-semibold ${bachat < 0 ? 'text-rose-600' : 'text-teal-600'} whitespace-nowrap">${bachat < 0 ? '-' + inr(Math.abs(bachat)) : inr(bachat)}</td>
          <td class="px-2.5 py-2.5 text-[10px] text-slate-600 whitespace-nowrap leading-tight">${esc(o.date || '')}<br/><span class="text-slate-400">${esc(o.orderTime || '—')}</span></td>
          <td class="px-2.5 py-2.5 whitespace-nowrap text-[10px] leading-tight">
            ${o.status === 'Delivered' ? `<span class="inline-block px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 font-bold mb-0.5">✅ Delivered</span><br/>` : ''}
            <select data-assign-db="${esc(o.id)}" class="px-1 py-0.5 rounded border border-emerald-200 bg-emerald-50 text-[10px] font-bold text-emerald-800 max-w-[105px]">
              <option value="">Assign Boy</option>
              ${deliveryBoys.map((d) => `<option value="${esc(d.id)}" ${o.deliveryBoyId === d.id ? 'selected' : ''}>${esc(d.name)}</option>`).join('')}
            </select>
            ${o.deliveryDate ? `<div class="text-slate-500 mt-0.5">${esc(o.deliveryDate)}</div>` : ''}
            ${o.receivedBy ? `<div class="text-[9px] font-bold text-emerald-800 mt-0.5">👤 ${esc(o.receivedBy)}</div>` : ''}
          </td>
          <td class="px-2.5 py-2.5 text-center text-[11px] font-semibold text-slate-700 whitespace-nowrap">${daysText}</td>
          <td class="px-2.5 py-2.5 text-[11px] text-slate-700 max-w-[115px] leading-tight">${esc(opText)}</td>
          <td class="px-2.5 py-2.5 text-[11px] text-slate-600 max-w-[130px] truncate" title="${esc(o.notes || o.details || '')}">${esc(o.notes || o.details || '—')}</td>
          <td class="px-2.5 py-2.5 whitespace-nowrap text-right">
            <div class="inline-flex items-center gap-1">
              ${o.status === 'Pending' ? `<button type="button" data-confirm-order="${esc(o.id)}" class="px-1.5 py-0.5 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold" title="Confirm Order">✓ Confirm</button>` : ''}
              <select data-quick-status="${esc(o.id)}" class="px-1 py-0.5 rounded border text-[10px] font-bold ${statusClass(o.status)}">
                ${['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled', 'Returned'].map((s) => `<option value="${s}" ${o.status === s ? 'selected' : ''}>${s}</option>`).join('')}
              </select>
              ${o.orderPhoto ? `<button type="button" data-view-photo="${esc(o.id)}" title="View Order Photo" class="px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200 text-[10px] font-bold">📸</button>` : ''}
              ${o.paymentSlip ? `<button type="button" data-view-slip="${esc(o.id)}" title="View Payment Slip" class="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-300 text-[10px] font-bold">🧾</button>` : ''}
              ${custPhone.length === 10 ? `<a href="${custWa}" target="_blank" rel="noopener" class="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">WA</a>` : ''}
              <button type="button" data-bill-snap="${esc(o.id)}" class="px-1.5 py-0.5 rounded bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-bold" title="Full-Color Bill Snap & WhatsApp">📸</button>
              <button type="button" data-print-order="${esc(o.id)}" class="px-1.5 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 text-[10px] font-bold" title="Download PDF Invoice">PDF</button>
              <button type="button" data-edit-order="${esc(o.id)}" class="px-1.5 py-0.5 rounded bg-royal-light text-royal text-[10px] font-bold">Edit</button>
              <button type="button" data-del-order="${esc(o.id)}" class="px-1.5 py-0.5 rounded bg-rose-50 text-rose-600 text-[10px] font-bold">Del</button>
            </div>
          </td>
        </tr>`;
    }).join('');
  }

  // ---- Stock Available ----
  function renderStock() {
    const q = $('stockSearch').value.trim().toLowerCase();
    const list = stock.filter((s) => !q || s.name.toLowerCase().includes(q));
    let valSum = 0;
    let lowCount = 0;
    stock.forEach((s) => {
      valSum += (Number(s.qty) || 0) * (Number(s.rate) || 0);
      if ((Number(s.qty) || 0) <= (Number(s.min) || 0)) lowCount += 1;
    });
    $('stockKpiCount').textContent = stock.length;
    $('stockKpiValue').textContent = inr(valSum);
    $('stockKpiLow').textContent = lowCount;

    $('stockTableBody').innerHTML = list.length
      ? list.map((s) => {
          const qty = Number(s.qty) || 0;
          const min = Number(s.min) || 0;
          const rate = Number(s.rate) || 0;
          const stBadge = qty === 0
            ? `<span class="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[10px] font-bold">Out of Stock</span>`
            : qty <= min
              ? `<span class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">Low Stock</span>`
              : `<span class="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold">Available</span>`;
          return `
            <tr class="hover:bg-slate-50">
              <td class="px-3 py-2 font-bold text-navy">${esc(s.name)}</td>
              <td class="px-3 py-2 font-extrabold text-royal">${qty} ${esc(s.unit || 'Pcs')}</td>
              <td class="px-3 py-2 text-slate-500">${min}</td>
              <td class="px-3 py-2">${inr(rate)}</td>
              <td class="px-3 py-2 font-bold">${inr(qty * rate)}</td>
              <td class="px-3 py-2">${stBadge}</td>
              <td class="px-3 py-2 text-right whitespace-nowrap">
                <div class="inline-flex gap-1">
                  <button type="button" data-stk-dec="${esc(s.id)}" class="w-6 h-6 rounded bg-slate-100 hover:bg-slate-200 font-bold">−</button>
                  <button type="button" data-stk-inc="${esc(s.id)}" class="w-6 h-6 rounded bg-emerald-100 hover:bg-emerald-200 text-emerald-800 font-bold">+</button>
                  <button type="button" data-stk-del="${esc(s.id)}" class="px-2 py-0.5 rounded bg-rose-50 text-rose-600 text-[10px] font-bold">Del</button>
                </div>
              </td>
            </tr>`;
        }).join('')
      : `<tr><td colspan="7" class="px-3 py-6 text-center text-slate-500">No stock items found.</td></tr>`;
  }

  // ---- Seller / Purchase Ledger ----
  function renderSellers() {
    const q = $('sellerSearch').value.trim().toLowerCase();
    let totP = 0, totK = 0, totPaid = 0;
    sellers.forEach((p) => {
      totP += (Number(p.price) || 0) + (Number(p.kharcha) || 0);
      totK += Number(p.kharcha) || 0;
      totPaid += Number(p.paid) || 0;
    });
    $('selKpiTotal').textContent = inr(totP);
    $('selKpiKharcha').textContent = inr(totK);
    $('selKpiPaid').textContent = inr(totPaid);
    $('selKpiDue').textContent = inr(Math.max(0, totP - totPaid));

    const list = sellers.filter((p) => !q || `${p.name} ${p.item} ${p.phone || ''}`.toLowerCase().includes(q));
    $('sellerTableBody').innerHTML = list.length
      ? list.map((p) => {
          const total = (Number(p.price) || 0) + (Number(p.kharcha) || 0);
          const paid = Number(p.paid) || 0;
          const due = Math.max(0, total - paid);
          const ph = String(p.phone || '').replace(/\D/g, '').slice(-10);
          return `
            <tr class="hover:bg-slate-50">
              <td class="px-3 py-2 whitespace-nowrap text-slate-600">${esc(p.date)}</td>
              <td class="px-3 py-2"><div class="font-bold text-navy">${esc(p.name)}</div>${ph ? `<a href="tel:+91${ph}" class="text-[10px] text-royal">📞 ${esc(p.phone)}</a>` : ''}</td>
              <td class="px-3 py-2"><strong>${esc(p.item)}</strong><div class="text-[10px] text-slate-500">Qty: ${p.qty}</div></td>
              <td class="px-3 py-2">${inr(p.price)}</td>
              <td class="px-3 py-2 text-purple-700 font-semibold">${inr(p.kharcha)}</td>
              <td class="px-3 py-2 font-bold">${inr(total)}</td>
              <td class="px-3 py-2 text-emerald-700 font-bold">${inr(paid)}</td>
              <td class="px-3 py-2 font-extrabold ${due > 0 ? 'text-rose-600' : 'text-emerald-700'}">${due > 0 ? inr(due) : '✓ Paid'}</td>
              <td class="px-3 py-2 text-right whitespace-nowrap">
                <div class="inline-flex gap-1">
                  ${due > 0 ? `<button type="button" data-sel-pay="${esc(p.id)}" class="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">Mark Paid</button>` : ''}
                  ${ph.length === 10 ? `<a href="https://wa.me/91${ph}?text=${encodeURIComponent(`Hello ${p.name}, regarding ${p.item} (Total ${inr(total)}, Paid ${inr(paid)}, Due ${inr(due)}) — ${CFG.brandName}`)}" target="_blank" rel="noopener" class="px-2 py-0.5 rounded bg-sky-50 text-sky-700 text-[10px] font-bold">WA</a>` : ''}
                  <button type="button" data-sel-del="${esc(p.id)}" class="px-2 py-0.5 rounded bg-rose-50 text-rose-600 text-[10px] font-bold">Del</button>
                </div>
              </td>
            </tr>`;
        }).join('')
      : `<tr><td colspan="9" class="px-3 py-6 text-center text-slate-500">No supplier purchases added yet.</td></tr>`;
    // Render Registered Sellers from seller-register.html
    const regEl = $('registeredSellersList');
    if (regEl) {
      regEl.innerHTML = regSellers.length
        ? regSellers.map((s) => `
          <div class="px-3.5 py-2 flex items-center justify-between gap-2 hover:bg-slate-50">
            <div>
              <span class="font-extrabold text-royal">${esc(s.id)}</span> · <strong class="text-navy">${esc(s.shop)}</strong>
              <div class="text-[10px] text-slate-500">${esc(s.name)} · 📞 ${esc(s.phone)} · ${esc(s.city)} · Items: ${esc(s.items)}</div>
            </div>
            <span class="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold">Active</span>
          </div>`).join('')
        : `<div class="p-4 text-center text-slate-500">No registered sellers yet. Share <strong>seller-register.html</strong> link.</div>`;
    }
  }
  function renderRent() {
    let tot = 0, paid = 0;
    rentRecords.forEach((r) => {
      tot += (Number(r.rent) || 0) + (Number(r.light) || 0);
      paid += Number(r.paid) || 0;
    });
    $('rentKpiTotal').textContent = inr(tot);
    $('rentKpiPaid').textContent = inr(paid);
    $('rentKpiDue').textContent = inr(Math.max(0, tot - paid));

    $('rentTableBody').innerHTML = rentRecords.length
      ? rentRecords.map((r) => {
          const t = (Number(r.rent) || 0) + (Number(r.light) || 0);
          const p = Number(r.paid) || 0;
          const d = Math.max(0, t - p);
          return `
            <tr class="hover:bg-slate-50">
              <td class="px-3 py-2 font-bold text-navy">${esc(r.month)}</td>
              <td class="px-3 py-2">${esc(r.branch)}</td>
              <td class="px-3 py-2">${inr(r.rent)}</td>
              <td class="px-3 py-2">${inr(r.light)}</td>
              <td class="px-3 py-2 font-bold">${inr(t)}</td>
              <td class="px-3 py-2 text-emerald-700 font-bold">${inr(p)}</td>
              <td class="px-3 py-2 font-extrabold ${d > 0 ? 'text-rose-600' : 'text-emerald-700'}">${d > 0 ? inr(d) : '✓ Paid'}</td>
              <td class="px-3 py-2 text-right whitespace-nowrap">
                <div class="inline-flex gap-1">
                  ${d > 0 ? `<button type="button" data-rent-pay="${esc(r.id)}" class="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">Mark Paid</button>` : ''}
                  <button type="button" data-rent-del="${esc(r.id)}" class="px-2 py-0.5 rounded bg-rose-50 text-rose-600 text-[10px] font-bold">Del</button>
                </div>
              </td>
            </tr>`;
        }).join('')
      : `<tr><td colspan="8" class="px-3 py-6 text-center text-slate-500">No rent entries saved yet.</td></tr>`;
  }

  // ---- Detailed Operator Summary (Screenshot 1) & Delivery Boy Summary ----
  function renderOperatorAndDeliverySummary() {
    const opMap = new Map();
    const dbMap = new Map();

    orders.forEach((o) => {
      if (o.status === 'Cancelled') return;
      const opKey = o.operatorId || o.operator || 'Admin';
      const oc = opMap.get(opKey) || { entries: 0, qty: 0, total: 0, paid: 0, kharch: 0, delivered: 0, pending: 0, pendingAmt: 0 };
      const tot = Number(o.total) || 0;
      const pd = Number(o.paid) || 0;
      const due = Math.max(0, tot - pd);
      oc.entries += 1;
      oc.qty += Number(o.qty) || 1;
      oc.total += tot;
      oc.paid += pd;
      oc.kharch += Number(o.kharch) || 0;
      if (o.status === 'Delivered') oc.delivered += 1;
      else {
        oc.pending += 1;
        oc.pendingAmt += due;
      }
      opMap.set(opKey, oc);

      if (o.deliveryBoyId) {
        const dc = dbMap.get(o.deliveryBoyId) || { assigned: 0, delivered: 0, due: 0 };
        dc.assigned += 1;
        if (o.status === 'Delivered') dc.delivered += 1;
        else dc.due += due;
        dbMap.set(o.deliveryBoyId, dc);
      }
    });

    const g = { entries: 0, qty: 0, total: 0, paid: 0, kharch: 0, delivered: 0, pending: 0, pendingAmt: 0 };
    $('operatorSummaryBody').innerHTML = opMap.size
      ? [...opMap.entries()].sort((a, b) => b[1].total - a[1].total).map(([k, v]) => {
          const due = Math.max(0, v.total - v.paid);
          const bachat = v.total - v.kharch;
          g.entries += v.entries; g.qty += v.qty; g.total += v.total; g.paid += v.paid;
          g.kharch += v.kharch; g.delivered += v.delivered; g.pending += v.pending; g.pendingAmt += v.pendingAmt;
          return `
          <tr class="hover:bg-slate-50">
            <td class="px-3 py-2.5"><button type="button" data-view-op="${esc(k)}" class="font-bold text-rose-600 underline hover:text-royal text-left">${esc(findOperatorLabel(k))}</button></td>
            <td class="px-3 py-2.5 text-center font-semibold">${v.entries}</td>
            <td class="px-3 py-2.5 text-center font-semibold">${v.qty}</td>
            <td class="px-3 py-2.5 text-right font-bold text-navy">${inr(v.total)}</td>
            <td class="px-3 py-2.5 text-right font-bold text-emerald-600">${inr(v.paid)}</td>
            <td class="px-3 py-2.5 text-right font-bold text-rose-600">${inr(due)}</td>
            <td class="px-3 py-2.5 text-right font-semibold text-navy">${inr(v.kharch)}</td>
            <td class="px-3 py-2.5 text-right font-bold text-navy">${inr(bachat)}</td>
            <td class="px-3 py-2.5 text-center font-bold text-emerald-600">${v.delivered}</td>
            <td class="px-3 py-2.5 text-center font-bold text-rose-600">${v.pending}</td>
            <td class="px-3 py-2.5 text-right font-bold text-rose-600">${inr(v.pendingAmt)}</td>
            <td class="px-3 py-2.5 text-center"><button type="button" data-view-op="${esc(k)}" title="View Operator Orders" class="w-8 h-7 rounded-md bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold">👁</button></td>
          </tr>`;
        }).join('')
      : `<tr><td colspan="12" class="px-3 py-5 text-center text-slate-500">No operator orders yet.</td></tr>`;

    const foot = $('operatorSummaryFoot');
    if (foot) {
      foot.innerHTML = opMap.size
        ? `<tr>
            <td class="px-3 py-2.5">GRAND TOTAL</td>
            <td class="px-3 py-2.5 text-center">${g.entries}</td>
            <td class="px-3 py-2.5 text-center">${g.qty}</td>
            <td class="px-3 py-2.5 text-right">${inr(g.total)}</td>
            <td class="px-3 py-2.5 text-right text-emerald-700">${inr(g.paid)}</td>
            <td class="px-3 py-2.5 text-right text-rose-700">${inr(Math.max(0, g.total - g.paid))}</td>
            <td class="px-3 py-2.5 text-right">${inr(g.kharch)}</td>
            <td class="px-3 py-2.5 text-right">${inr(g.total - g.kharch)}</td>
            <td class="px-3 py-2.5 text-center text-emerald-700">${g.delivered}</td>
            <td class="px-3 py-2.5 text-center text-rose-700">${g.pending}</td>
            <td class="px-3 py-2.5 text-right text-rose-700">${inr(g.pendingAmt)}</td>
            <td></td>
          </tr>`
        : '';
    }

    $('deliverySummaryBody').innerHTML = dbMap.size
      ? [...dbMap.entries()].map(([id, v]) => {
          const d = findDeliveryBoy(id);
          return `
            <tr class="hover:bg-slate-50">
              <td class="px-3 py-2 font-bold text-navy">🛵 ${esc(d ? `${d.name} (${d.id})` : id)}</td>
              <td class="px-3 py-2 font-semibold">${v.assigned}</td>
              <td class="px-3 py-2 font-bold text-emerald-600">${v.delivered}</td>
              <td class="px-3 py-2 font-bold text-amber-dark">${v.assigned - v.delivered}</td>
              <td class="px-3 py-2 font-bold text-rose-600">${inr(v.due)}</td>
            </tr>`;
        }).join('')
      : `<tr><td colspan="5" class="px-3 py-5 text-center text-slate-500">No orders assigned to a Delivery Boy yet.</td></tr>`;
  }

  // ---- Monthly Summary (Orders + Expenses + Rent + Seller Purchases) ----
  function renderMonthly() {
    const map = new Map();
    const ensure = (ym) => {
      if (!map.has(ym)) map.set(ym, { count: 0, total: 0, paid: 0, expense: 0 });
      return map.get(ym);
    };
    orders.forEach((o) => {
      if (o.status === 'Cancelled') return;
      const c = ensure(String(o.date || todayISO()).slice(0, 7));
      c.count += 1;
      c.total += Number(o.total) || 0;
      c.paid += Number(o.paid) || 0;
      c.expense += Number(o.kharch) || 0;
    });
    expenses.forEach((e) => { ensure(String(e.date || todayISO()).slice(0, 7)).expense += Number(e.amount) || 0; });
    rentRecords.forEach((r) => { ensure(String(r.month || monthISO())).expense += (Number(r.rent) || 0) + (Number(r.light) || 0); });
    sellers.forEach((s) => { ensure(String(s.date || todayISO()).slice(0, 7)).expense += (Number(s.price) || 0) + (Number(s.kharcha) || 0); });

    $('monthlySummaryBody').innerHTML = map.size
      ? [...map.entries()].sort((a, b) => b[0].localeCompare(a[0])).map(([ym, v]) => {
          const due = Math.max(0, v.total - v.paid);
          const sav = v.total - v.expense;
          return `
            <tr class="hover:bg-slate-50">
              <td class="px-3 py-2 font-bold text-navy">${esc(ym)}</td>
              <td class="px-3 py-2">${v.count}</td>
              <td class="px-3 py-2 font-bold text-sky-600">${inr(v.total)}</td>
              <td class="px-3 py-2 font-bold text-emerald-600">${inr(v.paid)}</td>
              <td class="px-3 py-2 font-bold ${due > 0 ? 'text-amber-dark' : 'text-emerald-700'}">${inr(due)}</td>
              <td class="px-3 py-2 font-bold text-purple-600">${inr(v.expense)}</td>
              <td class="px-3 py-2 font-extrabold ${sav >= 0 ? 'text-teal-700' : 'text-rose-600'}">${inr(sav)}</td>
            </tr>`;
        }).join('')
      : `<tr><td colspan="7" class="px-3 py-5 text-center text-slate-500">No monthly data yet.</td></tr>`;

    $('expensesList').innerHTML = expenses.length
      ? expenses.map((e) => `
        <div class="px-3.5 py-2 flex items-center justify-between gap-2 hover:bg-slate-50">
          <div><strong class="text-navy">${esc(e.title)}</strong> <span class="text-slate-500 text-[11px]">· ${esc(e.date)} · ${esc(e.branch)}</span></div>
          <div class="flex items-center gap-2">
            <strong class="text-purple-700">${inr(e.amount)}</strong>
            <button type="button" data-del-exp="${esc(e.id)}" class="px-2 py-0.5 rounded bg-rose-50 text-rose-600 text-[10px] font-bold">Del</button>
          </div>
        </div>`).join('')
      : `<div class="p-4 text-center text-slate-500">No manual expenses added yet.</div>`;
  }

  // ---- Admin Panel Lists (Operator IDs, Delivery IDs, Categories, Sub-Services, Ads) ----
  function renderAdminPanel() {
    $('operatorsList').innerHTML = operatorIds.map((op) => `
      <div class="px-3 py-2 flex items-center justify-between gap-2 hover:bg-slate-50">
        <div>
          <span class="font-extrabold text-amber-dark">${esc(op.id)}</span> · <strong class="text-navy">${esc(op.name)}</strong>
          <div class="text-[10px] text-slate-500">${esc(op.branch)} · PIN: ${esc(op.pin)}</div>
        </div>
        <div class="flex items-center gap-1 shrink-0">
          <button type="button" data-edit-opid="${esc(op.id)}" class="px-2 py-0.5 rounded bg-sky-50 text-sky-700 border border-sky-200 text-[10px] font-bold">Edit</button>
          <button type="button" data-del-opid="${esc(op.id)}" class="px-2 py-0.5 rounded bg-rose-50 text-rose-600 text-[10px] font-bold">Del</button>
        </div>
      </div>`).join('');

    $('deliveryBoysList').innerHTML = deliveryBoys.map((d) => `
      <div class="px-3 py-2 flex items-center justify-between gap-2 hover:bg-slate-50">
        <div>
          <span class="font-extrabold text-emerald-700">${esc(d.id)}</span> · <strong class="text-navy">${esc(d.name)}</strong>
          <div class="text-[10px] text-slate-500">📞 ${esc(d.phone)} · PIN: ${esc(d.pin)}</div>
        </div>
        <div class="flex items-center gap-1 shrink-0">
          <button type="button" data-edit-dbid="${esc(d.id)}" class="px-2 py-0.5 rounded bg-sky-50 text-sky-700 border border-sky-200 text-[10px] font-bold">Edit</button>
          <button type="button" data-del-dbid="${esc(d.id)}" class="px-2 py-0.5 rounded bg-rose-50 text-rose-600 text-[10px] font-bold">Del</button>
        </div>
      </div>`).join('');

    $('adminCategoriesList').innerHTML = SERVICES.map((s) => `
      <div class="px-3 py-1.5 flex items-center justify-between gap-2 hover:bg-slate-50">
        <div class="flex items-center gap-2 min-w-0">
          <span>${esc(s.emoji)}</span>
          <div class="min-w-0">
            <div class="text-xs font-bold text-navy truncate">${esc(s.titleEn)} / <span class="${s.theme.titleHiColor}">${esc(s.titleHi)}</span></div>
            <div class="text-[10px] text-slate-500">${s.items.length} options</div>
          </div>
        </div>
        <div class="flex items-center gap-1 shrink-0">
          <button type="button" data-edit-cat="${esc(s.id)}" class="px-2 py-0.5 rounded bg-sky-50 text-sky-700 border border-sky-200 text-[10px] font-bold">Edit</button>
          <button type="button" data-del-cat="${esc(s.id)}" class="px-2 py-0.5 rounded bg-rose-50 text-rose-600 text-[10px] font-bold">Del</button>
        </div>
      </div>`).join('');

    // Populate Catalog Category dropdown from live Service Categories!
    const catProdCatSel = $('catProdCategory');
    if (catProdCatSel && catProdCatSel.tagName === 'SELECT') {
      const curCat = catProdCatSel.value;
      catProdCatSel.innerHTML = SERVICES.map((s) => `<option value="${esc(s.titleEn)}">${esc(s.emoji)} ${esc(s.titleEn)}</option>`).join('') + `<option value="Featured">⭐ Featured</option>`;
      if (curCat && [...catProdCatSel.options].some((op) => op.value === curCat)) catProdCatSel.value = curCat;
    }

    // Premium Designer Studio Subscription Manager (Customers + Sellers, Month-based Expiry!)
    const stAccEl = $('adminStudioAccessList');
    if (stAccEl) {
      const custs = load('rps_customers_auth_v1', []).map((c) => ({ ...c, _kind: 'customer', _lbl: 'Customer' }));
      const slrs = load('rps_registered_sellers_v1', []).map((s) => ({ ...s, _kind: 'seller', _lbl: 'Seller' }));
      const allUsers = [...custs, ...slrs];
      const todayStr = todayISO();
      stAccEl.innerHTML = allUsers.length
        ? allUsers.map((u) => {
            const exp = u.studioExpiry || '';
            const active = Boolean(u.studioAccess && exp && exp >= todayStr);
            const expired = Boolean(u.studioAccess && exp && exp < todayStr);
            const badge = active
              ? `<span class="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-extrabold">✅ Active till ${esc(exp)}</span>`
              : expired
                ? `<span class="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[10px] font-extrabold">⏰ Expired (${esc(exp)})</span>`
                : `<span class="px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 text-[10px] font-bold">🔒 Locked</span>`;
            return `
              <div class="px-3 py-2 flex flex-wrap items-center justify-between gap-2 hover:bg-slate-50">
                <div class="min-w-0">
                  <span class="px-1.5 py-0.5 rounded text-[9px] font-bold ${u._kind === 'seller' ? 'bg-orange-100 text-orange-800' : 'bg-indigo-100 text-indigo-800'}">${u._lbl}</span>
                  <strong class="text-navy ml-1">${esc(u.id)}</strong> · <strong>${esc(u.name || u.shop || '')}</strong>
                  <div class="text-[10px] text-slate-500 mt-0.5">📞 ${esc(u.phone || '')} · ${badge}</div>
                </div>
                <div class="flex items-center gap-1 shrink-0">
                  <button type="button" data-grant-studio="${esc(u.id)}" data-studio-kind="${u._kind}" class="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-extrabold">${active ? '+ Renew' : '✅ Assign'}</button>
                  ${(active || u.studioAccess) ? `<button type="button" data-lock-studio="${esc(u.id)}" data-studio-kind="${u._kind}" class="px-2 py-1 rounded-lg bg-rose-50 text-rose-600 border border-rose-200 text-[10px] font-bold">Lock</button>` : ''}
                </div>
              </div>`;
          }).join('')
        : `<div class="p-3 text-center text-slate-500">No customers or sellers registered yet.</div>`;
    }

    // Dedicated "Designer Studio Prime Subscribers" list (Users who scanned QR & submitted payment)
    const primeEl = $('studioSubscribersList');
    if (primeEl) {
      const subs = load('rps_studio_subscribers_v1', []);
      if ($('primeSubsCount')) $('primeSubsCount').textContent = subs.length;
      primeEl.innerHTML = subs.length
        ? subs.map((s) => `
          <div class="px-3 py-2 flex flex-wrap items-center justify-between gap-2 hover:bg-white">
            <div class="min-w-0">
              <strong class="text-indigo-800">${esc(s.userId)}</strong> · <strong class="text-navy">${esc(s.name)}</strong>
              <span class="ml-1 px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 text-[9px] font-extrabold">${esc(s.planLabel || (s.planMonths + 'M'))} — ₹${Number(s.amount) || 75}</span>
              <div class="text-[10px] text-slate-600 mt-0.5">${esc(s.date)} · 📞 ${esc(s.phone || '—')}${s.utr ? ` · UTR: <strong>${esc(s.utr)}</strong>` : ' · UTR: Pending'}</div>
            </div>
            <div class="flex items-center gap-1 shrink-0">
              ${s.status === 'Active'
                ? `<span class="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-extrabold">✅ Active</span>`
                : `<button type="button" data-approve-sub="${esc(s.id)}" class="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-extrabold">✅ Approve (${s.planMonths || 3}M)</button>`}
              <button type="button" data-del-subreq="${esc(s.id)}" class="px-2 py-1 rounded-lg bg-rose-50 text-rose-600 text-[10px] font-bold">Del</button>
            </div>
          </div>`).join('')
        : `<div class="p-3 text-center text-slate-500">No Designer Studio Prime subscribers yet.</div>`;
    }

    // Website Ads list
    const adsEl = $('adminAdsList');
    if (adsEl) {
      adsEl.innerHTML = websiteAds.length
        ? websiteAds.map((a) => `
          <div class="px-3 py-2 flex items-center justify-between gap-2 hover:bg-slate-50">
            <div class="flex items-center gap-2 min-w-0">
              ${a.image ? `<img src="${esc(a.image)}" class="w-12 h-8 rounded object-cover border shrink-0" alt="" />` : `<div class="w-12 h-8 rounded bg-amber-100 flex items-center justify-center text-sm shrink-0">📢</div>`}
              <div class="min-w-0">
                <div class="font-bold text-navy truncate">${esc(a.title)} ${a.tag ? `<span class="px-1.5 py-0.5 rounded bg-pink-50 text-pink-600 text-[9px]">${esc(a.tag)}</span>` : ''}</div>
                <div class="text-[10px] text-slate-500 truncate">${esc(a.subtitle || a.link || '')}</div>
              </div>
            </div>
            <button type="button" data-del-ad="${esc(a.id)}" class="px-2 py-0.5 rounded bg-rose-50 text-rose-600 text-[10px] font-bold">Del</button>
          </div>`).join('')
        : `<div class="p-3 text-center text-slate-500">No ads added yet. Add promo banners above!</div>`;
    }

    const subSel = $('subCatSelect');
    const prev = subSel.value;
    subSel.innerHTML = SERVICES.map((s) => `<option value="${esc(s.id)}">${esc(s.emoji)} ${esc(s.titleEn)} (${s.items.length})</option>`).join('');
    if (prev && SERVICES.some((s) => s.id === prev)) subSel.value = prev;

    const activeSvc = SERVICES.find((s) => s.id === subSel.value) || SERVICES[0];
    $('adminSubItemsList').innerHTML = activeSvc && activeSvc.items.length
      ? activeSvc.items.map((it, idx) => {
        const imgs = getImgs(itemPhotos[it.id]);
        return `
        <div class="px-2.5 py-2 space-y-1.5 hover:bg-slate-50">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2 min-w-0">
              ${imgs[0] ? `<img src="${esc(imgs[0])}" class="w-9 h-9 rounded-lg object-cover shrink-0 border border-indigo-200" alt="" />` : `<div class="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center shrink-0 text-sm">${esc(activeSvc.emoji)}</div>`}
              <div class="min-w-0">
                <div class="text-xs font-bold text-navy truncate">${esc(it.nameEn)} / <span class="text-slate-500">${esc(it.nameHi)}</span></div>
                <div class="text-[10px] text-slate-500 flex flex-wrap items-center gap-1 mt-0.5">
                  <input type="text" data-sub-price-in="${esc(it.id)}" data-parent-cat="${esc(activeSvc.id)}" value="${esc(it.priceText)}" class="w-24 px-1.5 py-0.5 rounded border border-emerald-300 bg-emerald-50/40 text-[10px] font-bold text-emerald-900" title="Edit Price / Amount" />
                  <button type="button" data-save-subprice="${esc(it.id)}" data-parent-cat="${esc(activeSvc.id)}" class="px-1.5 py-0.5 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-[9px] font-extrabold">₹ Save</button>
                  <span>· ${imgs.length}/4 photos</span>
                </div>
              </div>
            </div>
            <div class="flex items-center gap-1 shrink-0">
              <button type="button" data-shift-sub="up" data-sub-idx="${idx}" data-parent-cat="${esc(activeSvc.id)}" class="px-1.5 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-[10px] font-bold" title="Move Up">↑</button>
              <button type="button" data-shift-sub="down" data-sub-idx="${idx}" data-parent-cat="${esc(activeSvc.id)}" class="px-1.5 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-[10px] font-bold" title="Move Down">↓</button>
              <button type="button" data-edit-sub="${esc(it.id)}" data-parent-cat="${esc(activeSvc.id)}" class="px-1.5 py-0.5 rounded bg-sky-50 text-sky-700 border border-sky-200 text-[10px] font-bold">Edit</button>
              <button type="button" data-del-sub="${esc(it.id)}" data-parent-cat="${esc(activeSvc.id)}" class="px-1.5 py-0.5 rounded bg-rose-50 text-rose-600 text-[10px] font-bold">Del</button>
            </div>
          </div>
          <div class="flex flex-wrap items-center justify-between gap-1.5 pl-1">
            <div class="flex items-center gap-1 flex-wrap">
              ${imgs.map((src, pi) => `
                <div class="relative w-7 h-7 rounded overflow-hidden border border-indigo-200">
                  <img src="${esc(src)}" class="w-full h-full object-cover" alt="" />
                  <button type="button" data-clear-subphoto="${esc(it.id)}" data-photo-idx="${pi}" class="absolute top-0 right-0 w-3 h-3 bg-rose-600 text-white text-[8px] flex items-center justify-center rounded-bl" title="Remove">×</button>
                </div>`).join('')}
              ${imgs.length < 4 ? `<label class="cursor-pointer px-1.5 py-0.5 rounded bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-[10px] font-bold" title="Add up to 4 photos">
                +📷(${imgs.length}/4)
                <input type="file" accept="image/*" multiple class="hidden" data-upload-subphoto="${esc(it.id)}" />
              </label>` : ''}
            </div>
            <select data-move-sub="${esc(it.id)}" data-from-cat="${esc(activeSvc.id)}" class="px-1.5 py-0.5 rounded border border-amber-300 bg-amber-50 text-[10px] font-bold text-amber-900" title="Shift to another category">
              <option value="">⇄ Shift Category</option>
              ${SERVICES.filter((s) => s.id !== activeSvc.id).map((s) => `<option value="${esc(s.id)}">→ ${esc(s.titleEn)}</option>`).join('')}
            </select>
          </div>
        </div>`;
      }).join('')
      : `<div class="p-3 text-center text-xs text-slate-500">No options yet.</div>`;
    $('adminCatalogList') && ($('adminCatalogList').innerHTML = photoCatalog.length
      ? photoCatalog.map((p, idx) => {
        const imgs = getProdImgs(p);
        return `
        <div class="px-2.5 py-2 space-y-1.5 hover:bg-slate-50">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2 min-w-0">
              ${imgs[0] ? `<img src="${esc(imgs[0])}" class="w-9 h-9 rounded-lg object-cover shrink-0 border border-slate-200" alt="" />` : `<div class="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">🛍️</div>`}
              <div class="min-w-0">
                <div class="font-bold text-navy truncate">${esc(p.name)}</div>
                <div class="text-[10px] text-slate-500 flex flex-wrap items-center gap-1 mt-0.5">
                  <span>${esc(p.category)} · ₹</span>
                  <input type="number" min="0" step="1" data-cat-price-in="${esc(p.id)}" value="${Number(p.price) || 0}" class="w-16 px-1.5 py-0.5 rounded border border-emerald-300 bg-emerald-50/40 text-[10px] font-bold text-emerald-900" title="Edit Amount (₹)" />
                  <button type="button" data-save-catprice="${esc(p.id)}" class="px-1.5 py-0.5 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-[9px] font-extrabold">₹ Save</button>
                  <span>· ${imgs.length}/4 photos</span>
                </div>
              </div>
            </div>
            <div class="flex items-center gap-1 shrink-0">
              <button type="button" data-shift-catprod="up" data-cat-idx="${idx}" class="px-1.5 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-[10px] font-bold" title="Move Up">↑</button>
              <button type="button" data-shift-catprod="down" data-cat-idx="${idx}" class="px-1.5 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-[10px] font-bold" title="Move Down">↓</button>
              <button type="button" data-edit-catprod="${esc(p.id)}" class="px-1.5 py-0.5 rounded bg-sky-50 text-sky-700 border border-sky-200 text-[10px] font-bold">Edit</button>
              <button type="button" data-del-catprod="${esc(p.id)}" class="px-1.5 py-0.5 rounded bg-rose-50 text-rose-600 text-[10px] font-bold">Del</button>
            </div>
          </div>
          <div class="flex flex-wrap items-center justify-between gap-1.5 pl-1">
            <div class="flex items-center gap-1">
              ${imgs.map((src, pi) => `
                <div class="relative w-7 h-7 rounded overflow-hidden border border-slate-200">
                  <img src="${esc(src)}" class="w-full h-full object-cover" alt="" />
                  <button type="button" data-clear-catphoto="${esc(p.id)}" data-photo-idx="${pi}" class="absolute top-0 right-0 w-3 h-3 bg-rose-600 text-white text-[8px] flex items-center justify-center rounded-bl">×</button>
                </div>`).join('')}
              ${imgs.length < 4 ? `<label class="cursor-pointer px-1.5 py-0.5 rounded bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-[10px] font-bold">
                +📷(${imgs.length}/4)
                <input type="file" accept="image/*" multiple class="hidden" data-upload-catphoto="${esc(p.id)}" />
              </label>` : ''}
            </div>
            <select data-move-catprod="${esc(p.id)}" class="px-1.5 py-0.5 rounded border border-amber-300 bg-amber-50 text-[10px] font-bold text-amber-900">
              <option value="">⇄ Shift Category</option>
              ${SERVICES.map((s) => `<option value="${esc(s.titleEn)}">→ ${esc(s.titleEn)}</option>`).join('')}
            </select>
          </div>
        </div>`;
      }).join('')
      : `<div class="p-3 text-center text-slate-500">No catalog photos added yet.</div>`);
    renderCatFormPreviews();

    if ($('setHeadline') && !$('setHeadline').matches(':focus')) $('setHeadline').value = siteSettings.headline || '';
    if ($('setSubtext') && !$('setSubtext').matches(':focus')) $('setSubtext').value = siteSettings.subtext || '';
    if ($('setOfferText') && !$('setOfferText').matches(':focus')) $('setOfferText').value = siteSettings.offerText || '';
    if ($('setNyShow')) $('setNyShow').checked = siteSettings.nyHidden !== true;
    if ($('setNyTitle') && !$('setNyTitle').matches(':focus')) $('setNyTitle').value = siteSettings.nyTitle || '';
    if ($('setNyText') && !$('setNyText').matches(':focus')) $('setNyText').value = siteSettings.nyText || '';
    const qp = $('setQrPrev');
    const qc = $('setQrClearBtn');
    if (qp) {
      if (siteSettings.paymentQr) { qp.src = siteSettings.paymentQr; qp.classList.remove('hidden'); }
      else { qp.src = ''; qp.classList.add('hidden'); }
    }
    if (qc) qc.classList.toggle('hidden', !siteSettings.paymentQr);
  }

  // Compress uploaded photo to tiny fast JPEG data URL
  function compressImageFile(file, maxW = 480, quality = 0.72) {
    return new Promise((resolve) => {
      if (!file) return resolve('');
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const scale = Math.min(1, maxW / img.width);
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', quality));
        };
        img.onerror = () => resolve('');
        img.src = String(reader.result);
      };
      reader.onerror = () => resolve('');
      reader.readAsDataURL(file);
    });
  }

  function renderAll() {
    updateSessionUI();
    renderDashboard();
    renderCustomers();
    renderStock();
    renderSellers();
    renderRent();
    renderOperatorAndDeliverySummary();
    renderMonthly();
    renderAdminPanel();
  }

  function ensureOrderOtp(o) {
    if (!o) return '';
    if (!o.deliveryOtp) {
      o.deliveryOtp = String(1000 + Math.floor(Math.random() * 9000));
      save(KEYS.orders, orders);
    }
    return o.deliveryOtp;
  }
  function getOrderTrackUrl(o) {
    const otp = ensureOrderOtp(o);
    const base = /^https?:/i.test(window.location.protocol) && !/localhost|127\.0\.0\.1/i.test(window.location.hostname)
      ? window.location.href.replace(/[^/]*(\?.*)?$/, 'track.html')
      : 'https://inforpsonline-collab.github.io/rpsa2z/track.html';
    return `${base}?id=${encodeURIComponent(o.id)}&otp=${encodeURIComponent(otp)}`;
  }

  // Full-Color Customer Bill / Invoice HTML (STRICTLY NO Kharch & NO Bachat shown to Customer!)
  function buildCustomerInvoiceHTML(o) {
    const otp = ensureOrderOtp(o);
    const trackUrl = getOrderTrackUrl(o);
    const total = Number(o.total) || 0;
    const paid = Number(o.paid) || 0;
    const due = Math.max(0, total - paid);
    const db = findDeliveryBoy(o.deliveryBoyId);
    const stColor = o.status === 'Delivered' ? '#059669' : o.status === 'Confirmed' ? '#2563EB' : o.status === 'Cancelled' ? '#E11D48' : '#D97706';
    return `
      <div style="background:#fff;border-radius:16px;overflow:hidden;border:2px solid #0F172A;font-family:Inter,Arial,sans-serif;color:#0F172A;max-width:440px;margin:0 auto">
        <div style="height:6px;background:linear-gradient(90deg,#FF2E7E 0%,#00B4FF 35%,#FBBF24 70%,#10B981 100%)"></div>
        <div style="background:linear-gradient(135deg,#0F172A 0%,#1D3B8B 100%);color:#fff;padding:16px;text-align:center">
          <div style="display:inline-block;background:#fff;border-radius:10px;padding:4px 12px;margin-bottom:6px;font-weight:900;font-size:18px;letter-spacing:0.3px">
            <span style="color:#AD1D6B">R</span><span style="color:#1D3B8B">P</span><span style="color:#068D3E">S</span> <span style="color:#1D3B8B">A2Z SERVICES</span>
          </div>
          <div style="font-size:11px;color:#CBD5E1">Kamta (Gomti Nagar) &amp; Verma Market (Samesi-Nagram), Lucknow</div>
          <div style="font-size:11px;color:#FCD34D;font-weight:700;margin-top:2px">📞 8765951002 · 9112559641 · Open All Days</div>
        </div>
        <div style="padding:14px 16px;display:flex;justify-content:space-between;align-items:center;background:#F1F5F9;border-bottom:1px solid #CBD5E1;font-size:12px">
          <div><div style="font-size:10px;color:#64748B;font-weight:700;text-transform:uppercase">Order ID</div><strong style="font-size:15px;color:#AD1D6B">${esc(o.id)}</strong></div>
          <div style="text-align:center"><span style="display:inline-block;padding:3px 10px;border-radius:99px;background:${stColor};color:#fff;font-size:10px;font-weight:800">${esc(o.status || 'Pending')}</span></div>
          <div style="text-align:right"><div style="font-size:10px;color:#64748B;font-weight:700;text-transform:uppercase">Date</div><strong>${esc(o.date || '')}</strong></div>
        </div>
        <div style="padding:12px 16px;font-size:12px;border-bottom:1px dashed #CBD5E1">
          <div style="font-weight:800;font-size:13px;color:#0F172A">👤 ${esc(o.customer)}</div>
          <div style="color:#334155;margin-top:2px">📞 ${esc(o.phone || '—')}</div>
          ${o.address ? `<div style="color:#475569;margin-top:2px;font-size:11px">📍 ${esc(o.address)}</div>` : ''}
          ${db ? `<div style="color:#059669;margin-top:2px;font-size:11px;font-weight:700">🛵 Delivery: ${esc(db.name)} (${esc(db.phone)})</div>` : ''}
        </div>
        <div style="padding:12px 16px">
          <table style="width:100%;border-collapse:collapse;font-size:12px">
            <thead>
              <tr style="background:#EFF6FF;color:#1D3B8B"><th style="text-align:left;padding:7px 8px;border-radius:6px 0 0 0">Order Details</th><th style="text-align:center;padding:7px 6px">Qty</th><th style="text-align:right;padding:7px 8px;border-radius:0 6px 0 0">Amount</th></tr>
            </thead>
            <tbody>
              <tr style="border-bottom:1px solid #E2E8F0">
                <td style="padding:9px 8px;font-weight:600">${esc(o.details || o.subItemName || o.categoryName)}</td>
                <td style="padding:9px 6px;text-align:center;font-weight:700">${o.qty || 1}</td>
                <td style="padding:9px 8px;text-align:right;font-weight:800">${inr(total)}</td>
              </tr>
            </tbody>
          </table>
          <div style="margin-top:10px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:12px;padding:10px 12px;font-size:12px">
            <div style="display:flex;justify-content:space-between;margin-bottom:4px"><span style="color:#475569">Total Amount</span><strong>${inr(total)}</strong></div>
            <div style="display:flex;justify-content:space-between;margin-bottom:4px;color:#059669"><span>Paid / Jama (${esc(o.payMode || 'UPI')})</span><strong>${inr(paid)}</strong></div>
            <div style="display:flex;justify-content:space-between;padding-top:6px;border-top:1px dashed #CBD5E1;font-size:15px;font-weight:900;color:${due > 0 ? '#E11D48' : '#059669'}"><span>${due > 0 ? 'Pending / Due' : 'Payment Status'}</span><span>${due > 0 ? inr(due) : 'PAID ✓'}</span></div>
          </div>
          <div style="margin-top:8px;text-align:center;background:#FEF3C7;border:1px solid #F59E0B;border-radius:8px;padding:6px 8px;font-size:11px;font-weight:800;color:#78350F">
            🔐 Order Tracking OTP: ${esc(otp)}
            <div style="margin-top:3px;font-size:9.5px;font-weight:700;color:#1D3B8B;word-break:break-all">Track Status: <a href="${esc(trackUrl)}" style="color:#1D3B8B;text-decoration:underline">${esc(trackUrl)}</a></div>
          </div>
          <div style="margin-top:10px;text-align:center;font-size:10px;color:#64748B">Thank you for shopping with <strong>RPS A2Z SERVICES</strong>! · Any help? Call Helpdesk: 8765951002</div>
        </div>
      </div>`;
  }

  function openBillSnapModal(o) {
    activeBillOrder = o;
    const card = $('billSnapCard');
    if (card) card.innerHTML = buildCustomerInvoiceHTML(o);
    $('billSnapModal')?.classList.remove('hidden');
  }

  function loadHtml2CanvasLazy() {
    if (typeof html2canvas !== 'undefined') return Promise.resolve(true);
    return new Promise((resolve) => {
      const s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js';
      s.onload = () => resolve(typeof html2canvas !== 'undefined');
      s.onerror = () => resolve(false);
      document.head.appendChild(s);
    });
  }

  function printReceipt(o) {
    $('receiptPrintArea').innerHTML = buildCustomerInvoiceHTML(o);
    $('receiptPrintArea').classList.remove('hidden');
    window.print();
    setTimeout(() => $('receiptPrintArea').classList.add('hidden'), 400);
  }

  function exportCSV() {
    if (!orders.length) return toast('No orders to export');
    const headers = ['Order ID', 'Date', 'Customer', 'Phone', 'Branch', 'Operator', 'Delivery Boy', 'Category', 'Details', 'Qty', 'Total', 'Paid', 'Due', 'Pay Mode', 'Status'];
    const rows = orders.map((o) => {
      const due = Math.max(0, (Number(o.total) || 0) - (Number(o.paid) || 0));
      const db = findDeliveryBoy(o.deliveryBoyId);
      return [o.id, o.date, o.customer, o.phone, o.branch, findOperatorLabel(o.operatorId || o.operator), db ? `${db.name} (${db.id})` : 'Unassigned', o.categoryName, o.details, o.qty, o.total, o.paid, due, o.payMode, o.status]
        .map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',');
    });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\uFEFF' + [headers.join(','), ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' }));
    a.download = `RPS_A2Z_Orders_${todayISO()}.csv`;
    a.click();
    toast('Excel CSV downloaded!');
  }

  function downloadDataJs() {
    const content = `window.RPS_CONFIG = ${JSON.stringify(CFG, null, 2)};\n\nwindow.RPS_SERVICES = ${JSON.stringify(SERVICES, null, 2)};\n\nwindow.RPS_SERVICES_KEY = 'rps_services_override_v1';\n\nwindow.RPS_THEME_PRESETS = ${JSON.stringify(THEMES, null, 2)};\n\nwindow.RPS_DEFAULT_SERVICES = JSON.parse(JSON.stringify(window.RPS_SERVICES));\n\nwindow.loadSyncedServices = function () {\n  try {\n    const raw = localStorage.getItem(window.RPS_SERVICES_KEY);\n    if (raw) {\n      const p = JSON.parse(raw);\n      if (Array.isArray(p) && p.length > 0) return p;\n    }\n  } catch {}\n  return JSON.parse(JSON.stringify(window.RPS_DEFAULT_SERVICES));\n};\n\nwindow.saveSyncedServices = function (list) {\n  localStorage.setItem(window.RPS_SERVICES_KEY, JSON.stringify(list));\n  window.RPS_SERVICES = list;\n};\n\nwindow.RPS_SERVICES = window.loadSyncedServices();\n`;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([content], { type: 'application/javascript;charset=utf-8;' }));
    a.download = 'data.js';
    a.click();
    toast('data.js downloaded for GitHub!');
  }

  // ---- Events ----
  document.addEventListener('click', (e) => {
    const navBtn = e.target.closest('.dash-nav-btn[data-tab]');
    if (navBtn) {
      if (navBtn.dataset.tab === 'customers') activeOperatorFilter = 'All';
      return switchTab(navBtn.dataset.tab);
    }
    const goTab = e.target.closest('[data-go-tab]');
    if (goTab) return switchTab(goTab.dataset.goTab);

    const stkInc = e.target.closest('[data-stk-inc]');
    if (stkInc) {
      const s = stock.find((x) => x.id === stkInc.dataset.stkInc);
      if (s) { s.qty = (Number(s.qty) || 0) + 1; save(KEYS.stock, stock); renderStock(); renderDashboard(); }
      return;
    }
    const stkDec = e.target.closest('[data-stk-dec]');
    if (stkDec) {
      const s = stock.find((x) => x.id === stkDec.dataset.stkDec);
      if (s && s.qty > 0) { s.qty -= 1; save(KEYS.stock, stock); renderStock(); renderDashboard(); }
      return;
    }
    const stkDel = e.target.closest('[data-stk-del]');
    if (stkDel) {
      stock = stock.filter((x) => x.id !== stkDel.dataset.stkDel);
      save(KEYS.stock, stock); populateDropdowns(); renderStock(); renderDashboard(); toast('Stock item removed');
      return;
    }
    const selPay = e.target.closest('[data-sel-pay]');
    if (selPay) {
      const p = sellers.find((x) => x.id === selPay.dataset.selPay);
      if (p) { p.paid = (Number(p.price) || 0) + (Number(p.kharcha) || 0); save(KEYS.sellers, sellers); renderAll(); toast('Marked paid!'); }
      return;
    }
    const selDel = e.target.closest('[data-sel-del]');
    if (selDel) {
      sellers = sellers.filter((x) => x.id !== selDel.dataset.selDel);
      save(KEYS.sellers, sellers); renderAll(); toast('Purchase removed');
      return;
    }
    const rentPay = e.target.closest('[data-rent-pay]');
    if (rentPay) {
      const r = rentRecords.find((x) => x.id === rentPay.dataset.rentPay);
      if (r) { r.paid = (Number(r.rent) || 0) + (Number(r.light) || 0); save(KEYS.rent, rentRecords); renderAll(); toast('Rent marked paid!'); }
      return;
    }
    const rentDel = e.target.closest('[data-rent-del]');
    if (rentDel) {
      rentRecords = rentRecords.filter((x) => x.id !== rentDel.dataset.rentDel);
      save(KEYS.rent, rentRecords); renderAll(); toast('Rent entry removed');
      return;
    }
    const delExp = e.target.closest('[data-del-exp]');
    if (delExp) {
      expenses = expenses.filter((x) => x.id !== delExp.dataset.delExp);
      save(KEYS.expenses, expenses); renderAll(); toast('Expense removed');
      return;
    }
    const editOp = e.target.closest('[data-edit-opid]');
    if (editOp) {
      const op = operatorIds.find((x) => x.id === editOp.dataset.editOpid);
      if (op) {
        editingOpId = op.id;
        $('opNewId').value = op.id;
        $('opNewId').disabled = true;
        $('opNewName').value = op.name || '';
        if ($('opNewAadhaar')) $('opNewAadhaar').value = op.aadhaar || '';
        $('opNewPin').value = op.pin || '';
        $('opNewBranch').value = op.branch || 'Kamta, Gomti Nagar';
        $('opFormTitle').textContent = `✏️ Edit Operator — ${op.id}`;
        $('opSubmitBtn').textContent = '✓ Update Operator ID';
        $('opCancelEditBtn').classList.remove('hidden');
      }
      return;
    }
    const delOp = e.target.closest('[data-del-opid]');
    if (delOp) {
      if (operatorIds.length <= 1) return toast('At least 1 Operator ID required');
      operatorIds = operatorIds.filter((x) => x.id !== delOp.dataset.delOpid);
      save(KEYS.operators, operatorIds); populateDropdowns(); renderAdminPanel(); toast('Operator ID removed');
      return;
    }
    const editDb = e.target.closest('[data-edit-dbid]');
    if (editDb) {
      const d = deliveryBoys.find((x) => x.id === editDb.dataset.editDbid);
      if (d) {
        editingDbId = d.id;
        $('dbNewId').value = d.id;
        $('dbNewId').disabled = true;
        $('dbNewName').value = d.name || '';
        $('dbNewPhone').value = d.phone || '';
        if ($('dbNewAadhaar')) $('dbNewAadhaar').value = d.aadhaar || '';
        $('dbNewPin').value = d.pin || '';
        $('dbFormTitle').textContent = `✏️ Edit Delivery Boy — ${d.id}`;
        $('dbSubmitBtn').textContent = '✓ Update Delivery Boy ID';
        $('dbCancelEditBtn').classList.remove('hidden');
      }
      return;
    }
    const delDb = e.target.closest('[data-del-dbid]');
    if (delDb) {
      deliveryBoys = deliveryBoys.filter((x) => x.id !== delDb.dataset.delDbid);
      save(KEYS.delivery, deliveryBoys); populateDropdowns(); renderAdminPanel(); renderCustomers(); toast('Delivery Boy ID removed');
      return;
    }
    const photoBtn = e.target.closest('[data-view-photo]');
    if (photoBtn) {
      const o = orders.find((x) => x.id === photoBtn.dataset.viewPhoto);
      if (o && o.orderPhoto) {
        $('slipModalTitle').textContent = `📸 Order Photo — ${o.id} (${o.customer})`;
        $('slipModalImg').src = o.orderPhoto;
        $('slipModal').classList.remove('hidden');
      }
      return;
    }
    const slipBtn = e.target.closest('[data-view-slip]');
    if (slipBtn) {
      const o = orders.find((x) => x.id === slipBtn.dataset.viewSlip);
      if (o && o.paymentSlip) {
        $('slipModalTitle').textContent = `🧾 Payment Slip — ${o.id} (${o.customer})`;
        $('slipModalImg').src = o.paymentSlip;
        $('slipModal').classList.remove('hidden');
      }
      return;
    }
    const dbPill = e.target.closest('[data-db-pill]');
    if (dbPill) {
      activeDbStatusPill = dbPill.dataset.dbPill;
      document.querySelectorAll('.db-pill').forEach((p) => {
        p.className = p.dataset.dbPill === activeDbStatusPill
          ? 'db-pill px-2 py-1 rounded-full text-[10px] font-bold bg-navy text-white'
          : 'db-pill px-2 py-1 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700';
      });
      renderCustomers();
      return;
    }
    const viewOp = e.target.closest('[data-view-op]');
    if (viewOp) {
      activeOperatorFilter = viewOp.dataset.viewOp;
      switchTab('customers');
      toast(`Filtered: ${findOperatorLabel(activeOperatorFilter)}`);
      return;
    }
    const rmFormPh = e.target.closest('[data-rm-form-photo]');
    if (rmFormPh) {
      pendingCatPhotos.splice(Number(rmFormPh.dataset.rmFormPhoto), 1);
      renderCatFormPreviews();
      return;
    }
    const clrSubPh = e.target.closest('[data-clear-subphoto]');
    if (clrSubPh) {
      const id = clrSubPh.dataset.clearSubphoto;
      const pi = Number(clrSubPh.dataset.photoIdx);
      const imgs = getImgs(itemPhotos[id]);
      imgs.splice(pi, 1);
      if (imgs.length) itemPhotos[id] = imgs;
      else delete itemPhotos[id];
      save(KEYS.itemPhotos, itemPhotos);
      renderAdminPanel();
      toast('Photo removed');
      return;
    }
    const clrCatPh = e.target.closest('[data-clear-catphoto]');
    if (clrCatPh) {
      const p = photoCatalog.find((x) => x.id === clrCatPh.dataset.clearCatphoto);
      if (p) {
        const imgs = getProdImgs(p);
        imgs.splice(Number(clrCatPh.dataset.photoIdx), 1);
        p.images = imgs;
        p.image = imgs[0] || '';
        save(KEYS.catalog, photoCatalog);
        renderAdminPanel();
        toast('Photo removed');
      }
      return;
    }
    const shiftSub = e.target.closest('[data-shift-sub]');
    if (shiftSub) {
      const parent = SERVICES.find((s) => s.id === shiftSub.dataset.parentCat);
      const idx = Number(shiftSub.dataset.subIdx);
      const dir = shiftSub.dataset.shiftSub;
      if (parent && parent.items[idx]) {
        const to = dir === 'up' ? idx - 1 : idx + 1;
        if (to >= 0 && to < parent.items.length) {
          const tmp = parent.items[idx];
          parent.items[idx] = parent.items[to];
          parent.items[to] = tmp;
          window.saveSyncedServices(SERVICES);
          populateDropdowns(); renderAdminPanel();
          toast('Item shifted!');
        }
      }
      return;
    }
    const shiftCatP = e.target.closest('[data-shift-catprod]');
    if (shiftCatP) {
      const idx = Number(shiftCatP.dataset.catIdx);
      const to = shiftCatP.dataset.shiftCatprod === 'up' ? idx - 1 : idx + 1;
      if (photoCatalog[idx] && to >= 0 && to < photoCatalog.length) {
        const tmp = photoCatalog[idx];
        photoCatalog[idx] = photoCatalog[to];
        photoCatalog[to] = tmp;
        save(KEYS.catalog, photoCatalog);
        renderAdminPanel();
        toast('Product shifted!');
      }
      return;
    }
    const saveSubPr = e.target.closest('[data-save-subprice]');
    if (saveSubPr) {
      const catId = saveSubPr.dataset.parentCat;
      const itemId = saveSubPr.dataset.saveSubprice;
      const inp = document.querySelector(`[data-sub-price-in="${itemId}"][data-parent-cat="${catId}"]`);
      const parent = SERVICES.find((s) => s.id === catId);
      const it = parent && parent.items.find((x) => x.id === itemId);
      if (it && inp) {
        let raw = inp.value.trim();
        if (/^\d+(?:\.\d+)?$/.test(raw)) raw = `₹${raw}`;
        it.priceText = raw || 'Custom Quote';
        window.saveSyncedServices(SERVICES);
        populateDropdowns(); renderAdminPanel();
        toast(`✅ Price updated: ${it.nameEn} → ${it.priceText}`);
      }
      return;
    }
    const saveCatPr = e.target.closest('[data-save-catprice]');
    if (saveCatPr) {
      const pid = saveCatPr.dataset.saveCatprice;
      const inp = document.querySelector(`[data-cat-price-in="${pid}"]`);
      const p = photoCatalog.find((x) => x.id === pid);
      if (p && inp) {
        p.price = Math.max(0, Number(inp.value) || 0);
        save(KEYS.catalog, photoCatalog);
        renderAdminPanel();
        toast(`✅ Amount updated: ${p.name} → ${inr(p.price)}`);
      }
      return;
    }
    const editCatP = e.target.closest('[data-edit-catprod]');
    if (editCatP) {
      const p = photoCatalog.find((x) => x.id === editCatP.dataset.editCatprod);
      if (p) {
        editingCatProdId = p.id;
        $('catProdName').value = p.name || '';
        $('catProdCategory').value = p.category || '';
        $('catProdPrice').value = p.price || 0;
        $('catProdMrp').value = p.mrp || 0;
        $('catProdDesc').value = p.desc || '';
        pendingCatPhotos = getProdImgs(p).slice();
        renderCatFormPreviews();
        if ($('catProdSubmitBtn')) $('catProdSubmitBtn').textContent = '✓ Update Catalog Product';
        $('catProdCancelEdit')?.classList.remove('hidden');
        $('catalogForm').scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }
    const delCatProd = e.target.closest('[data-del-catprod]');
    if (delCatProd) {
      photoCatalog = photoCatalog.filter((x) => x.id !== delCatProd.dataset.delCatprod);
      save(KEYS.catalog, photoCatalog);
      renderAdminPanel();
      toast('Catalog product deleted');
      return;
    }
    const editCat = e.target.closest('[data-edit-cat]');
    if (editCat) {
      const c = SERVICES.find((s) => s.id === editCat.dataset.editCat);
      if (c) {
        editingCatId = c.id;
        $('catTitleEn').value = c.titleEn || '';
        $('catTitleHi').value = c.titleHi || '';
        $('catEmoji').value = c.emoji || '✨';
        $('catFormTitle').textContent = `✏️ Edit Category — ${c.titleEn}`;
        $('catSubmitBtn').textContent = '✓ Update Category';
        $('catCancelEditBtn').classList.remove('hidden');
      }
      return;
    }
    const editSub = e.target.closest('[data-edit-sub]');
    if (editSub) {
      const parent = SERVICES.find((s) => s.id === editSub.dataset.parentCat);
      const it = parent && parent.items.find((i) => i.id === editSub.dataset.editSub);
      if (parent && it) {
        editingSubItem = { catId: parent.id, itemId: it.id };
        $('subCatSelect').value = parent.id;
        $('subNameEn').value = it.nameEn || '';
        $('subNameHi').value = it.nameHi || '';
        $('subPrice').value = it.priceText || '';
        $('subTag').value = it.tag || '';
        $('subDesc').value = it.desc || '';
        $('subShowHome').checked = Boolean(it.showOnHome);
        $('subFormTitle').textContent = `✏️ Edit Option — ${it.nameEn}`;
        $('subSubmitBtn').textContent = '✓ Update Option';
        $('subCancelEditBtn').classList.remove('hidden');
      }
      return;
    }
    const appSub = e.target.closest('[data-approve-sub]');
    if (appSub) {
      const subs = load('rps_studio_subscribers_v1', []);
      const sub = subs.find((x) => x.id === appSub.dataset.approveSub);
      if (sub) {
        const key = sub.kind === 'seller' ? 'rps_registered_sellers_v1' : 'rps_customers_auth_v1';
        const list = load(key, []);
        const u = list.find((x) => x.id === sub.userId);
        const months = Math.max(1, Number(sub.planMonths) || 3);
        const base = (u && u.studioExpiry && u.studioExpiry >= todayISO()) ? new Date(u.studioExpiry + 'T00:00:00') : new Date();
        base.setMonth(base.getMonth() + months);
        const expStr = new Date(base.getTime() - base.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
        if (u) {
          u.studioAccess = true; u.studioExpiry = expStr; u.studioMonths = months;
          save(key, list);
        }
        if (sub.kind === 'customer') {
          const cs = load('rps_customer_session_v1', null);
          if (cs && cs.id === sub.userId) { cs.studioAccess = true; cs.studioExpiry = expStr; save('rps_customer_session_v1', cs); }
        }
        sub.status = 'Active';
        sub.approvedExpiry = expStr;
        save('rps_studio_subscribers_v1', subs);
        renderAdminPanel();
        toast(`✅ Approved ${sub.userId} for ${months}M (till ${expStr})`);
      }
      return;
    }
    const delSubReq = e.target.closest('[data-del-subreq]');
    if (delSubReq) {
      save('rps_studio_subscribers_v1', load('rps_studio_subscribers_v1', []).filter((x) => x.id !== delSubReq.dataset.delSubreq));
      renderAdminPanel();
      toast('Subscriber entry removed');
      return;
    }
    const grantSt = e.target.closest('[data-grant-studio]');
    if (grantSt) {
      const cid = grantSt.dataset.grantStudio;
      const kind = grantSt.dataset.studioKind;
      const key = kind === 'seller' ? 'rps_registered_sellers_v1' : 'rps_customers_auth_v1';
      const months = Math.max(1, Number($('adminStudioMonths')?.value) || 3);
      const list = load(key, []);
      const u = list.find((x) => x.id === cid);
      if (u) {
        const base = (u.studioExpiry && u.studioExpiry >= todayISO()) ? new Date(u.studioExpiry + 'T00:00:00') : new Date();
        base.setMonth(base.getMonth() + months);
        const expStr = new Date(base.getTime() - base.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
        u.studioAccess = true;
        u.studioExpiry = expStr;
        u.studioMonths = months;
        save(key, list);
        if (kind === 'customer') {
          const curCSess = load('rps_customer_session_v1', null);
          if (curCSess && curCSess.id === cid) { curCSess.studioAccess = true; curCSess.studioExpiry = expStr; save('rps_customer_session_v1', curCSess); }
        }
        renderAdminPanel();
        toast(`✅ ${cid} assigned +${months} months (Valid till ${expStr})`);
      }
      return;
    }
    const lockSt = e.target.closest('[data-lock-studio]');
    if (lockSt) {
      const cid = lockSt.dataset.lockStudio;
      const kind = lockSt.dataset.studioKind;
      const key = kind === 'seller' ? 'rps_registered_sellers_v1' : 'rps_customers_auth_v1';
      const list = load(key, []);
      const u = list.find((x) => x.id === cid);
      if (u) {
        u.studioAccess = false;
        save(key, list);
        if (kind === 'customer') {
          const curCSess = load('rps_customer_session_v1', null);
          if (curCSess && curCSess.id === cid) { curCSess.studioAccess = false; save('rps_customer_session_v1', curCSess); }
        }
        renderAdminPanel();
        toast(`🔒 ${cid} Studio Access locked`);
      }
      return;
    }
    const delAd = e.target.closest('[data-del-ad]');
    if (delAd) {
      websiteAds = websiteAds.filter((x) => x.id !== delAd.dataset.delAd);
      save(KEYS.ads, websiteAds);
      renderAdminPanel();
      toast('Ad removed');
      return;
    }
    const billSnapBtn = e.target.closest('[data-bill-snap]');
    if (billSnapBtn) {
      const o = orders.find((x) => x.id === billSnapBtn.dataset.billSnap);
      if (o) openBillSnapModal(o);
      return;
    }
    const delCat = e.target.closest('[data-del-cat]');
    if (delCat) {
      if (SERVICES.length <= 1) return toast('At least 1 category required');
      const cat = SERVICES.find((s) => s.id === delCat.dataset.delCat);
      if (!cat || !confirm(`Delete "${cat.titleEn}"?`)) return;
      SERVICES = SERVICES.filter((s) => s.id !== cat.id);
      const allow = loadAllowedSetLocal();
      cat.items.forEach((it) => allow.delete(it.id));
      window.saveSyncedServices(SERVICES);
      save(KEYS.allow, [...allow]);
      populateDropdowns(); renderAdminPanel(); toast(`Deleted ${cat.titleEn}`);
      return;
    }
    const delSub = e.target.closest('[data-del-sub]');
    if (delSub) {
      const parent = SERVICES.find((s) => s.id === delSub.dataset.parentCat);
      if (!parent) return;
      parent.items = parent.items.filter((i) => i.id !== delSub.dataset.delSub);
      const allow = loadAllowedSetLocal();
      allow.delete(delSub.dataset.delSub);
      window.saveSyncedServices(SERVICES);
      save(KEYS.allow, [...allow]);
      populateDropdowns(); renderAdminPanel(); toast('Option removed');
    }
  });

  $('openSidebarBtn').addEventListener('click', openSidebar);
  $('closeSidebarBtn').addEventListener('click', closeSidebar);
  $('sidebarBackdrop').addEventListener('click', closeSidebar);

  $('refreshDataBtn').addEventListener('click', () => {
    const reloadLocal = () => {
      orders = load(KEYS.orders, []);
      expenses = load(KEYS.expenses, []);
      stock = load(KEYS.stock, stock);
      sellers = load(KEYS.sellers, []);
      rentRecords = load(KEYS.rent, []);
      operatorIds = load(KEYS.operators, operatorIds);
      deliveryBoys = load(KEYS.delivery, deliveryBoys);
      regSellers = load(KEYS.regSellers, []);
      photoCatalog = load(KEYS.catalog, []);
      itemPhotos = window.mergeItemPhotos ? window.mergeItemPhotos(load(KEYS.itemPhotos, {})) : load(KEYS.itemPhotos, {});
      SERVICES = window.loadSyncedServices();
      populateDropdowns();
      renderAll();
    };
    const btn = $('refreshDataBtn');
    if (btn) btn.classList.add('animate-pulse');
    reloadLocal();
    toast('⚡ Refreshed! Updating latest orders...');
    setTimeout(() => { if (btn) btn.classList.remove('animate-pulse'); }, 300);
    if (window.RPS_CLOUD?.pullAll) {
      window.RPS_CLOUD.pullAll({ force: true, timeoutMs: 6000 }).then((r) => {
        if (r && r.ok && !r.cached) {
          reloadLocal();
          toast('✅ All data updated!');
        }
      }).catch(() => {});
    }
  });

  $('kpiDueCardBtn').addEventListener('click', () => {
    $('filterDueOnly').checked = true;
    switchTab('customers');
  });

  // Login / Switch ID → Unified login.html
  $('openLoginModalBtn').addEventListener('click', () => {
    window.location.href = 'login.html?next=orders.html';
  });
  $('closeLoginModalBtn').addEventListener('click', () => $('loginModal').classList.add('hidden'));
  $('loginRole').addEventListener('change', () => {
    $('loginIdFields').classList.toggle('hidden', $('loginRole').value === 'admin');
  });
  $('loginIdForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const role = $('loginRole').value;
    if (role === 'admin') {
      session = { role: 'admin', id: 'ADMIN', name: 'Admin' };
    } else if (role === 'operator') {
      const uid = $('loginUserId').value.trim().toUpperCase();
      const pin = $('loginPin').value.trim();
      const found = operatorIds.find((o) => o.id.toUpperCase() === uid && o.pin === pin);
      if (!found) return toast('Invalid Operator ID or PIN');
      session = { role: 'operator', id: found.id, name: found.name };
    } else {
      const uid = $('loginUserId').value.trim().toUpperCase();
      const pin = $('loginPin').value.trim();
      const found = deliveryBoys.find((d) => d.id.toUpperCase() === uid && d.pin === pin);
      if (!found) return toast('Invalid Delivery Boy ID or PIN');
      session = { role: 'delivery', id: found.id, name: found.name };
    }
    save(KEYS.session, session);
    $('loginModal').classList.add('hidden');
    populateDropdowns();
    updateSessionUI();
    switchTab(role === 'delivery' ? 'customers' : 'dashboard');
    toast(`Logged in as ${session.name} (${session.id})`);
  });

  $('logoutAdminBtn').addEventListener('click', () => {
    localStorage.removeItem(KEYS.session);
    window.location.href = 'index.html';
  });

  // Order Form Events (Qty × Rate auto-Total, direct Total override, Live Due & Bachat!)
  $('ordCategory').addEventListener('change', () => populateSubItems());
  $('ordRate')?.addEventListener('input', () => {
    const qty = Math.max(1, Number($('ordQty').value) || 1);
    const rateVal = $('ordRate').value.trim();
    if (rateVal !== '') {
      const rate = Math.max(0, Number(rateVal) || 0);
      $('ordTotal').value = Math.round(qty * rate * 100) / 100;
    }
    updateBalancePreview();
  });
  $('ordQty').addEventListener('input', () => {
    const rateVal = ($('ordRate')?.value || '').trim();
    if (rateVal !== '' && Number(rateVal) > 0) {
      const qty = Math.max(1, Number($('ordQty').value) || 1);
      $('ordTotal').value = Math.round(qty * Number(rateVal) * 100) / 100;
    }
    updateBalancePreview();
  });
  $('ordTotal').addEventListener('input', () => {
    if ($('ordRate')) $('ordRate').value = '';
    updateBalancePreview();
  });
  $('ordPaid').addEventListener('input', updateBalancePreview);
  $('ordKharch')?.addEventListener('input', updateBalancePreview);
  $('cancelEditBtn').addEventListener('click', resetOrderForm);

  $('ordPhotoInput')?.addEventListener('change', async (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    const dataUrl = await compressImageFile(f, 520, 0.72);
    syncOrderPhotoPreview(dataUrl);
  });
  $('ordPhotoClearBtn')?.addEventListener('click', () => {
    if ($('ordPhotoInput')) $('ordPhotoInput').value = '';
    syncOrderPhotoPreview('');
  });

  $('manualOrderForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const catSvc = SERVICES.find((s) => s.id === $('ordCategory').value) || SERVICES[0];
    const subIt = catSvc.items.find((i) => i.id === $('ordSubItem').value) || catSvc.items[0];
    const opId = $('ordOperator').value;
    const opObj = operatorIds.find((o) => o.id === opId);
    const dbId = $('ordDeliveryBoy').value;
    const prev = editingOrderId ? orders.find((o) => o.id === editingOrderId) : null;

    const record = {
      ...(prev || {}),
      id: editingOrderId ? window.ensureRpsOrderId(editingOrderId, orders) : nextOrderId(),
      date: $('ordDate').value || todayISO(),
      orderTime: (prev && prev.orderTime) || new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      deliveryDate: $('ordDeliveryDate').value,
      customer: $('ordCustomer').value.trim(),
      phone: $('ordPhone').value.trim(),
      branch: $('ordBranch').value,
      operatorId: opId,
      operator: opObj ? opObj.name : 'Admin',
      deliveryBoyId: dbId,
      categoryId: catSvc.id,
      categoryName: catSvc.titleEn,
      subItemId: subIt ? subIt.id : '',
      subItemName: subIt ? subIt.nameEn : '',
      address: $('ordAddress').value.trim(),
      details: $('ordDetails').value.trim(),
      qty: Math.max(1, Number($('ordQty').value) || 1),
      rate: Math.max(0, Number($('ordRate')?.value) || 0),
      total: Math.max(0, Number($('ordTotal').value) || 0),
      paid: Math.max(0, Number($('ordPaid').value) || 0),
      kharch: Math.max(0, Number($('ordKharch')?.value) || 0),
      payMode: $('ordPayMode').value,
      status: $('ordStatus').value || 'Pending',
      notes: $('ordNotes').value.trim(),
      deliveryOtp: (prev && prev.deliveryOtp) || String(1000 + Math.floor(Math.random() * 9000)),
      orderPhoto: pendingOrderPhoto
    };

    showLoader(editingOrderId ? 'Updating Order...' : 'Saving Order...', 450, () => {
      if (editingOrderId) {
        const idx = orders.findIndex((o) => o.id === editingOrderId);
        if (idx >= 0) orders[idx] = record;
        toast(`Updated ${record.id}`);
      } else {
        orders.unshift(record);
        toast(`Saved ${record.id}!`);
      }
      save(KEYS.orders, orders);
      resetOrderForm();
      switchTab('customers');
      if (!editingOrderId) openBillSnapModal(record);
    });
  });

  // Table Inline Events (Status & Assign Delivery Boy)
  $('ordersTableBody').addEventListener('change', (e) => {
    const qds = e.target.closest('[data-quick-dbstatus]');
    if (qds) {
      const o = orders.find((x) => x.id === qds.dataset.quickDbstatus);
      if (o) {
        o.deliveryStatus = qds.value;
        if (qds.value === 'Delivered') o.status = 'Delivered';
        save(KEYS.orders, orders); renderAll(); toast(`${o.id} Delivery → ${qds.value}`);
      }
      return;
    }
    const stSel = e.target.closest('[data-quick-status]');
    if (stSel) {
      const o = orders.find((x) => x.id === stSel.dataset.quickStatus);
      if (o) {
        o.status = stSel.value;
        if (stSel.value === 'Confirmed' && !o.confirmedBy) o.confirmedBy = `${session.name || 'Admin'} (${session.id || 'ADMIN'})`;
        o.statusHistory = Array.isArray(o.statusHistory) ? o.statusHistory : [];
        o.statusHistory.push({ status: stSel.value, by: `${session.name || 'Admin'} (${session.id || 'ADMIN'})`, at: new Date().toLocaleString('en-IN') });
        save(KEYS.orders, orders); renderAll(); toast(`${o.id} → ${o.status}`);
      }
      return;
    }
    const dbSel = e.target.closest('[data-assign-db]');
    if (dbSel) {
      const o = orders.find((x) => x.id === dbSel.dataset.assignDb);
      if (o) {
        o.deliveryBoyId = dbSel.value;
        save(KEYS.orders, orders);
        renderAll();
        const db = findDeliveryBoy(o.deliveryBoyId);
        toast(db ? `${o.id} assigned to ${db.name}` : `${o.id} unassigned`);
      }
    }
  });

  $('ordersTableBody').addEventListener('click', (e) => {
    const editBtn = e.target.closest('[data-edit-order]');
    if (editBtn) {
      const o = orders.find((x) => x.id === editBtn.dataset.editOrder);
      if (!o) return;
      editingOrderId = o.id;
      $('ordDate').value = o.date || todayISO();
      $('ordDeliveryDate').value = o.deliveryDate || '';
      $('ordCustomer').value = o.customer || '';
      $('ordPhone').value = o.phone || '';
      $('ordBranch').value = o.branch || 'Kamta, Gomti Nagar';
      $('ordCategory').value = o.categoryId || SERVICES[0].id;
      populateSubItems(o.subItemId);
      if (o.operatorId) $('ordOperator').value = o.operatorId;
      $('ordDeliveryBoy').value = o.deliveryBoyId || '';
      $('ordAddress').value = o.address || '';
      $('ordDetails').value = o.details || '';
      $('ordQty').value = o.qty || 1;
      if ($('ordRate')) $('ordRate').value = o.rate > 0 ? o.rate : '';
      $('ordTotal').value = o.total || 0;
      $('ordPaid').value = o.paid || 0;
      if ($('ordKharch')) $('ordKharch').value = o.kharch || 0;
      $('ordPayMode').value = o.payMode || 'UPI';
      $('ordStatus').value = o.status || 'New';
      $('ordNotes').value = o.notes || '';
      syncOrderPhotoPreview(o.orderPhoto || '');
      $('orderFormTitle').textContent = `Edit Order — ${o.id}`;
      $('formOrderIdBadge').textContent = o.id;
      $('saveOrderBtn').textContent = '✓ Update Order';
      $('cancelEditBtn').classList.remove('hidden');
      updateBalancePreview();
      switchTab('add-order');
      return;
    }
    const confirmBtn = e.target.closest('[data-confirm-order]');
    if (confirmBtn) {
      const o = orders.find((x) => x.id === confirmBtn.dataset.confirmOrder);
      if (o) {
        o.status = 'Confirmed';
        o.confirmedBy = `${session.name || 'Admin'} (${session.id || 'ADMIN'})`;
        o.statusHistory = Array.isArray(o.statusHistory) ? o.statusHistory : [];
        o.statusHistory.push({ status: 'Confirmed', by: o.confirmedBy, at: new Date().toLocaleString('en-IN') });
        save(KEYS.orders, orders);
        renderAll();
        toast(`✅ ${o.id} confirmed by ${o.confirmedBy}`);
      }
      return;
    }
    const delBtn = e.target.closest('[data-del-order]');
    if (delBtn) {
      const id = delBtn.dataset.delOrder;
      if (!confirm(`Delete order ${id}?`)) return;
      orders = orders.filter((x) => x.id !== id);
      save(KEYS.orders, orders); renderAll(); toast(`Deleted ${id}`);
      return;
    }
    const pr = e.target.closest('[data-print-order]');
    if (pr) {
      const o = orders.find((x) => x.id === pr.dataset.printOrder);
      if (o) printReceipt(o);
    }
  });

  ['filterOrderId', 'filterSearch', 'filterMobile', 'filterDateFrom', 'filterDateTo', 'filterPayment', 'filterBranch', 'filterDeliveryBoy', 'filterStatus', 'filterProduct', 'filterDueOnly'].forEach((id) => {
    $(id)?.addEventListener('input', renderCustomers);
    $(id)?.addEventListener('change', renderCustomers);
  });

  $('closeSlipModalBtn')?.addEventListener('click', () => $('slipModal').classList.add('hidden'));

  // Global Live 10-digit Mobile & 12-digit Aadhaar sanitizer
  document.addEventListener('input', (e) => {
    const el = e.target;
    if (!el || !el.dataset || !el.dataset.digits) return;
    const lim = Number(el.dataset.digits);
    const cleaned = el.value.replace(/\D/g, '').slice(0, lim);
    if (el.value !== cleaned) el.value = cleaned;
  });

  // Stock Form
  $('stockSearch').addEventListener('input', renderStock);
  $('stockForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('stkName').value.trim();
    const qty = Math.max(0, Number($('stkQty').value) || 0);
    const min = Math.max(0, Number($('stkMin').value) || 0);
    const unit = $('stkUnit').value.trim() || 'Pcs';
    const rate = Math.max(0, Number($('stkRate').value) || 0);
    showLoader('Saving Stock...', 400, () => {
      const existing = stock.find((s) => s.name.toLowerCase() === name.toLowerCase());
      if (existing) {
        existing.qty = qty; existing.min = min; existing.unit = unit; existing.rate = rate;
      } else {
        stock.unshift({ id: 'STK-' + Date.now(), name, qty, min, unit, rate });
      }
      save(KEYS.stock, stock);
      $('stockForm').reset(); $('stkMin').value = 5; $('stkUnit').value = 'Pcs';
      populateDropdowns(); renderStock(); renderDashboard();
      toast(`Stock saved: ${name}`);
    });
  });

  // Seller Form (Auto-adds to Stock Available if checked!)
  ['selPrice', 'selKharcha', 'selPaid'].forEach((id) => $(id).addEventListener('input', updateSellerDuePreview));
  $('sellerSearch').addEventListener('input', renderSellers);
  $('sellerForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const rec = {
      id: 'SEL-' + Date.now(),
      date: $('selDate').value || todayISO(),
      name: $('selName').value.trim(),
      phone: $('selPhone').value.trim(),
      item: $('selItem').value.trim(),
      qty: Math.max(1, Number($('selQty').value) || 1),
      price: Math.max(0, Number($('selPrice').value) || 0),
      kharcha: Math.max(0, Number($('selKharcha').value) || 0),
      paid: Math.max(0, Number($('selPaid').value) || 0)
    };
    const autoStock = $('selAutoStock').checked;
    showLoader('Saving Purchase...', 450, () => {
      sellers.unshift(rec);
      save(KEYS.sellers, sellers);
      if (autoStock) {
        const unitRate = Math.round((rec.price + rec.kharcha) / rec.qty);
        const existing = stock.find((s) => s.name.toLowerCase() === rec.item.toLowerCase());
        if (existing) {
          existing.qty = (Number(existing.qty) || 0) + rec.qty;
          if (unitRate > 0) existing.rate = unitRate;
        } else {
          stock.unshift({ id: 'STK-' + Date.now(), name: rec.item, qty: rec.qty, min: 3, unit: 'Pcs', rate: unitRate });
        }
        save(KEYS.stock, stock);
      }
      $('sellerForm').reset(); $('selDate').value = todayISO(); $('selQty').value = 1; $('selAutoStock').checked = true;
      updateSellerDuePreview(); populateDropdowns(); renderAll();
      toast(autoStock ? `Purchase saved & +${rec.qty} added to Stock!` : 'Purchase saved!');
    });
  });

  // Shop Rent Form
  $('rentForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const rec = {
      id: 'RNT-' + Date.now(),
      month: $('rentMonth').value || monthISO(),
      branch: $('rentBranch').value,
      rent: Math.max(0, Number($('rentAmount').value) || 0),
      light: Math.max(0, Number($('rentLight').value) || 0),
      paid: Math.max(0, Number($('rentPaid').value) || 0)
    };
    showLoader('Saving Rent...', 400, () => {
      rentRecords.unshift(rec);
      save(KEYS.rent, rentRecords);
      $('rentForm').reset(); $('rentMonth').value = monthISO();
      renderAll();
      toast(`Rent saved for ${rec.branch}`);
    });
  });

  // Expense Form
  $('expenseForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const exp = {
      id: 'EXP-' + Date.now(),
      date: $('expDate').value || todayISO(),
      title: $('expTitle').value.trim(),
      branch: $('expBranch').value,
      amount: Math.max(1, Number($('expAmount').value) || 0)
    };
    showLoader('Saving Expense...', 400, () => {
      expenses.unshift(exp);
      save(KEYS.expenses, expenses);
      $('expenseForm').reset(); $('expDate').value = todayISO();
      renderAll();
      toast(`Expense ${inr(exp.amount)} saved!`);
    });
  });

  // Reset helpers & Create / Edit Operator ID & Delivery Boy ID
  $('opCancelEditBtn')?.addEventListener('click', () => {
    editingOpId = null; $('opNewId').disabled = false; $('createOperatorForm').reset();
    $('opFormTitle').textContent = '🧑‍💼 Create Operator ID (Login Entry Tracking)';
    $('opSubmitBtn').textContent = '+ Create Operator ID'; $('opCancelEditBtn').classList.add('hidden');
  });
  $('dbCancelEditBtn')?.addEventListener('click', () => {
    editingDbId = null; $('dbNewId').disabled = false; $('createDeliveryForm').reset();
    $('dbFormTitle').textContent = '🛵 Create Delivery Boy ID (Order Assign)';
    $('dbSubmitBtn').textContent = '+ Create Delivery Boy ID'; $('dbCancelEditBtn').classList.add('hidden');
  });
  $('catCancelEditBtn')?.addEventListener('click', () => {
    editingCatId = null; $('addCategoryForm').reset(); $('catEmoji').value = '✨';
    $('catFormTitle').textContent = '📂 Service Category * (Add / Edit / Delete)';
    $('catSubmitBtn').textContent = '+ Add Category'; $('catCancelEditBtn').classList.add('hidden');
  });
  $('subCancelEditBtn')?.addEventListener('click', () => {
    editingSubItem = null; $('addSubItemForm').reset(); $('subPrice').value = 'Custom Quote'; $('subTag').value = 'New'; $('subShowHome').checked = true;
    $('subFormTitle').textContent = '🧩 Sub-Service / Option * (Add / Edit / Delete)';
    $('subSubmitBtn').textContent = '+ Add Option'; $('subCancelEditBtn').classList.add('hidden');
  });

  $('createOperatorForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const id = (editingOpId || $('opNewId').value).trim().toUpperCase();
    const name = $('opNewName').value.trim();
    const aadhaar = ($('opNewAadhaar')?.value || '').replace(/\D/g, '').slice(0, 12);
    const pin = $('opNewPin').value.trim();
    const branch = $('opNewBranch').value;
    if (aadhaar && aadhaar.length !== 12) return toast('Aadhaar must be exactly 12 digits');
    if (editingOpId) {
      const idx = operatorIds.findIndex((o) => o.id === editingOpId);
      if (idx >= 0) operatorIds[idx] = { id, name, aadhaar, pin, branch };
      editingOpId = null; $('opNewId').disabled = false;
      $('opFormTitle').textContent = '🧑‍💼 Create Operator ID (Login Entry Tracking)';
      $('opSubmitBtn').textContent = '+ Create Operator ID'; $('opCancelEditBtn').classList.add('hidden');
      toast(`Updated Operator ID: ${id}`);
    } else {
      if (operatorIds.some((o) => o.id.toUpperCase() === id)) return toast('Operator ID already exists!');
      operatorIds.push({ id, name, aadhaar, pin, branch });
      toast(`Created Operator ID: ${id}`);
    }
    save(KEYS.operators, operatorIds);
    $('createOperatorForm').reset();
    populateDropdowns(); renderAdminPanel();
  });

  $('createDeliveryForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const id = (editingDbId || $('dbNewId').value).trim().toUpperCase();
    const name = $('dbNewName').value.trim();
    const phone = $('dbNewPhone').value.replace(/\D/g, '').slice(0, 10);
    const aadhaar = ($('dbNewAadhaar')?.value || '').replace(/\D/g, '').slice(0, 12);
    const pin = $('dbNewPin').value.trim();
    if (phone.length !== 10) return toast('Mobile must be exactly 10 digits');
    if (aadhaar && aadhaar.length !== 12) return toast('Aadhaar must be exactly 12 digits');
    if (editingDbId) {
      const idx = deliveryBoys.findIndex((d) => d.id === editingDbId);
      if (idx >= 0) deliveryBoys[idx] = { id, name, phone, aadhaar, pin };
      editingDbId = null; $('dbNewId').disabled = false;
      $('dbFormTitle').textContent = '🛵 Create Delivery Boy ID (Order Assign)';
      $('dbSubmitBtn').textContent = '+ Create Delivery Boy ID'; $('dbCancelEditBtn').classList.add('hidden');
      toast(`Updated Delivery Boy ID: ${id}`);
    } else {
      if (deliveryBoys.some((d) => d.id.toUpperCase() === id)) return toast('Delivery Boy ID already exists!');
      deliveryBoys.push({ id, name, phone, aadhaar, pin });
      toast(`Created Delivery Boy ID: ${id}`);
    }
    save(KEYS.delivery, deliveryBoys);
    $('createDeliveryForm').reset();
    populateDropdowns(); renderAdminPanel(); renderCustomers();
  });

  // Website Ads Form
  $('adsForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const file = $('adImageInput')?.files?.[0];
    const image = file ? await compressImageFile(file, 600, 0.75) : '';
    websiteAds.unshift({
      id: 'AD-' + Date.now(),
      title: $('adTitle').value.trim(),
      tag: $('adTag').value.trim(),
      subtitle: $('adSubtitle').value.trim(),
      link: $('adLink').value.trim(),
      image
    });
    save(KEYS.ads, websiteAds);
    e.target.reset();
    renderAdminPanel();
    toast('📢 Ad published live on Website!');
  });

  // Bill Snap Modal Actions (Full-Color PNG + WhatsApp Share/Send + PDF Download!)
  $('closeBillSnapBtn')?.addEventListener('click', () => $('billSnapModal').classList.add('hidden'));
  $('btnDownloadBillPdf')?.addEventListener('click', () => {
    if (!activeBillOrder) return;
    $('billSnapModal').classList.add('hidden');
    printReceipt(activeBillOrder);
  });
  $('btnDownloadBillPng')?.addEventListener('click', async () => {
    if (!activeBillOrder) return;
    toast('Generating colorful bill snap...');
    const ok = await loadHtml2CanvasLazy();
    if (!ok) return toast('Snap library load failed — PDF button use karein.');
    const canvas = await html2canvas($('billSnapCard'), { scale: 2, backgroundColor: '#ffffff', useCORS: true });
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `RPS_Bill_${activeBillOrder.id}.png`;
    a.click();
    toast(`✅ Bill Snap downloaded: RPS_Bill_${activeBillOrder.id}.png`);
  });
  $('btnSendBillWa')?.addEventListener('click', async () => {
    if (!activeBillOrder) return;
    const o = activeBillOrder;
    const total = Number(o.total) || 0;
    const paid = Number(o.paid) || 0;
    const due = Math.max(0, total - paid);
    const phone = String(o.phone || '').replace(/\D/g, '').slice(-10);
    const otp = ensureOrderOtp(o);
    const trackUrl = getOrderTrackUrl(o);
    const text = `*RPS A2Z SERVICES — Bill Receipt*\nOrder ID: ${o.id}\nDate: ${o.date}\nCustomer: ${o.customer}\nItem: ${o.details} (Qty ${o.qty || 1})\nTotal: ${inr(total)}\nPaid: ${inr(paid)}\n*Pending Due: ${inr(due)}*\nStatus: ${o.status}\n🔐 Tracking OTP: *${otp}*\n📦 Order Status Check Karein (No Login):\n${trackUrl}\n\nThank you! Helpdesk: 8765951002`;
    // Download colorful PNG first (or direct Web Share with image on mobile!)
    const ok = await loadHtml2CanvasLazy();
    if (ok) {
      try {
        const canvas = await html2canvas($('billSnapCard'), { scale: 2, backgroundColor: '#ffffff', useCORS: true });
        const blob = await new Promise((res) => canvas.toBlob(res, 'image/png'));
        if (blob && navigator.canShare && navigator.canShare({ files: [new File([blob], `RPS_Bill_${o.id}.png`, { type: 'image/png' })] })) {
          await navigator.share({ files: [new File([blob], `RPS_Bill_${o.id}.png`, { type: 'image/png' })], title: `RPS Bill ${o.id}`, text });
          return;
        }
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `RPS_Bill_${o.id}.png`;
        a.click();
      } catch {}
    }
    if (phone.length === 10) window.open(`https://wa.me/91${phone}?text=${encodeURIComponent(text)}`, '_blank');
    else window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
    toast('📸 Snap saved & WhatsApp opened — attach PNG if on PC!');
  });

  // Photo Catalog Form (Up to 4 compressed photos + Add / Edit mode!)
  $('catProdFile')?.addEventListener('change', async (e) => {
    const files = Array.from(e.target.files || []).slice(0, Math.max(0, 4 - pendingCatPhotos.length));
    for (const f of files) {
      const img = await compressImageFile(f, 480, 0.72);
      if (img && pendingCatPhotos.length < 4) pendingCatPhotos.push(img);
    }
    e.target.value = '';
    renderCatFormPreviews();
  });
  $('catProdCancelEdit')?.addEventListener('click', resetCatProdForm);

  $('catalogForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = $('catProdName').value.trim();
    const category = $('catProdCategory').value.trim() || 'Featured';
    const price = Math.max(0, Number($('catProdPrice').value) || 0);
    const mrp = Math.max(0, Number($('catProdMrp').value) || 0);
    const desc = $('catProdDesc').value.trim();

    showLoader(editingCatProdId ? 'Updating Product...' : 'Uploading Product...', 350, () => {
      const imgs = pendingCatPhotos.slice(0, 4);
      if (editingCatProdId) {
        const idx = photoCatalog.findIndex((x) => x.id === editingCatProdId);
        if (idx >= 0) {
          photoCatalog[idx] = { ...photoCatalog[idx], name, category, price, mrp, desc, images: imgs, image: imgs[0] || '' };
        }
        toast(`Updated "${name}"!`);
      } else {
        photoCatalog.unshift({
          id: 'CAT-' + Date.now(),
          name, category, price, mrp, desc,
          images: imgs,
          image: imgs[0] || ''
        });
        toast(`Catalog product "${name}" live on Website!`);
      }
      save(KEYS.catalog, photoCatalog);
      resetCatProdForm();
      renderAdminPanel();
    });
  });

  // Upload up to 4 photos on ANY existing catalog item OR photoCatalog product + Shift between categories!
  document.addEventListener('change', async (e) => {
    const moveSub = e.target.closest('[data-move-sub]');
    if (moveSub && moveSub.value) {
      const fromCat = SERVICES.find((s) => s.id === moveSub.dataset.fromCat);
      const toCat = SERVICES.find((s) => s.id === moveSub.value);
      if (fromCat && toCat) {
        const idx = fromCat.items.findIndex((i) => i.id === moveSub.dataset.moveSub);
        if (idx >= 0) {
          const [item] = fromCat.items.splice(idx, 1);
          toCat.items.push(item);
          window.saveSyncedServices(SERVICES);
          populateDropdowns(); renderAdminPanel();
          toast(`Shifted "${item.nameEn}" → ${toCat.titleEn}`);
        }
      }
      return;
    }
    const moveCatP = e.target.closest('[data-move-catprod]');
    if (moveCatP && moveCatP.value) {
      const p = photoCatalog.find((x) => x.id === moveCatP.dataset.moveCatprod);
      if (p) {
        p.category = moveCatP.value;
        save(KEYS.catalog, photoCatalog);
        renderAdminPanel();
        toast(`Shifted "${p.name}" → ${p.category}`);
      }
      return;
    }
    const subUp = e.target.closest('[data-upload-subphoto]');
    if (subUp && subUp.files && subUp.files.length) {
      const id = subUp.dataset.uploadSubphoto;
      const imgs = getImgs(itemPhotos[id]);
      const files = Array.from(subUp.files).slice(0, Math.max(0, 4 - imgs.length));
      for (const f of files) {
        const img = await compressImageFile(f, 420, 0.65);
        if (img && imgs.length < 4) imgs.push(img);
      }
      itemPhotos[id] = imgs;
      save(KEYS.itemPhotos, itemPhotos);
      renderAdminPanel();
      toast(`Updated photos (${imgs.length}/4)!`);
      return;
    }
    const catUp = e.target.closest('[data-upload-catphoto]');
    if (catUp && catUp.files && catUp.files.length) {
      const id = catUp.dataset.uploadCatphoto;
      const p = photoCatalog.find((x) => x.id === id);
      if (p) {
        const imgs = getProdImgs(p);
        const files = Array.from(catUp.files).slice(0, Math.max(0, 4 - imgs.length));
        for (const f of files) {
          const img = await compressImageFile(f, 420, 0.65);
          if (img && imgs.length < 4) imgs.push(img);
        }
        p.images = imgs;
        p.image = imgs[0] || '';
        save(KEYS.catalog, photoCatalog);
        renderAdminPanel();
        toast(`Updated ${p.name} photos (${imgs.length}/4)!`);
      }
    }
  });

  // Press Enter inside inline catalog/sub-item price boxes to save immediately!
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    const subIn = e.target.closest('[data-sub-price-in]');
    if (subIn) {
      e.preventDefault();
      document.querySelector(`[data-save-subprice="${subIn.dataset.subPriceIn}"][data-parent-cat="${subIn.dataset.parentCat}"]`)?.click();
      return;
    }
    const catIn = e.target.closest('[data-cat-price-in]');
    if (catIn) {
      e.preventDefault();
      document.querySelector(`[data-save-catprice="${catIn.dataset.catPriceIn}"]`)?.click();
    }
  });

  // Upload / Clear Payment QR Code (shown on Customer Online Payment popup)
  $('setQrFile')?.addEventListener('change', async (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    const qrUrl = await compressImageFile(f, 520, 0.85);
    if (qrUrl) {
      siteSettings.paymentQr = qrUrl;
      save(KEYS.siteSettings, siteSettings);
      renderAdminPanel();
      toast('Payment QR Code live on Customer Checkout!');
    }
  });
  $('setQrClearBtn')?.addEventListener('click', () => {
    siteSettings.paymentQr = '';
    save(KEYS.siteSettings, siteSettings);
    renderAdminPanel();
    toast('Payment QR removed');
  });

  $('adminNotifBellBtn')?.addEventListener('click', () => {
    $('filterStatus').value = 'Pending';
    switchTab('customers');
    toast('Showing Pending Orders waiting confirmation');
  });
  window.addEventListener('storage', (e) => {
    if (e.key === KEYS.orders) { orders = load(KEYS.orders, []); renderAll(); }
  });

  // Live Website Hero, Offer Banner & Happy New Year 2027 Editor (+ Admin PIN update)
  $('siteSettingsForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    siteSettings = {
      ...siteSettings,
      headline: $('setHeadline').value.trim(),
      subtext: $('setSubtext').value.trim(),
      offerText: ($('setOfferText')?.value || '').trim(),
      nyShow: Boolean($('setNyShow')?.checked),
      nyHidden: !Boolean($('setNyShow')?.checked),
      nyTitle: ($('setNyTitle')?.value || '').trim(),
      nyText: ($('setNyText')?.value || '').trim()
    };
    save(KEYS.siteSettings, siteSettings);
    const newPin = ($('setAdminPin')?.value || '').trim();
    if (newPin.length >= 4) {
      const cred = load(KEYS.adminCreds, { id: 'ADMIN', pin: '1234' });
      cred.pin = newPin;
      save(KEYS.adminCreds, cred);
      $('setAdminPin').value = '';
      toast('Website settings & Admin PIN updated!');
    } else {
      toast('Website heading & offer banner updated!');
    }
  });

  // Admin Category & Sub-Service Add / Edit
  $('subCatSelect').addEventListener('change', renderAdminPanel);
  $('addCategoryForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const titleEn = $('catTitleEn').value.trim();
    const titleHi = $('catTitleHi').value.trim();
    const emoji = $('catEmoji').value.trim() || '✨';
    const theme = THEMES[$('catColor').value] || THEMES.indigo;
    if (editingCatId) {
      const cat = SERVICES.find((s) => s.id === editingCatId);
      if (cat) { cat.titleEn = titleEn; cat.titleHi = titleHi; cat.emoji = emoji; cat.theme = theme; cat.shortNav = titleEn.slice(0, 14); }
      editingCatId = null;
      $('catFormTitle').textContent = '📂 Service Category * (Add / Edit / Delete)';
      $('catSubmitBtn').textContent = '+ Add Category'; $('catCancelEditBtn').classList.add('hidden');
      toast(`Updated Category: ${titleEn}`);
    } else {
      let id = slug(titleEn);
      if (SERVICES.some((s) => s.id === id)) id += '-' + Date.now().toString().slice(-3);
      SERVICES.push({
        id, page: 'index.html#catalog',
        shortNav: titleEn.length > 14 ? titleEn.slice(0, 14) : titleEn,
        emoji, titleEn, titleHi, tagline: `${titleEn} / ${titleHi}`,
        heroSubtitle: `${titleEn} (${titleHi}) services at RPS A2Z SERVICES Lucknow.`,
        ctaLabel: `Open ${titleEn} Page →`, theme, iconSvg: `<span class="text-2xl">${esc(emoji)}</span>`, items: []
      });
      toast(`Added Category: ${titleEn}`);
    }
    window.saveSyncedServices(SERVICES);
    $('addCategoryForm').reset(); $('catEmoji').value = '✨';
    populateDropdowns(); renderAdminPanel();
  });

  $('addSubItemForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const parentId = $('subCatSelect').value;
    const parent = SERVICES.find((s) => s.id === parentId);
    if (!parent) return;
    const nameEn = $('subNameEn').value.trim();
    const nameHi = $('subNameHi').value.trim();
    let priceText = $('subPrice').value.trim() || 'Custom Quote';
    if (/^\d+(?:\.\d+)?$/.test(priceText)) priceText = `₹${priceText}`;
    const tag = $('subTag').value.trim() || 'New';
    const desc = $('subDesc').value.trim() || `${nameEn} / ${nameHi} — RPS A2Z SERVICES.`;
    const showOnHome = $('subShowHome').checked;
    if (editingSubItem) {
      const oldP = SERVICES.find((s) => s.id === editingSubItem.catId);
      const it = oldP && oldP.items.find((i) => i.id === editingSubItem.itemId);
      if (it) {
        Object.assign(it, { shortLabel: nameEn.slice(0, 18), nameEn, nameHi, priceText, desc, tag, showOnHome });
        if (oldP.id !== parent.id) {
          oldP.items = oldP.items.filter((i) => i.id !== it.id);
          parent.items.push(it);
        }
      }
      editingSubItem = null;
      $('subFormTitle').textContent = '🧩 Sub-Service / Option * (Add / Edit / Delete)';
      $('subSubmitBtn').textContent = '+ Add Option'; $('subCancelEditBtn').classList.add('hidden');
      toast(`Updated Option: ${nameEn}`);
    } else {
      const id = `${parent.id.slice(0, 3)}-${slug(nameEn)}-${Date.now().toString().slice(-3)}`;
      parent.items.push({ id, shortLabel: nameEn.slice(0, 18), nameEn, nameHi, priceText, desc, tag, showOnHome });
      if (showOnHome) {
        const allow = loadAllowedSetLocal(); allow.add(id); save(KEYS.allow, [...allow]);
      }
      toast(`Added Option: ${nameEn}`);
    }
    window.saveSyncedServices(SERVICES);
    $('addSubItemForm').reset(); $('subPrice').value = 'Custom Quote'; $('subTag').value = 'New'; $('subShowHome').checked = true; $('subCatSelect').value = parentId;
    populateDropdowns(); renderAdminPanel();
  });

  // Exports & Imports (Backup/Import JSON buttons removed per user request)
  $('exportCsvBtn')?.addEventListener('click', exportCSV);
  $('downloadDataJsBtn')?.addEventListener('click', downloadDataJs);
  $('exportJsonBtn')?.addEventListener('click', () => {});
  function loadXlsxLazy() {
    if (typeof XLSX !== 'undefined') return Promise.resolve(true);
    return new Promise((resolve) => {
      const s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js';
      s.onload = () => resolve(typeof XLSX !== 'undefined');
      s.onerror = () => resolve(false);
      document.head.appendChild(s);
    });
  }

  // Excel / CSV Upload (.xlsx, .xls, .csv) -> Normalizes ALL Order IDs with RPS- prefix & syncs to Google Drive!
  $('uploadExcelInput')?.addEventListener('change', async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    toast('Loading Excel reader...');
    const okLib = await loadXlsxLazy();
    if (!okLib) {
      toast('Excel library load nahi hui — internet check karein.');
      e.target.value = '';
      return;
    }
    const r = new FileReader();
    r.onload = () => {
      try {
        const wb = XLSX.read(new Uint8Array(r.result), { type: 'array' });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json(ws, { defval: '' });
        if (!rows.length) { toast('Excel file empty hai!'); return; }

        const pick = (row, keys) => {
          for (const k of Object.keys(row)) {
            const lk = k.trim().toLowerCase();
            if (keys.some((p) => lk === p || lk.includes(p))) return row[k];
          }
          return '';
        };

        showLoader(`Importing ${rows.length} Excel Rows...`, 500, async () => {
          let added = 0;
          let updated = 0;
          rows.forEach((row) => {
            const rawId = pick(row, ['order id', 'orderid', 'order_id', 'id']);
            const customer = String(pick(row, ['customer', 'ग्राहक', 'name']) || 'Customer').trim();
            const phone = String(pick(row, ['mobile', 'phone', 'मोबाइल', 'contact']) || '').replace(/\D/g, '').slice(-10);
            const address = String(pick(row, ['address', 'पता', 'location']) || '').trim();
            const details = String(pick(row, ['details', 'work', 'item', 'product', 'कार्य', 'service']) || 'Excel Import').trim();
            const qty = Math.max(1, Number(pick(row, ['qty', 'quantity', 'आर्डर'])) || 1);
            const total = Math.max(0, Number(String(pick(row, ['total', 'amount', 'कुल']) || 0).replace(/[^0-9.]/g, '')) || 0);
            const paid = Math.max(0, Number(String(pick(row, ['paid', 'deposit', 'जमा']) || 0).replace(/[^0-9.]/g, '')) || 0);
            const kharch = Math.max(0, Number(String(pick(row, ['kharch', 'expense', 'खर्च']) || 0).replace(/[^0-9.]/g, '')) || 0);
            const dateVal = String(pick(row, ['date', 'समय']) || todayISO()).slice(0, 10);
            const status = String(pick(row, ['status']) || 'Pending').trim() || 'Pending';
            const operator = String(pick(row, ['operator']) || session.name || 'Admin').trim();
            const notes = String(pick(row, ['remark', 'notes', 'note']) || '').trim();

            const id = window.ensureRpsOrderId(rawId, orders);
            const existingIdx = orders.findIndex((o) => String(o.id).toUpperCase() === id.toUpperCase());
            const rec = {
              id, date: /^\d{4}-\d{2}-\d{2}$/.test(dateVal) ? dateVal : todayISO(),
              orderTime: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
              source: 'EXCEL',
              customer, phone, address,
              branch: 'Excel Upload',
              operatorId: session.id || 'ADMIN',
              operator,
              deliveryBoyId: '',
              categoryId: 'excel',
              categoryName: details.slice(0, 32),
              details, qty, total, paid, kharch,
              payMode: paid >= total && total > 0 ? 'UPI' : 'Pending',
              status, notes
            };
            if (existingIdx >= 0) {
              orders[existingIdx] = { ...orders[existingIdx], ...rec };
              updated += 1;
            } else {
              orders.unshift(rec);
              added += 1;
            }
          });
          save(KEYS.orders, orders);
          renderAll();
          if (window.RPS_CLOUD) {
            await window.RPS_CLOUD.uploadExcelFile(file, rows.length);
            await window.RPS_CLOUD.pushAll('excel_upload');
          }
          toast(`✅ Excel done! +${added} new, ${updated} updated (All RPS- IDs)`);
        });
      } catch (err) {
        toast('Excel read error — valid .xlsx / .xls / .csv upload karein.');
      }
    };
    r.readAsArrayBuffer(file);
    e.target.value = '';
  });

  $('importJsonInput')?.addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const d = JSON.parse(String(r.result));
        showLoader('Importing Backup...', 500, () => {
          if (Array.isArray(d)) orders = d.map((o) => ({ ...o, id: window.ensureRpsOrderId(o.id, d) }));
          else {
            if (Array.isArray(d.orders)) orders = d.orders.map((o) => ({ ...o, id: window.ensureRpsOrderId(o.id, d.orders) }));
            if (Array.isArray(d.expenses)) expenses = d.expenses;
            if (Array.isArray(d.stock)) stock = d.stock;
            if (Array.isArray(d.sellers)) sellers = d.sellers;
            if (Array.isArray(d.rentRecords)) rentRecords = d.rentRecords;
            if (Array.isArray(d.operatorIds)) operatorIds = d.operatorIds;
            if (Array.isArray(d.deliveryBoys)) deliveryBoys = d.deliveryBoys;
          }
          save(KEYS.orders, orders); save(KEYS.expenses, expenses); save(KEYS.stock, stock);
          save(KEYS.sellers, sellers); save(KEYS.rent, rentRecords);
          save(KEYS.operators, operatorIds); save(KEYS.delivery, deliveryBoys);
          populateDropdowns(); renderAll(); toast('Backup imported!');
        });
      } catch { toast('Invalid JSON file'); }
    };
    r.readAsText(file); e.target.value = '';
  });

  // Init
  $('expDate').value = todayISO();
  $('selDate').value = todayISO();
  $('rentMonth').value = monthISO();
  resetOrderForm();
  const params = new URLSearchParams(window.location.search);
  const tabParam = params.get('tab');
  const itemParam = params.get('item');
  if (itemParam) {
    for (const s of SERVICES) {
      const f = s.items.find((i) => i.id === itemParam);
      if (f) {
        $('ordCategory').value = s.id; populateSubItems(f.id);
        $('ordDetails').value = `${f.nameEn} / ${f.nameHi}`;
        switchTab('add-order');
        break;
      }
    }
  } else if (tabParam && TAB_TITLES[tabParam]) {
    switchTab(tabParam);
  }
  window.addEventListener('rps-cloud-updated', () => {
    orders = load(KEYS.orders, orders);
    expenses = load(KEYS.expenses, expenses);
    stock = load(KEYS.stock, stock);
    sellers = load(KEYS.sellers, sellers);
    rentRecords = load(KEYS.rent, rentRecords);
    operatorIds = load(KEYS.operators, operatorIds);
    deliveryBoys = load(KEYS.delivery, deliveryBoys);
    regSellers = load(KEYS.regSellers, regSellers);
    photoCatalog = load(KEYS.catalog, photoCatalog);
    itemPhotos = window.mergeItemPhotos ? window.mergeItemPhotos(load(KEYS.itemPhotos, {})) : load(KEYS.itemPhotos, itemPhotos);
    SERVICES = window.loadSyncedServices();
    populateDropdowns();
    renderAll();
  });
  renderAll();
})();
