/* Additive Super Admin, Staff/Manager, Payments/UTR, Returns/Refunds,
 * Coupons/Offers, 12 Business Reports & Google Sheets/Drive Settings module.
 * Loaded on orders.html WITHOUT modifying any existing working code! */
(() => {
  const ORD_KEY = 'rps_customer_orders_v1';
  const EXP_KEY = 'rps_shop_expenses_v1';
  const STK_KEY = 'rps_stock_items_v1';
  const SEL_KEY = 'rps_seller_purchases_v1';
  const RNT_KEY = 'rps_shop_rent_v1';
  const RET_KEY = 'rps_returns_requests_v1';
  const CPN_KEY = 'rps_coupons_offers_v1';
  const SUP_KEY = 'rps_customer_support_v1';
  const CLOUD_KEY = 'rps_cloud_settings_v1';

  const load = (k, fb) => { try { const r = localStorage.getItem(k); return r ? JSON.parse(r) : fb; } catch { return fb; } };
  const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));
  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const inr = (n) => '₹' + Math.round(Number(n) || 0).toLocaleString('en-IN');
  const today = () => new Date().toISOString().slice(0, 10);

  const nav = document.querySelector('#dashSidebar nav');
  const main = document.querySelector('main');
  if (!nav || !main) return;

  // 1. Add missing compact KPI strip right below existing 6 KPI cards on Dashboard
  const dashSec = document.getElementById('view-dashboard');
  if (dashSec) {
    const kpiStrip = document.createElement('div');
    kpiStrip.id = 'extraKpiStrip';
    kpiStrip.className = 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2';
    dashSec.insertBefore(kpiStrip, dashSec.children[1]);
  }

  // 2. Append compact colorful sidebar buttons (+ Online Orders & Delivery Portal!)
  const extraNavButtons = [
    { tab: 'online-orders', cls: 'nav-blue', ico: '🌐', label: 'Online Orders' },
    { tab: 'payments', cls: 'nav-cyan', ico: '💳', label: 'Payments & UTR' },
    { tab: 'returns', cls: 'nav-orange', ico: '↩️', label: 'Returns & Refunds' },
    { tab: 'coupons', cls: 'nav-pink', ico: '🎟️', label: 'Coupons & Offers' },
    { tab: 'reports', cls: 'nav-teal', ico: '📈', label: '12 Reports & MIS' },
    { tab: 'cloud', cls: 'nav-indigo', ico: '🔐', label: 'Security & Cloud' }
  ];
  extraNavButtons.forEach((b) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `dash-nav-btn ${b.cls}`;
    btn.dataset.extraTab = b.tab;
    btn.innerHTML = `<span class="nav-ico">${b.ico}</span><span>${b.label}</span>`;
    nav.appendChild(btn);
  });

  // Delivery Boy Dedicated Portal Link
  const dbLink = document.createElement('a');
  dbLink.href = 'delivery.html';
  dbLink.className = 'dash-nav-btn nav-green';
  dbLink.innerHTML = `<span class="nav-ico">🛵</span><span>Delivery Panel ↗</span>`;
  nav.appendChild(dbLink);

  // 3. Create Views HTML
  const viewsWrap = document.createElement('div');
  viewsWrap.innerHTML = `
    <!-- DEDICATED ADMIN ONLINE ORDERS TABLE (Synced live with Customer Login & Delivery Partner!) -->
    <section id="view-online-orders" class="dash-view hidden space-y-3">
      <div class="rounded-xl bg-white border border-slate-200 shadow-sm overflow-hidden">
        <div class="h-1 rainbow-bar"></div>
        <div class="px-3.5 py-2.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 class="font-display font-extrabold text-sm text-navy">🌐 Customer Online Orders (Live Pipeline)</h2>
            <p class="text-[11px] text-slate-500">Yahan status update karne par aapka <strong>Admin ID</strong> record hota hai aur Customer tracker live update hota hai.</p>
          </div>
          <span id="onlineOrdersCount" class="px-2.5 py-0.5 rounded-full bg-sky-50 border border-sky-200 text-sky-700 text-[11px] font-bold">0 online</span>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse min-w-[920px] text-xs">
            <thead><tr class="bg-navy text-white text-[10px] uppercase">
              <th class="px-3 py-2">Order ID / Date</th>
              <th class="px-3 py-2">Customer (ID)</th>
              <th class="px-3 py-2">Product / Qty</th>
              <th class="px-3 py-2">Amount / Slip</th>
              <th class="px-3 py-2">Admin Status Update</th>
              <th class="px-3 py-2">Assign Delivery Partner</th>
              <th class="px-3 py-2">Last Updated By</th>
            </tr></thead>
            <tbody id="onlineOrdersTableBody" class="divide-y divide-slate-200"></tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- PAYMENTS & UTR MANAGEMENT -->
    <section id="view-payments" class="dash-view hidden space-y-3">
      <div class="grid grid-cols-2 md:grid-cols-4 gap-2.5" id="payKpis"></div>
      <div class="rounded-xl bg-white border border-slate-200 shadow-sm overflow-hidden">
        <div class="px-3.5 py-2.5 border-b border-slate-200 flex flex-wrap justify-between items-center gap-2">
          <h2 class="font-display font-extrabold text-sm text-navy">💳 Payment Verification, UTR &amp; Status</h2>
          <span class="text-[11px] text-slate-500">UPI · COD · Online Gateway</span>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse min-w-[780px] text-xs">
            <thead><tr class="bg-navy text-white text-[10px] uppercase">
              <th class="px-3 py-2">Order ID</th><th class="px-3 py-2">Customer</th><th class="px-3 py-2">Mode</th>
              <th class="px-3 py-2">Total / Paid</th><th class="px-3 py-2">UTR / Txn ID</th><th class="px-3 py-2">Status</th><th class="px-3 py-2">Refund</th>
            </tr></thead>
            <tbody id="paymentsTableBody" class="divide-y divide-slate-200"></tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- RETURNS, CANCELLATIONS, REFUNDS & SUPPORT TICKETS -->
    <section id="view-returns" class="dash-view hidden space-y-3">
      <div class="rounded-xl bg-white border border-slate-200 shadow-sm overflow-hidden">
        <div class="px-3.5 py-2.5 border-b border-slate-200"><h2 class="font-display font-extrabold text-sm text-navy">↩️ Return / Replacement / Cancel Requests</h2></div>
        <div id="returnsListBody" class="divide-y divide-slate-200 text-xs"></div>
      </div>
      <div class="rounded-xl bg-white border border-slate-200 shadow-sm overflow-hidden">
        <div class="px-3.5 py-2.5 border-b border-slate-200"><h2 class="font-display font-extrabold text-sm text-navy">🎧 Customer Support Tickets</h2></div>
        <div id="supportTicketsBody" class="divide-y divide-slate-200 text-xs"></div>
      </div>
    </section>

    <!-- COUPONS, BANNERS & OFFERS -->
    <section id="view-coupons" class="dash-view hidden space-y-3">
      <div class="rounded-xl bg-white border border-slate-200 shadow-sm p-3.5">
        <h2 class="font-display font-extrabold text-sm text-navy mb-2">🎟️ Coupon &amp; Offer Management</h2>
        <form id="couponForm" class="grid grid-cols-2 md:grid-cols-5 gap-2">
          <input id="cpnCode" type="text" required placeholder="Code (e.g. RPS10)" class="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold uppercase" />
          <select id="cpnType" class="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"><option value="percent">% Off</option><option value="flat">Flat ₹ Off</option></select>
          <input id="cpnValue" type="number" min="1" required placeholder="Value" class="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold" />
          <input id="cpnMin" type="number" min="0" value="0" placeholder="Min Order ₹" class="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs" />
          <button type="submit" class="px-3 py-1.5 rounded-lg bg-gradient-to-r from-pink-500 to-rose-500 text-white text-xs font-bold">+ Add Coupon</button>
        </form>
        <div id="couponsList" class="mt-3 divide-y divide-slate-200 border border-slate-200 rounded-lg text-xs"></div>
      </div>
    </section>

    <!-- 12 REPORTS & BUSINESS ANALYTICS -->
    <section id="view-reports" class="dash-view hidden space-y-3">
      <div class="rounded-xl bg-white border border-slate-200 shadow-sm p-3.5">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h2 class="font-display font-extrabold text-sm text-navy">📈 12 Business Reports &amp; Analytics</h2>
          <button type="button" id="repExportCsvBtn" class="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold">📥 Download Report CSV</button>
        </div>
        <div id="reportTabs" class="flex flex-wrap gap-1.5 mb-3"></div>
        <div class="overflow-x-auto border border-slate-200 rounded-xl">
          <table class="w-full text-left border-collapse min-w-[600px] text-xs">
            <thead id="reportHead" class="bg-navy text-white text-[10px] uppercase"></thead>
            <tbody id="reportBody" class="divide-y divide-slate-200"></tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- SECURITY, GOOGLE SHEETS DB & DRIVE STORAGE SETTINGS -->
    <section id="view-cloud" class="dash-view hidden space-y-3">
      <div class="grid md:grid-cols-2 gap-3">
        <div class="rounded-xl bg-white border border-slate-200 shadow-sm p-4 space-y-3">
          <div class="flex items-center justify-between gap-2">
            <h2 class="font-display font-extrabold text-sm text-navy">☁️ Google Drive Master Server &amp; Sheets DB</h2>
            <span id="cloudSyncStatusBadge" class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-bold">Setup Needed</span>
          </div>
          <form id="cloudSettingsForm" class="space-y-2 text-xs">
            <div>
              <label class="block text-[10px] font-bold text-slate-600 mb-0.5">Your Google Sheet Link (Data Master DB)</label>
              <div class="flex gap-1.5">
                <input id="clDriveUrl" type="url" value="https://docs.google.com/spreadsheets/d/15EPCSxa59b5yYs4waU7HjpDiKFH_8qXWO50JJZi3J3g/edit" class="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-slate-50" />
                <a href="https://docs.google.com/spreadsheets/d/15EPCSxa59b5yYs4waU7HjpDiKFH_8qXWO50JJZi3J3g/edit" target="_blank" rel="noopener" class="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold whitespace-nowrap">Open Sheet ↗</a>
              </div>
            </div>
            <div>
              <label class="block text-[10px] font-bold text-slate-600 mb-0.5">Google Apps Script Web App URL (Live Auto-Save Endpoint *)</label>
              <input id="clSheetUrl" type="url" placeholder="https://script.google.com/macros/s/.../exec" class="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 font-semibold" />
            </div>
            <div>
              <label class="block text-[10px] font-bold text-slate-600 mb-0.5">Google Drive Folder ID (Optional)</label>
              <input id="clDriveId" type="text" placeholder="Auto-created: RPS_A2Z_DATABASE" class="w-full px-2.5 py-1.5 rounded-lg border border-slate-300" />
            </div>
            <label class="inline-flex items-center gap-1.5 font-bold text-slate-700">
              <input id="clAutoBackup" type="checkbox" checked class="accent-emerald-600" /> Auto-save every Order, Entry &amp; Excel upload to Google Drive
            </label>
            <button type="submit" class="w-full py-2 rounded-lg bg-gradient-to-r from-royal to-indigo-600 text-white font-bold">💾 Save Drive Server Config</button>
          </form>
          <div class="grid grid-cols-3 gap-1.5 pt-1 text-[11px] font-bold">
            <button type="button" id="clPushNowBtn" class="py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white">☁️ Push All</button>
            <button type="button" id="clPullNowBtn" class="py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white">⬇️ Pull Data</button>
            <a href="GoogleAppsScript_Code.gs" download="GoogleAppsScript_Code.gs" class="py-2 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-950 text-center">📄 Code.gs</a>
          </div>
          <button type="button" id="clClearOldDataBtn" class="w-full py-2 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-[11px] font-bold">🧹 Clear Old Test Orders &amp; Users (Start Fresh)</button>
          <div class="rounded-lg bg-amber-50 border border-amber-200 p-2.5 text-[10px] text-amber-950 leading-relaxed space-y-0.5">
            <strong>2-Minute One-Time Setup (Zaroori):</strong>
            <div>1. Upar se <strong>Code.gs</strong> download karein → <strong>script.google.com</strong> par naya project kholkar paste &amp; Save karein.</div>
            <div>2. <strong>Deploy → New deployment → Web app</strong> (Execute as: <em>Me</em>, Access: <em>Anyone</em>).</div>
            <div>3. Jo <strong>/exec URL</strong> mile, upar paste karke Save karein — sabhi orders, entries aur Excel uploads aapke <strong>My Drive → RPS_A2Z_DATABASE</strong> folder mein save honge!</div>
          </div>
        </div>

        <div class="rounded-xl bg-white border border-slate-200 shadow-sm p-4 space-y-2.5">
          <h2 class="font-display font-extrabold text-sm text-navy">🔐 Roles, Permissions &amp; Policies</h2>
          <ul class="space-y-1.5 text-xs text-slate-600">
            <li>👑 <strong>Super Admin:</strong> Full website, products, payments, reports &amp; settings</li>
            <li>🧑‍💼 <strong>Staff / Manager / Operator:</strong> Orders, packing, stock &amp; customer support</li>
            <li>🛵 <strong>Delivery Boy:</strong> <a href="delivery.html" class="text-royal font-bold hover:underline">delivery.html</a> (OTP, proof, Maps, history)</li>
            <li>👤 <strong>Customer:</strong> <a href="customer.html" class="text-royal font-bold hover:underline">customer.html</a> (ID/Pass, slip upload, tracking)</li>
            <li>🏪 <strong>Seller:</strong> <a href="seller-register.html" class="text-royal font-bold hover:underline">seller-register.html</a></li>
          </ul>
          <div class="pt-2 border-t border-slate-100 flex flex-wrap gap-1.5 text-[11px] font-bold">
            <a href="policies.html#about" class="px-2 py-1 rounded bg-slate-100 hover:bg-slate-200">About</a>
            <a href="policies.html#privacy" class="px-2 py-1 rounded bg-slate-100 hover:bg-slate-200">Privacy</a>
            <a href="policies.html#terms" class="px-2 py-1 rounded bg-slate-100 hover:bg-slate-200">Terms</a>
            <a href="policies.html#returns" class="px-2 py-1 rounded bg-slate-100 hover:bg-slate-200">Return Policy</a>
            <a href="policies.html#shipping" class="px-2 py-1 rounded bg-slate-100 hover:bg-slate-200">Shipping</a>
          </div>
        </div>
      </div>
    </section>
  `;
  main.appendChild(viewsWrap);

  const REPORTS = [
    ['daily', 'Daily Sales'], ['monthly', 'Monthly Sales'], ['yearly', 'Yearly Sales'],
    ['product', 'Product Wise'], ['category', 'Category Wise'], ['customer', 'Customer Wise'],
    ['payment', 'Payment Wise'], ['delivery', 'Delivery Boy'], ['cancelled', 'Cancelled Orders'],
    ['returns', 'Return / Refund'], ['stock', 'Stock Report'], ['pnl', 'Profit & Loss']
  ];
  let activeReport = 'daily';
  let lastReportRows = { head: [], rows: [] };

  function renderExtraKPIs() {
    const el = document.getElementById('extraKpiStrip');
    if (!el) return;
    const ords = load(ORD_KEY, []);
    const stk = load(STK_KEY, []);
    const svcs = window.loadSyncedServices ? window.loadSyncedServices() : [];
    const totalProds = svcs.reduce((s, c) => s + (c.items ? c.items.length : 0), 0);
    const t = today();
    const todaysSales = ords.filter((o) => o.date === t && o.status !== 'Cancelled').reduce((s, o) => s + (Number(o.total) || 0), 0);
    const delCnt = ords.filter((o) => o.status === 'Delivered').length;
    const canCnt = ords.filter((o) => o.status === 'Cancelled').length;
    const lowCnt = stk.filter((x) => (Number(x.qty) || 0) <= (Number(x.min) || 0)).length;

    el.innerHTML = [
      ['आज की बिक्री (Today)', inr(todaysSales), 'bg-sky-50 border-sky-200 text-sky-800'],
      ['डिलीवर ऑर्डर', delCnt, 'bg-emerald-50 border-emerald-200 text-emerald-800'],
      ['कैंसिल ऑर्डर', canCnt, 'bg-rose-50 border-rose-200 text-rose-800'],
      ['कुल प्रोडक्ट', totalProds, 'bg-indigo-50 border-indigo-200 text-indigo-800'],
      ['कम स्टॉक (Low)', lowCnt, 'bg-amber-50 border-amber-200 text-amber-800']
    ].map(([lbl, val, cls]) => `<div class="rounded-xl border px-3 py-2 text-center ${cls}"><div class="text-[10px] font-bold">${lbl}</div><div class="font-display font-extrabold text-base">${val}</div></div>`).join('');
  }

  function renderOnlineOrdersTable() {
    const ords = load(ORD_KEY, []).filter((o) => o.source === 'ONLINE' || o.operatorId === 'ONLINE' || Boolean(o.customerId));
    const boys = load('rps_delivery_ids_v1', []);
    document.getElementById('onlineOrdersCount').textContent = `${ords.length} online`;
    const body = document.getElementById('onlineOrdersTableBody');
    if (!ords.length) {
      body.innerHTML = `<tr><td colspan="7" class="p-6 text-center text-slate-500">No customer online orders yet.</td></tr>`;
      return;
    }
    body.innerHTML = ords.map((o) => {
      const hist = Array.isArray(o.statusHistory) && o.statusHistory.length ? o.statusHistory[o.statusHistory.length - 1] : null;
      const due = Math.max(0, (Number(o.total) || 0) - (Number(o.paid) || 0));
      return `<tr class="hover:bg-slate-50 align-top">
        <td class="px-3 py-2 whitespace-nowrap"><strong class="text-royal">${esc(o.id)}</strong><div class="text-[10px] text-slate-500">${esc(o.date)}</div></td>
        <td class="px-3 py-2"><strong class="text-navy">${esc(o.customer)}</strong> <span class="text-[10px] font-bold text-indigo-600">${esc(o.customerId || '')}</span><div class="text-[10px] text-slate-500">📞 ${esc(o.phone)}</div>${(o.mapsUrl || (o.lat && o.lng)) ? `<a href="${esc(o.mapsUrl || `https://www.google.com/maps?q=${o.lat},${o.lng}`)}" target="_blank" rel="noopener" class="inline-block text-[10px] font-bold text-royal hover:underline mt-0.5">📍 Exact Map Pin ↗</a>` : ''}</td>
        <td class="px-3 py-2 max-w-[200px]"><div class="font-semibold text-navy">${esc(o.details)}</div><div class="text-[10px] text-slate-500">Qty: ${o.qty}</div></td>
        <td class="px-3 py-2 whitespace-nowrap"><div><strong>${inr(o.total)}</strong> · Due <span class="${due > 0 ? 'text-rose-600 font-bold' : 'text-emerald-700 font-bold'}">${inr(due)}</span></div><div class="flex flex-wrap gap-1 mt-1">${o.orderPhoto ? `<button type="button" data-view-photo="${esc(o.id)}" class="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200 text-[10px] font-bold">📸 Photo</button>` : ''}${o.paymentSlip ? `<button type="button" data-view-slip="${esc(o.id)}" class="px-2 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-300 text-[10px] font-bold">🧾 View Slip</button>` : (!o.orderPhoto ? `<span class="text-[10px] text-slate-400">No photo</span>` : '')}</div></td>
        <td class="px-3 py-2 whitespace-nowrap">
          <div class="flex flex-col gap-1">
            ${o.status === 'Pending' ? `<button type="button" data-onl-confirm="${esc(o.id)}" class="px-2 py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-extrabold">✅ Confirm Order</button>` : ''}
            <select data-onl-status="${esc(o.id)}" class="px-2 py-1 rounded border border-slate-300 bg-white text-[11px] font-bold">
              ${['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled', 'Returned'].map((s) => `<option ${o.status === s ? 'selected' : ''}>${s}</option>`).join('')}
            </select>
          </div>
        </td>
        <td class="px-3 py-2 whitespace-nowrap">
          <select data-onl-db="${esc(o.id)}" class="px-2 py-1 rounded border border-emerald-200 bg-emerald-50 text-emerald-800 text-[11px] font-bold">
            <option value="">-- Assign Boy --</option>
            ${boys.map((b) => `<option value="${esc(b.id)}" ${o.deliveryBoyId === b.id ? 'selected' : ''}>🛵 ${esc(b.name)} (${esc(b.id)})</option>`).join('')}
          </select>
          ${o.deliveryStatus ? `<div class="text-[10px] font-bold text-indigo-700 mt-0.5">${esc(o.deliveryStatus)}${o.deliveryOtp ? ` · OTP ${esc(o.deliveryOtp)}` : ''}</div>` : ''}
        </td>
        <td class="px-3 py-2 text-[10px] text-slate-600 whitespace-nowrap">${hist ? `<strong>${esc(hist.by)}</strong><div>${esc(hist.at)}</div>` : '—'}</td>
      </tr>`;
    }).join('');
  }

  function renderPayments() {
    const ords = load(ORD_KEY, []);
    const paidSum = ords.filter((o) => o.payStatus === 'Success' || (Number(o.paid) || 0) >= (Number(o.total) || 0)).reduce((s, o) => s + (Number(o.paid) || 0), 0);
    const pendSum = ords.reduce((s, o) => s + Math.max(0, (Number(o.total) || 0) - (Number(o.paid) || 0)), 0);
    const slipCnt = ords.filter((o) => o.paymentSlip).length;
    document.getElementById('payKpis').innerHTML = `
      <div class="hindi-kpi-card kpi-green"><div class="text-[10px]">Verified / Paid</div><div class="font-display font-extrabold text-xl">${inr(paidSum)}</div></div>
      <div class="hindi-kpi-card kpi-amber"><div class="text-[10px]">Pending Amount</div><div class="font-display font-extrabold text-xl">${inr(pendSum)}</div></div>
      <div class="hindi-kpi-card kpi-blue"><div class="text-[10px]">Slips Uploaded</div><div class="font-display font-extrabold text-xl">${slipCnt}</div></div>
      <div class="hindi-kpi-card kpi-purple"><div class="text-[10px]">Total Orders</div><div class="font-display font-extrabold text-xl">${ords.length}</div></div>`;

    document.getElementById('paymentsTableBody').innerHTML = ords.map((o) => {
      const ps = o.payStatus || ((Number(o.paid) || 0) >= (Number(o.total) || 0) && Number(o.total) > 0 ? 'Success' : 'Pending');
      return `<tr class="hover:bg-slate-50">
        <td class="px-3 py-2 font-bold text-royal">${esc(o.id)}</td>
        <td class="px-3 py-2">${esc(o.customer)}</td>
        <td class="px-3 py-2 font-semibold">${esc(o.payMode || 'UPI')}</td>
        <td class="px-3 py-2">${inr(o.total)} / <span class="text-emerald-700 font-bold">${inr(o.paid)}</span></td>
        <td class="px-3 py-2"><input data-utr="${esc(o.id)}" value="${esc(o.utr || '')}" placeholder="UTR / Txn ID" class="px-2 py-1 rounded border border-slate-300 text-[11px] w-28" /></td>
        <td class="px-3 py-2"><select data-pstat="${esc(o.id)}" class="px-2 py-1 rounded border border-slate-300 bg-white text-[11px] font-bold">
          ${['Pending', 'Success', 'Failed'].map((s) => `<option ${ps === s ? 'selected' : ''}>${s}</option>`).join('')}
        </select></td>
        <td class="px-3 py-2"><select data-rstat="${esc(o.id)}" class="px-2 py-1 rounded border border-slate-300 bg-white text-[11px] font-bold">
          ${['None', 'Refund Pending', 'Refunded'].map((s) => `<option ${(o.refundStatus || 'None') === s ? 'selected' : ''}>${s}</option>`).join('')}
        </select></td>
      </tr>`;
    }).join('') || `<tr><td colspan="7" class="p-4 text-center text-slate-500">No payments yet.</td></tr>`;
  }

  function renderReturns() {
    const rets = load(RET_KEY, []);
    document.getElementById('returnsListBody').innerHTML = rets.length
      ? rets.map((r) => `<div class="px-3.5 py-2.5 flex flex-wrap justify-between items-center gap-2">
          <div><strong class="text-royal">${esc(r.orderId)}</strong> · <strong>${esc(r.type)}</strong> by ${esc(r.customer)}<div class="text-[11px] text-slate-500">${esc(r.date)} · Reason: ${esc(r.reason)}</div></div>
          <div class="flex gap-1.5 items-center">
            <select data-ret-st="${esc(r.id)}" class="px-2 py-1 rounded border text-[11px] font-bold bg-white">
              ${['Pending', 'Approved', 'Rejected', 'Refunded'].map((s) => `<option ${r.status === s ? 'selected' : ''}>${s}</option>`).join('')}
            </select>
          </div>
        </div>`).join('')
      : `<div class="p-4 text-center text-slate-500">No return or cancel requests yet.</div>`;

    const sups = load(SUP_KEY, []);
    document.getElementById('supportTicketsBody').innerHTML = sups.length
      ? sups.map((t) => `<div class="px-3.5 py-2.5 flex justify-between items-center gap-2">
          <div><strong>${esc(t.customer)}</strong> (${esc(t.custId)}) · ${esc(t.date)}<div class="text-slate-600">${esc(t.message)}</div></div>
          <span class="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-bold text-[10px]">${esc(t.status)}</span>
        </div>`).join('')
      : `<div class="p-4 text-center text-slate-500">No support tickets yet.</div>`;
  }

  function renderCoupons() {
    const cpns = load(CPN_KEY, [{ code: 'RPS10', type: 'percent', value: 10, min: 499 }]);
    document.getElementById('couponsList').innerHTML = cpns.map((c) => `
      <div class="px-3 py-2 flex justify-between items-center">
        <div><strong class="text-pink-600">${esc(c.code)}</strong> — ${c.type === 'percent' ? c.value + '% Off' : '₹' + c.value + ' Off'} <span class="text-slate-500">(Min ₹${c.min})</span></div>
        <button type="button" data-del-cpn="${esc(c.code)}" class="px-2 py-0.5 rounded bg-rose-50 text-rose-600 text-[10px] font-bold">Del</button>
      </div>`).join('') || `<div class="p-3 text-center text-slate-500">No coupons.</div>`;
  }

  function buildReport(type) {
    const ords = load(ORD_KEY, []);
    const exps = load(EXP_KEY, []);
    const stk = load(STK_KEY, []);
    const rets = load(RET_KEY, []);
    const rnts = load(RNT_KEY, []);
    const sels = load(SEL_KEY, []);

    const groupSum = (arr, keyFn) => {
      const m = new Map();
      arr.forEach((o) => {
        const k = keyFn(o) || 'Other';
        const cur = m.get(k) || [0, 0, 0, 0];
        cur[0] += 1; cur[1] += Number(o.total) || 0; cur[2] += Number(o.paid) || 0; cur[3] += Math.max(0, (Number(o.total) || 0) - (Number(o.paid) || 0));
        m.set(k, cur);
      });
      return [...m.entries()].map(([k, v]) => [k, v[0], inr(v[1]), inr(v[2]), inr(v[3])]);
    };

    if (type === 'daily') return { head: ['Date', 'Orders', 'Sales', 'Received', 'Due'], rows: groupSum(ords, (o) => o.date) };
    if (type === 'monthly') return { head: ['Month', 'Orders', 'Sales', 'Received', 'Due'], rows: groupSum(ords, (o) => String(o.date || '').slice(0, 7)) };
    if (type === 'yearly') return { head: ['Year', 'Orders', 'Sales', 'Received', 'Due'], rows: groupSum(ords, (o) => String(o.date || '').slice(0, 4)) };
    if (type === 'product') return { head: ['Product', 'Orders', 'Sales', 'Received', 'Due'], rows: groupSum(ords, (o) => o.subItemName || o.details) };
    if (type === 'category') return { head: ['Category', 'Orders', 'Sales', 'Received', 'Due'], rows: groupSum(ords, (o) => o.categoryName) };
    if (type === 'customer') return { head: ['Customer', 'Orders', 'Sales', 'Received', 'Due'], rows: groupSum(ords, (o) => `${o.customer} (${o.phone})`) };
    if (type === 'payment') return { head: ['Payment Mode', 'Orders', 'Total', 'Received', 'Due'], rows: groupSum(ords, (o) => o.payMode) };
    if (type === 'delivery') return { head: ['Delivery Boy', 'Assigned', 'Total', 'Received', 'COD Due'], rows: groupSum(ords.filter((o) => o.deliveryBoyId), (o) => o.deliveryBoyId) };
    if (type === 'cancelled') return { head: ['Order ID', 'Date', 'Customer', 'Item', 'Amount'], rows: ords.filter((o) => o.status === 'Cancelled').map((o) => [o.id, o.date, o.customer, o.details, inr(o.total)]) };
    if (type === 'returns') return { head: ['Order ID', 'Date', 'Customer', 'Type', 'Status'], rows: rets.map((r) => [r.orderId, r.date, r.customer, r.type, r.status]) };
    if (type === 'stock') return { head: ['Item', 'Qty', 'Min', 'Rate', 'Value'], rows: stk.map((s) => [s.name, `${s.qty} ${s.unit}`, s.min, inr(s.rate), inr((Number(s.qty) || 0) * (Number(s.rate) || 0))]) };
    const sales = ords.filter((o) => o.status !== 'Cancelled').reduce((s, o) => s + (Number(o.total) || 0), 0);
    const e0 = ords.filter((o) => o.status !== 'Cancelled').reduce((s, o) => s + (Number(o.kharch) || 0), 0);
    const e1 = exps.reduce((s, e) => s + (Number(e.amount) || 0), 0);
    const e2 = rnts.reduce((s, r) => s + (Number(r.rent) || 0) + (Number(r.light) || 0), 0);
    const e3 = sels.reduce((s, p) => s + (Number(p.price) || 0) + (Number(p.kharcha) || 0), 0);
    return {
      head: ['Metric', 'Amount'],
      rows: [['Total Sales (Orders)', inr(sales)], ['Order Kharch (Cost)', inr(e0)], ['Manual Expenses', inr(e1)], ['Shop Rent + Electricity', inr(e2)], ['Seller Purchases', inr(e3)], ['Net Profit / Savings', inr(sales - e0 - e1 - e2 - e3)]]
    };
  }

  function renderReports() {
    document.getElementById('reportTabs').innerHTML = REPORTS.map(([id, lbl]) => `
      <button type="button" data-rep="${id}" class="px-2.5 py-1 rounded-full text-[11px] font-bold ${activeReport === id ? 'bg-navy text-white' : 'bg-slate-100 text-slate-700'}">${lbl}</button>`).join('');
    lastReportRows = buildReport(activeReport);
    document.getElementById('reportHead').innerHTML = `<tr>${lastReportRows.head.map((h) => `<th class="px-3 py-2">${h}</th>`).join('')}</tr>`;
    document.getElementById('reportBody').innerHTML = lastReportRows.rows.length
      ? lastReportRows.rows.map((r) => `<tr class="hover:bg-slate-50">${r.map((c) => `<td class="px-3 py-2">${esc(c)}</td>`).join('')}</tr>`).join('')
      : `<tr><td colspan="${lastReportRows.head.length}" class="p-4 text-center text-slate-500">No data for this report yet.</td></tr>`;
  }

  const DEFAULT_SHEET_WEBAPP = 'https://script.google.com/macros/s/AKfycbzNuhv6woTDPuP-fYH3xIlOtJa0JyvwURSSpHfp4VdtyTM9aEoebo7A4ZHK-duvHQQh_g/exec';
  const DEFAULT_SHEET_LINK = 'https://docs.google.com/spreadsheets/d/15EPCSxa59b5yYs4waU7HjpDiKFH_8qXWO50JJZi3J3g/edit';

  function syncDrivePill() {
    const pill = document.getElementById('driveSyncPill');
    const badge = document.getElementById('cloudSyncStatusBadge');
    const cs = load(CLOUD_KEY, { sheetUrl: DEFAULT_SHEET_WEBAPP, lastSync: '' });
    const effUrl = (cs.sheetUrl || '').trim() || DEFAULT_SHEET_WEBAPP;
    const connected = Boolean(effUrl && /^https:\/\/script\.google\.com\//i.test(effUrl));
    if (pill) {
      pill.textContent = connected ? `☁️ Drive Synced` : '☁️ Drive Setup';
      pill.className = connected
        ? 'hidden md:inline-flex items-center gap-1 px-2 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold'
        : 'hidden md:inline-flex items-center gap-1 px-2 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[10px] font-bold';
    }
    if (badge) {
      badge.textContent = connected ? (cs.lastSync ? `Synced: ${cs.lastSync}` : 'Connected Live') : 'Setup Needed';
      badge.className = connected
        ? 'px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold'
        : 'px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-bold';
    }
  }

  function renderCloud() {
    const cs = load(CLOUD_KEY, { driveUrl: DEFAULT_SHEET_LINK, sheetUrl: DEFAULT_SHEET_WEBAPP, driveId: '', autoSync: true, autoBackup: true });
    const du = document.getElementById('clDriveUrl');
    if (du) du.value = cs.driveUrl || DEFAULT_SHEET_LINK;
    document.getElementById('clSheetUrl').value = cs.sheetUrl || DEFAULT_SHEET_WEBAPP;
    document.getElementById('clDriveId').value = cs.driveId || '';
    document.getElementById('clAutoBackup').checked = cs.autoSync !== false;
    syncDrivePill();
  }

  // Events
  nav.addEventListener('click', (e) => {
    const orig = e.target.closest('.dash-nav-btn[data-tab]');
    if (orig) {
      document.querySelectorAll('.dash-nav-btn[data-extra-tab]').forEach((b) => b.classList.remove('active'));
      if (orig.dataset.tab === 'dashboard') renderExtraKPIs();
      return;
    }
    const eb = e.target.closest('[data-extra-tab]');
    if (!eb) return;
    const t = eb.dataset.extraTab;
    document.querySelectorAll('.dash-view').forEach((v) => v.classList.add('hidden'));
    document.getElementById(`view-${t}`)?.classList.remove('hidden');
    document.querySelectorAll('.dash-nav-btn').forEach((b) => b.classList.remove('active'));
    eb.classList.add('active');
    document.getElementById('activeViewTitle').textContent = eb.textContent.trim();
    if (t === 'online-orders') renderOnlineOrdersTable();
    if (t === 'payments') renderPayments();
    if (t === 'returns') renderReturns();
    if (t === 'coupons') renderCoupons();
    if (t === 'reports') renderReports();
    if (t === 'cloud') renderCloud();
  });

  document.getElementById('onlineOrdersTableBody').addEventListener('click', (e) => {
    const cf = e.target.closest('[data-onl-confirm]');
    if (!cf) return;
    const sess = load('rps_active_session_v1', { id: 'ADMIN', name: 'Admin' });
    const ords = load(ORD_KEY, []);
    const o = ords.find((x) => x.id === cf.dataset.onlConfirm);
    if (o) {
      o.status = 'Confirmed';
      o.confirmedBy = `${sess.name || 'Admin'} (${sess.id || 'ADMIN'})`;
      o.statusHistory = Array.isArray(o.statusHistory) ? o.statusHistory : [];
      o.statusHistory.push({ status: 'Confirmed', by: o.confirmedBy, at: new Date().toLocaleString('en-IN') });
      save(ORD_KEY, ords);
      renderOnlineOrdersTable();
      renderExtraKPIs();
    }
  });

  document.getElementById('onlineOrdersTableBody').addEventListener('change', (e) => {
    const sess = load('rps_active_session_v1', { id: 'ADMIN', name: 'Admin' });
    const ords = load(ORD_KEY, []);
    const stamp = () => new Date().toLocaleString('en-IN');
    const st = e.target.closest('[data-onl-status]');
    const db = e.target.closest('[data-onl-db]');
    if (st) {
      const o = ords.find((x) => x.id === st.dataset.onlStatus);
      if (o) {
        o.status = st.value;
        o.statusHistory = Array.isArray(o.statusHistory) ? o.statusHistory : [];
        o.statusHistory.push({ status: st.value, by: sess.id || 'ADMIN', at: stamp() });
        save(ORD_KEY, ords);
        renderOnlineOrdersTable();
        renderExtraKPIs();
      }
    }
    if (db) {
      const o = ords.find((x) => x.id === db.dataset.onlDb);
      if (o) {
        o.deliveryBoyId = db.value;
        if (db.value) {
          o.deliveryStatus = 'Assigned';
          if (!o.deliveryOtp) o.deliveryOtp = String(1000 + Math.floor(Math.random() * 9000));
        } else {
          o.deliveryStatus = '';
        }
        o.statusHistory = Array.isArray(o.statusHistory) ? o.statusHistory : [];
        o.statusHistory.push({ status: db.value ? `Assigned to ${db.value}` : 'Unassigned', by: sess.id || 'ADMIN', at: stamp() });
        save(ORD_KEY, ords);
        renderOnlineOrdersTable();
      }
    }
  });

  window.addEventListener('storage', (e) => {
    if (e.key === ORD_KEY) { renderExtraKPIs(); renderOnlineOrdersTable(); }
  });

  document.getElementById('paymentsTableBody').addEventListener('change', (e) => {
    const ords = load(ORD_KEY, []);
    const utr = e.target.closest('[data-utr]');
    const ps = e.target.closest('[data-pstat]');
    const rs = e.target.closest('[data-rstat]');
    if (utr) { const o = ords.find((x) => x.id === utr.dataset.utr); if (o) o.utr = utr.value.trim(); }
    if (ps) { const o = ords.find((x) => x.id === ps.dataset.pstat); if (o) o.payStatus = ps.value; }
    if (rs) { const o = ords.find((x) => x.id === rs.dataset.rstat); if (o) o.refundStatus = rs.value; }
    save(ORD_KEY, ords);
    renderPayments();
  });

  document.getElementById('returnsListBody').addEventListener('change', (e) => {
    const sel = e.target.closest('[data-ret-st]'); if (!sel) return;
    const list = load(RET_KEY, []);
    const r = list.find((x) => x.id === sel.dataset.retSt);
    if (r) { r.status = sel.value; save(RET_KEY, list); renderReturns(); }
  });

  document.getElementById('couponForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const list = load(CPN_KEY, []);
    list.unshift({
      code: document.getElementById('cpnCode').value.trim().toUpperCase(),
      type: document.getElementById('cpnType').value,
      value: Number(document.getElementById('cpnValue').value) || 0,
      min: Number(document.getElementById('cpnMin').value) || 0
    });
    save(CPN_KEY, list);
    e.target.reset();
    renderCoupons();
  });

  document.getElementById('couponsList').addEventListener('click', (e) => {
    const b = e.target.closest('[data-del-cpn]'); if (!b) return;
    save(CPN_KEY, load(CPN_KEY, []).filter((c) => c.code !== b.dataset.delCpn));
    renderCoupons();
  });

  document.getElementById('reportTabs').addEventListener('click', (e) => {
    const b = e.target.closest('[data-rep]'); if (!b) return;
    activeReport = b.dataset.rep;
    renderReports();
  });

  document.getElementById('repExportCsvBtn').addEventListener('click', () => {
    const csv = '\uFEFF' + [lastReportRows.head, ...lastReportRows.rows].map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    a.download = `RPS_Report_${activeReport}_${today()}.csv`;
    a.click();
  });

  document.getElementById('cloudSettingsForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const prev = load(CLOUD_KEY, {});
    save(CLOUD_KEY, {
      ...prev,
      driveUrl: (document.getElementById('clDriveUrl')?.value || '').trim() || 'https://drive.google.com/drive/my-drive',
      sheetUrl: document.getElementById('clSheetUrl').value.trim(),
      driveId: document.getElementById('clDriveId').value.trim(),
      autoSync: document.getElementById('clAutoBackup').checked,
      autoBackup: document.getElementById('clAutoBackup').checked
    });
    syncDrivePill();
    alert('Google Drive Server config saved! Ab sabhi orders & Excel uploads auto-sync honge.');
  });

  document.getElementById('clPushNowBtn')?.addEventListener('click', async () => {
    if (!window.RPS_CLOUD) return;
    const res = await window.RPS_CLOUD.pushAll('manual_push');
    syncDrivePill();
    alert(res.ok ? `✅ All data pushed to Google Drive! (${res.lastSync})` : 'Pehle Google Apps Script Web App URL (/exec) paste karke Save karein.');
  });

  document.getElementById('clPullNowBtn')?.addEventListener('click', async () => {
    if (!window.RPS_CLOUD) return;
    const res = await window.RPS_CLOUD.pullAll();
    if (res.ok) {
      alert(res.empty ? 'Google Drive backup abhi empty hai — pehle Push All karein.' : `✅ Pulled ${res.ordersCount} orders from Google Drive! Page reload hoga.`);
      if (!res.empty) window.location.reload();
    } else {
      alert('Pull failed: ' + (res.error || 'Check Web App URL'));
    }
  });

  document.getElementById('clClearOldDataBtn')?.addEventListener('click', async () => {
    if (!confirm('Purane saare test orders, customers, expenses & stock data hata kar fresh start karein?')) return;
    ['rps_customer_orders_v1', 'rps_customers_auth_v1', 'rps_customer_session_v1', 'rps_shop_expenses_v1', 'rps_seller_purchases_v1', 'rps_shop_rent_v1', 'rps_returns_requests_v1', 'rps_customer_support_v1', 'rps_cust_shop_cart_v1'].forEach((k) => localStorage.removeItem(k));
    if (window.RPS_CLOUD) await window.RPS_CLOUD.pushAll('clear_fresh');
    alert('✅ Purana test data hata diya gaya hai! Ab naya order/user add karke Google Sheet check karein.');
    window.location.reload();
  });

  window.addEventListener('rps-drive-synced', syncDrivePill);
  syncDrivePill();

  renderExtraKPIs();
  // Support direct ?tab=online-orders|payments|returns|coupons|reports|cloud
  const extraTab = new URLSearchParams(window.location.search).get('tab');
  if (extraTab && ['online-orders', 'payments', 'returns', 'coupons', 'reports', 'cloud'].includes(extraTab)) {
    const btn = nav.querySelector(`.dash-nav-btn[data-tab="${extraTab}"]`);
    if (btn) btn.click();
  }
})();
