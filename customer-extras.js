/* Additive enhancements for customer.html (preserves all existing working code!) */
(() => {
  const CUST_KEY = 'rps_customers_auth_v1';
  const CSESS_KEY = 'rps_customer_session_v1';
  const ORDERS_KEY = 'rps_customer_orders_v1';
  const ADDR_KEY = 'rps_customer_addresses_v1';
  const WISH_KEY = 'rps_customer_wishlist_v1';
  const REV_KEY = 'rps_customer_reviews_v1';
  const SUP_KEY = 'rps_customer_support_v1';
  const RET_KEY = 'rps_returns_requests_v1';

  const load = (k, fb) => { try { const r = localStorage.getItem(k); return r ? JSON.parse(r) : fb; } catch { return fb; } };
  const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));
  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const getSess = () => load(CSESS_KEY, null);

  // 1. Add Forgot Password link & modal to Login Form
  const loginForm = document.getElementById('custLoginForm');
  if (loginForm) {
    const forgotBtn = document.createElement('button');
    forgotBtn.type = 'button';
    forgotBtn.className = 'w-full text-center text-xs font-bold text-royal hover:underline pt-1';
    forgotBtn.textContent = 'Forgot Password? Reset with Mobile + Aadhaar';
    loginForm.appendChild(forgotBtn);

    const modal = document.createElement('div');
    modal.className = 'hidden fixed inset-0 z-50 bg-navy/70 flex items-center justify-center p-4';
    modal.innerHTML = `
      <div class="w-full max-w-sm bg-white rounded-2xl shadow-2xl overflow-hidden">
        <div class="h-1 rainbow-bar"></div>
        <form id="fpForm" class="p-5 space-y-2.5">
          <div class="flex justify-between items-center">
            <h3 class="font-display font-extrabold text-base text-navy">Reset Password</h3>
            <button type="button" id="fpClose" class="text-xl text-slate-500">&times;</button>
          </div>
          <input id="fpPhone" type="tel" data-digits="10" maxlength="10" minlength="10" required placeholder="Registered 10-digit Mobile" class="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-bold" />
          <input id="fpAadhaar" type="tel" data-digits="12" maxlength="12" minlength="12" required placeholder="Registered 12-digit Aadhaar" class="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-bold" />
          <input id="fpNewPass" type="password" minlength="4" required placeholder="New Password (min 4 chars)" class="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs" />
          <button type="submit" class="w-full py-2 rounded-lg bg-royal text-white text-xs font-bold">Reset Password</button>
          <p id="fpMsg" class="text-center text-xs font-bold"></p>
        </form>
      </div>`;
    document.body.appendChild(modal);

    forgotBtn.addEventListener('click', () => modal.classList.remove('hidden'));
    modal.querySelector('#fpClose').addEventListener('click', () => modal.classList.add('hidden'));
    modal.querySelector('#fpForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const ph = modal.querySelector('#fpPhone').value.replace(/\D/g, '').slice(0, 10);
      const aa = modal.querySelector('#fpAadhaar').value.replace(/\D/g, '').slice(0, 12);
      const np = modal.querySelector('#fpNewPass').value.trim();
      const list = load(CUST_KEY, []);
      const user = list.find((c) => c.phone === ph && c.aadhaar === aa);
      const msg = modal.querySelector('#fpMsg');
      if (!user) {
        msg.className = 'text-center text-xs font-bold text-rose-600';
        msg.textContent = 'Mobile / Aadhaar did not match!';
        return;
      }
      user.pass = np;
      save(CUST_KEY, list);
      msg.className = 'text-center text-xs font-bold text-emerald-700';
      msg.textContent = `Password reset! Login with ${user.id}`;
      setTimeout(() => modal.classList.add('hidden'), 1400);
    });
  }

  // 2. Add Extra Feature Panels inside Logged-in Customer Portal
  const portal = document.getElementById('custPortalSection');
  if (!portal) return;

  const extraNav = document.createElement('div');
  extraNav.className = 'grid md:grid-cols-2 gap-4';
  extraNav.innerHTML = `
    <!-- Profile, Edit Profile & Change Password -->
    <div class="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm space-y-2.5">
      <h3 class="font-display font-extrabold text-base text-navy">👤 My Profile &amp; Change Password</h3>
      <form id="cxProfileForm" class="grid grid-cols-2 gap-2 text-xs">
        <input id="cxName" type="text" placeholder="Full Name" class="px-2.5 py-1.5 rounded-lg border border-slate-300" />
        <input id="cxPhone" type="tel" data-digits="10" maxlength="10" placeholder="Mobile (10)" class="px-2.5 py-1.5 rounded-lg border border-slate-300" />
        <input id="cxAddr" type="text" placeholder="Default Address" class="col-span-2 px-2.5 py-1.5 rounded-lg border border-slate-300" />
        <input id="cxNewPass" type="password" placeholder="New Password (optional)" class="col-span-2 px-2.5 py-1.5 rounded-lg border border-slate-300" />
        <button type="submit" class="col-span-2 py-2 rounded-lg bg-navy text-white font-bold">Save Profile / Password</button>
      </form>
      <div class="pt-2 border-t border-slate-100">
        <h4 class="text-xs font-bold text-slate-700 mb-1.5">📍 Saved Addresses</h4>
        <form id="cxAddrForm" class="flex gap-1.5 mb-2">
          <input id="cxNewAddr" type="text" required placeholder="Add Home / Office address" class="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs" />
          <button type="submit" class="px-3 py-1.5 rounded-lg bg-royal text-white text-xs font-bold">+ Save</button>
        </form>
        <div id="cxAddrList" class="space-y-1 text-xs"></div>
      </div>
    </div>

    <!-- Reviews, Ratings, Return Request & Customer Support -->
    <div class="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm space-y-3">
      <div>
        <h3 class="font-display font-extrabold text-base text-navy mb-2">↩️ Cancel / Return / Replacement Request</h3>
        <form id="cxReturnForm" class="grid grid-cols-2 gap-2 text-xs">
          <input id="cxRetOrderId" type="text" required placeholder="Order ID (e.g. RPS-1003)" class="px-2.5 py-1.5 rounded-lg border border-slate-300 font-bold" />
          <select id="cxRetType" class="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-semibold">
            <option value="Cancel">Cancel Order</option>
            <option value="Return">Return &amp; Refund</option>
            <option value="Replacement">Replacement</option>
          </select>
          <input id="cxRetReason" type="text" required placeholder="Reason (damaged / wrong size / etc.)" class="col-span-2 px-2.5 py-1.5 rounded-lg border border-slate-300" />
          <button type="submit" class="col-span-2 py-2 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 text-white font-bold">Submit Request</button>
        </form>
      </div>

      <div class="pt-2 border-t border-slate-100">
        <h3 class="font-display font-extrabold text-sm text-navy mb-1.5">⭐ My Reviews &amp; Ratings</h3>
        <form id="cxRevForm" class="grid grid-cols-3 gap-1.5 text-xs mb-2">
          <input id="cxRevProd" type="text" required placeholder="Product / Order" class="col-span-2 px-2.5 py-1.5 rounded-lg border border-slate-300" />
          <select id="cxRevStars" class="px-2 py-1.5 rounded-lg border border-slate-300 bg-white font-bold">
            <option value="5">5 ★</option><option value="4">4 ★</option><option value="3">3 ★</option><option value="2">2 ★</option><option value="1">1 ★</option>
          </select>
          <input id="cxRevText" type="text" required placeholder="Write short review..." class="col-span-2 px-2.5 py-1.5 rounded-lg border border-slate-300" />
          <button type="submit" class="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold">Post</button>
        </form>
        <div id="cxRevList" class="space-y-1 max-h-24 overflow-y-auto text-xs"></div>
      </div>

      <div class="pt-2 border-t border-slate-100">
        <h3 class="font-display font-extrabold text-sm text-navy mb-1.5">🎧 Customer Support</h3>
        <form id="cxSupForm" class="flex gap-1.5">
          <input id="cxSupMsg" type="text" required placeholder="Need help with an order?" class="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs" />
          <button type="submit" class="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-bold">Send</button>
        </form>
      </div>
    </div>

    <!-- Wishlist & Quick Invoice Print -->
    <div class="md:col-span-2 rounded-2xl bg-white border border-slate-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
      <div>
        <h3 class="font-display font-extrabold text-sm text-navy">🧾 Download Invoice &amp; Order Timeline</h3>
        <p class="text-[11px] text-slate-500">Apni order ID daalein aur instant printable GST/Shop Invoice nikaalein.</p>
      </div>
      <div class="flex gap-2">
        <input id="cxInvId" type="text" placeholder="Order ID (RPS-1001)" class="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-bold w-40" />
        <button type="button" id="cxInvPrintBtn" class="px-4 py-1.5 rounded-lg bg-navy text-white text-xs font-bold">Download / Print Invoice</button>
        <a href="index.html#featured-products" class="px-3 py-1.5 rounded-lg bg-pink-50 border border-pink-200 text-pink-700 text-xs font-bold">♡ Shop / Wishlist</a>
      </div>
    </div>
  `;
  portal.appendChild(extraNav);

  function refreshExtras() {
    const s = getSess();
    if (!s) return;
    const allC = load(CUST_KEY, []);
    const me = allC.find((c) => c.id === s.id);
    if (me) {
      document.getElementById('cxName').value = me.name || '';
      document.getElementById('cxPhone').value = me.phone || '';
      document.getElementById('cxAddr').value = me.address || '';
    }
    const addrs = load(ADDR_KEY, []).filter((a) => a.custId === s.id);
    document.getElementById('cxAddrList').innerHTML = addrs.length
      ? addrs.map((a) => `<div class="flex justify-between items-center px-2.5 py-1.5 rounded bg-slate-50 border border-slate-200"><span>${esc(a.text)}</span><button type="button" data-del-addr="${esc(a.id)}" class="text-rose-600 font-bold">×</button></div>`).join('')
      : `<p class="text-slate-400">No extra addresses saved.</p>`;

    const revs = load(REV_KEY, []).filter((r) => r.custId === s.id);
    document.getElementById('cxRevList').innerHTML = revs.length
      ? revs.map((r) => `<div class="px-2.5 py-1 rounded bg-emerald-50 border border-emerald-100"><strong>${esc(r.prod)}</strong> · ${'★'.repeat(r.stars)} — ${esc(r.text)}</div>`).join('')
      : `<p class="text-slate-400">No reviews posted yet.</p>`;
  }

  document.getElementById('cxProfileForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const s = getSess(); if (!s) return;
    const allC = load(CUST_KEY, []);
    const me = allC.find((c) => c.id === s.id); if (!me) return;
    me.name = document.getElementById('cxName').value.trim() || me.name;
    const ph = document.getElementById('cxPhone').value.replace(/\D/g, '').slice(0, 10);
    if (ph.length === 10) me.phone = ph;
    me.address = document.getElementById('cxAddr').value.trim();
    const np = document.getElementById('cxNewPass').value.trim();
    if (np.length >= 4) me.pass = np;
    save(CUST_KEY, allC);
    save(CSESS_KEY, { id: me.id, name: me.name, phone: me.phone, address: me.address });
    document.getElementById('cxNewPass').value = '';
    alert('Profile updated!');
  });

  document.getElementById('cxAddrForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const s = getSess(); if (!s) return;
    const list = load(ADDR_KEY, []);
    list.unshift({ id: 'ADR-' + Date.now(), custId: s.id, text: document.getElementById('cxNewAddr').value.trim() });
    save(ADDR_KEY, list);
    e.target.reset();
    refreshExtras();
  });

  document.getElementById('cxAddrList').addEventListener('click', (e) => {
    const b = e.target.closest('[data-del-addr]');
    if (!b) return;
    save(ADDR_KEY, load(ADDR_KEY, []).filter((a) => a.id !== b.dataset.delAddr));
    refreshExtras();
  });

  document.getElementById('cxReturnForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const s = getSess(); if (!s) return;
    const orderId = document.getElementById('cxRetOrderId').value.trim().toUpperCase();
    const type = document.getElementById('cxRetType').value;
    const reason = document.getElementById('cxRetReason').value.trim();
    const rets = load(RET_KEY, []);
    rets.unshift({ id: 'RET-' + Date.now(), date: new Date().toISOString().slice(0, 10), orderId, custId: s.id, customer: s.name, type, reason, status: 'Pending', refundStatus: 'Pending' });
    save(RET_KEY, rets);
    if (type === 'Cancel') {
      const ords = load(ORDERS_KEY, []);
      const o = ords.find((x) => x.id.toUpperCase() === orderId);
      if (o) { o.status = 'Cancelled'; save(ORDERS_KEY, ords); }
    }
    e.target.reset();
    alert(`${type} request submitted for ${orderId}!`);
  });

  document.getElementById('cxRevForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const s = getSess(); if (!s) return;
    const revs = load(REV_KEY, []);
    revs.unshift({ custId: s.id, author: s.name, prod: document.getElementById('cxRevProd').value.trim(), stars: Number(document.getElementById('cxRevStars').value), text: document.getElementById('cxRevText').value.trim() });
    save(REV_KEY, revs);
    e.target.reset();
    refreshExtras();
  });

  document.getElementById('cxSupForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const s = getSess(); if (!s) return;
    const msg = document.getElementById('cxSupMsg').value.trim();
    const list = load(SUP_KEY, []);
    list.unshift({ id: 'SUP-' + Date.now(), date: new Date().toISOString().slice(0, 10), custId: s.id, customer: s.name, message: msg, status: 'Open' });
    save(SUP_KEY, list);
    e.target.reset();
    window.open(`https://wa.me/918765951002?text=${encodeURIComponent(`Support Ticket (${s.id} - ${s.name}): ${msg}`)}`, '_blank', 'noopener');
  });

  document.getElementById('cxInvPrintBtn').addEventListener('click', () => {
    const id = document.getElementById('cxInvId').value.trim().toUpperCase();
    const o = load(ORDERS_KEY, []).find((x) => x.id.toUpperCase() === id);
    if (!o) return alert('Order ID not found!');
    const w = window.open('', '_blank', 'width=480,height=640');
    const due = Math.max(0, (Number(o.total) || 0) - (Number(o.paid) || 0));
    w.document.write(`<html><body style="font-family:Arial,sans-serif;padding:24px">
      <h2>RPS A2Z SERVICES — INVOICE</h2><p>Lucknow | Call/WA: 8765951002</p><hr/>
      <p><b>Order ID:</b> ${esc(o.id)} | <b>Date:</b> ${esc(o.date)}</p>
      <p><b>Customer:</b> ${esc(o.customer)} (${esc(o.phone)})</p>
      <p><b>Item:</b> ${esc(o.details)} × ${o.qty}</p>
      <p><b>Total:</b> ₹${o.total} | <b>Paid:</b> ₹${o.paid} | <b>Due:</b> ₹${due}</p>
      <p><b>Status:</b> ${esc(o.status)}</p>
      <button onclick="window.print()" style="padding:8px 16px;margin-top:12px">Print / Save PDF</button>
    </body></html>`);
    w.document.close();
  });

  refreshExtras();
})();
