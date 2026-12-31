(() => {
  const CFG = window.RPS_CONFIG;
  const SERVICES = window.RPS_SERVICES;
  const CART_KEY = 'rps_inquiry_cart_v2';
  const ALLOW_KEY = 'rps_home_allowed_v1';

  const $ = (id) => document.getElementById(id);

  function escapeHTML(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function waUrl(message) {
    return `https://wa.me/${CFG.waNumber}?text=${encodeURIComponent(message)}`;
  }

  function allItemsFlat() {
    const out = [];
    SERVICES.forEach((svc) => {
      svc.items.forEach((item) => {
        out.push({ ...item, serviceId: svc.id, serviceTitle: svc.titleEn, servicePage: svc.page, serviceTheme: svc.theme });
      });
    });
    return out;
  }

  const ALL_ITEMS = allItemsFlat();
  const ITEM_MAP = new Map(ALL_ITEMS.map((i) => [i.id, i]));

  function loadCart() {
    try {
      const raw = localStorage.getItem(CART_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }

  function getDefaultAllowedIds() {
    return ALL_ITEMS.filter((i) => i.showOnHome).map((i) => i.id);
  }

  function loadAllowedSet() {
    try {
      const raw = localStorage.getItem(ALLOW_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return new Set(parsed);
      }
    } catch {}
    return new Set(getDefaultAllowedIds());
  }

  function saveAllowedSet(set) {
    localStorage.setItem(ALLOW_KEY, JSON.stringify([...set]));
  }

  let cart = loadCart();
  let allowedSet = loadAllowedSet();
  let toastTimer = null;

  function showToast(msg) {
    let el = $('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), 2400);
  }

  function rpsBrandHTML(darkFooter = false) {
    if (darkFooter) {
      return `<strong class="font-extrabold"><span style="color:#F472B6">R</span><span style="color:#60A5FA">P</span><span style="color:#34D399">S</span> <span class="text-white">A2Z SERVICES</span></strong>`;
    }
    return `<span style="color:#AD1D6B">R</span><span style="color:#1D3B8B">P</span><span style="color:#068D3E">S</span> <span style="color:#1D3B8B">A2Z SERVICES</span>`;
  }

  // ---- Shared Shell: Top Bar + Header + Mobile Nav ----
  function renderHeader(activePageId) {
    const mount = $('siteHeader');
    if (!mount) return;

    const navLinks = [
      { id: 'home', label: 'Catalog', href: 'index.html' },
      { id: 'customer', label: 'My Orders', href: 'customer.html?tab=orders' },
      { id: 'delivery', label: 'Delivery', href: 'delivery.html' },
      { id: 'seller-register', label: 'Seller Join', href: 'seller-register.html' },
      { id: 'policies', label: 'Policies', href: 'policies.html' },
      { id: 'orders', label: 'Admin', href: 'orders.html' }
    ];

    const desktopLinks = navLinks
      .map((l) => {
        const active = l.id === activePageId;
        return `<a href="${l.href}" class="whitespace-nowrap shrink-0 px-2 py-1.5 rounded-lg text-[12px] font-bold transition ${
          active
            ? 'bg-royal-light text-royal border border-blue-200'
            : 'text-slate-700 hover:bg-slate-100 hover:text-royal'
        }">${escapeHTML(l.label)}</a>`;
      })
      .join('');

    const mobileLinks = navLinks
      .map((l) => {
        const active = l.id === activePageId;
        return `<a href="${l.href}" class="px-3 py-2 rounded-lg text-sm font-bold ${
          active ? 'bg-royal-light text-royal' : 'text-slate-700 hover:bg-slate-100'
        }">${escapeHTML(l.label)}</a>`;
      })
      .join('');

    mount.innerHTML = `
      <div class="bg-gradient-to-r from-navy via-blue-950 to-navy text-slate-100 text-xs">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-1.5 flex flex-wrap items-center justify-between gap-2">
          <div class="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span class="inline-flex items-center gap-1.5">
              <span class="w-2 h-2 rounded-full bg-emerald-400"></span>
              <strong class="text-white">Open All Days</strong> (रविवार भी खुला है!)
            </span>
            <span class="hidden sm:inline text-slate-500">|</span>
            <span class="text-amber-300 font-medium">⚡ 24-Hr Online Photo Frame Orders</span>
          </div>
          <div class="flex items-center gap-3 font-semibold">
            <a href="tel:+91${CFG.primaryPhone}" class="hover:text-amber-300 transition">📞 ${CFG.primaryPhone}</a>
            <a href="tel:+91${CFG.secondaryPhone}" class="hidden md:inline hover:text-amber-300 transition text-slate-300">📞 ${CFG.secondaryPhone}</a>
          </div>
        </div>
        <div class="h-[3px] rainbow-bar"></div>
      </div>

      <header class="sticky top-0 z-40 glass-nav border-b border-slate-200/90 shadow-sm">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="h-16 flex items-center justify-between gap-3">
            <a href="index.html" class="flex items-center gap-2.5 shrink-0">
              <div class="leading-tight">
                <span class="block font-display font-extrabold text-base sm:text-lg tracking-tight whitespace-nowrap">
                  ${rpsBrandHTML(false)}
                </span>
                <span class="block text-[10px] font-semibold tracking-wider uppercase text-slate-500">
                  Lucknow · ${CFG.website}
                </span>
              </div>
            </a>

            <nav class="hidden xl:flex items-center gap-0.5 min-w-0 flex-1 justify-start overflow-x-auto subnav-scroll px-1" aria-label="Main navigation">
              ${desktopLinks}
            </nav>

            <div class="flex items-center gap-2 shrink-0">
              <button
                type="button"
                id="openInquiryBtn"
                class="relative inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl border-2 border-slate-200 bg-white text-navy text-xs sm:text-sm font-bold hover:border-royal hover:text-royal transition"
                aria-label="Open Inquiry Cart"
              >
                <svg class="w-4 h-4 text-royal" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.3 2.3a1 1 0 00.7 1.7H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"/></svg>
                <span class="hidden sm:inline">Cart</span>
                <span id="navCartCount" class="min-w-[19px] h-[19px] px-1 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 text-white text-[10px] font-bold inline-flex items-center justify-center">0</span>
              </button>

              <a
                href="${waUrl('Hello RPS A2Z SERVICES, I want to inquire about your services.')}"
                target="_blank"
                rel="noopener"
                class="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:brightness-105 text-white text-xs sm:text-sm font-bold shadow-sm transition whitespace-nowrap"
              >
                WhatsApp
              </a>

              <button
                type="button"
                id="mobileMenuBtn"
                class="xl:hidden p-2 rounded-xl border border-slate-200 bg-white text-navy hover:bg-slate-50"
                aria-label="Toggle menu"
              >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16"/></svg>
              </button>
            </div>
          </div>

          <div id="mobileMenu" class="hidden xl:hidden pb-4 pt-2 border-t border-slate-200">
            <div class="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              ${mobileLinks}
            </div>
            <a
              href="${waUrl('Hello RPS A2Z SERVICES, I want to order or inquire.')}"
              target="_blank"
              rel="noopener"
              class="mt-3 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-sm font-bold"
            >
              Order on WhatsApp (${CFG.primaryPhone})
            </a>
          </div>
        </div>
      </header>
    `;
  }

  // ---- Shared Footer + Floating WA + Inquiry Cart Drawer + Toast ----
  function renderFooterAndShell() {
    const footerMount = $('siteFooter');
    if (footerMount) {
      footerMount.innerHTML = `
        <footer class="bg-navy text-slate-300 border-t border-slate-800">
          <div class="h-1 rainbow-bar"></div>
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-8">
            <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-slate-800">
              <div>
                <div class="mb-3">
                  <div class="inline-block rounded-xl bg-white/95 px-3.5 py-2 shadow-sm">
                    <span class="block font-display font-extrabold text-base leading-tight whitespace-nowrap">${rpsBrandHTML(false)}</span>
                    <span class="block text-[11px] font-bold" style="color:#068D3E">Lucknow · UP</span>
                  </div>
                </div>
                <p class="text-sm text-slate-400 leading-relaxed">
                  Printing, Photo Frames, Graphic Designing, Photography &amp; Business Automation under one roof.
                </p>
                <p class="mt-2.5 text-xs text-amber-300 font-semibold">Open all days including Sundays</p>
              </div>

              <div>
                <h4 class="font-display font-bold text-white text-sm uppercase tracking-wider mb-3">Quick Links</h4>
                <ul class="space-y-1.5 text-sm">
                  <li><a href="index.html" class="hover:text-amber-300 transition">🛍️ Product Catalog</a></li>
                  <li><a href="customer.html" class="text-sky-400 hover:text-sky-300 font-semibold transition">👤 Customer Login / Track Orders</a></li>
                  <li><a href="delivery.html" class="text-indigo-300 hover:text-indigo-200 font-semibold transition">🛵 Delivery Boy Portal</a></li>
                  <li><a href="seller-register.html" class="text-emerald-400 hover:text-emerald-300 font-semibold transition">🏪 Seller Registration</a></li>
                  <li><a href="policies.html#about" class="hover:text-amber-300 transition">ℹ️ About / Policies / Privacy</a></li>
                  <li><a href="orders.html" class="text-amber-300 hover:text-amber-200 font-semibold transition">📒 Admin / Orders CRM</a></li>
                </ul>
              </div>

              <div>
                <h4 class="font-display font-bold text-white text-sm uppercase tracking-wider mb-3">Lucknow Branches</h4>
                <ul class="space-y-3 text-sm text-slate-400">
                  ${CFG.branches.map((b) => `<li><strong class="text-white block">${escapeHTML(b.label)}:</strong>${escapeHTML(b.name)}, Lucknow</li>`).join('')}
                </ul>
              </div>

              <div>
                <h4 class="font-display font-bold text-white text-sm uppercase tracking-wider mb-3">Contact Us</h4>
                <ul class="space-y-2 text-sm">
                  <li><a href="tel:+91${CFG.primaryPhone}" class="hover:text-amber-300 transition">📞 Primary: <strong class="text-white">${CFG.primaryPhone}</strong></a></li>
                  <li><a href="tel:+91${CFG.secondaryPhone}" class="hover:text-amber-300 transition">📞 Secondary: <strong class="text-white">${CFG.secondaryPhone}</strong></a></li>
                  <li><a href="${waUrl('Hello RPS A2Z SERVICES!')}" target="_blank" rel="noopener" class="text-emerald-400 hover:text-emerald-300 font-semibold transition">💬 WhatsApp: ${CFG.primaryPhone}</a></li>
                  <li class="text-slate-400 pt-1">🌐 ${CFG.website}</li>
                </ul>
              </div>
            </div>

            <div class="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
              <p>© 2026 ${rpsBrandHTML(true)} | <span class="text-amber-300">${CFG.website}</span></p>
              <p>24-hr online order facility for photo frames · Lucknow, Uttar Pradesh</p>
            </div>
          </div>
        </footer>
      `;
    }

    const extras = document.createElement('div');
    extras.innerHTML = `
      <!-- Inquiry Cart Drawer -->
      <div id="cartBackdrop" class="hidden fixed inset-0 z-50 bg-navy/60"></div>
      <aside id="inquiryDrawer" class="fixed top-0 right-0 z-50 h-full w-full max-w-md bg-white shadow-2xl transform translate-x-full transition-transform duration-200 flex flex-col" aria-label="Inquiry Cart">
        <div class="h-1.5 rainbow-bar"></div>
        <div class="p-5 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 class="font-display font-bold text-xl text-navy">Inquiry Cart</h3>
            <p id="drawerCountLabel" class="text-xs text-slate-500">0 items selected</p>
          </div>
          <button type="button" id="closeDrawerBtn" class="w-9 h-9 rounded-full border border-slate-200 hover:bg-slate-100 text-slate-600 text-xl leading-none flex items-center justify-center" aria-label="Close inquiry cart">&times;</button>
        </div>
        <div id="drawerItems" class="flex-1 overflow-y-auto p-5 space-y-3"></div>
        <div class="p-5 border-t border-slate-200 bg-slate-50 space-y-3">
          <div class="grid gap-2">
            <input id="cartCustomerName" type="text" placeholder="Your Name (optional)" class="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-royal" />
            <select id="cartBranch" class="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-royal">
              <option value="Kamta, Faizabad Road, Gomti Nagar">Pickup/Inquiry: Kamta, Gomti Nagar</option>
              <option value="Verma Market, Samesi - Nagram Road">Pickup/Inquiry: Verma Market, Samesi-Nagram Road</option>
              <option value="Online / Home Delivery">Online / Delivery Inquiry</option>
            </select>
          </div>
          <button type="button" id="sendCartWaBtn" class="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:brightness-105 text-white font-bold text-sm transition">
            Send Inquiry on WhatsApp (${CFG.primaryPhone})
          </button>
          <button type="button" id="clearCartBtn" class="w-full text-xs text-slate-500 hover:text-rose-600 font-semibold py-1">Clear all items</button>
        </div>
      </aside>

      <!-- Floating WhatsApp Button -->
      <a
        href="${waUrl('Hello RPS A2Z SERVICES, I need help with an order.')}"
        target="_blank"
        rel="noopener"
        aria-label="Chat on WhatsApp ${CFG.primaryPhone}"
        class="wa-pulse fixed bottom-4 right-4 z-40 w-12 h-12 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 hover:brightness-105 text-white shadow-xl shadow-emerald-600/35 flex items-center justify-center transition"
      >
        <svg class="w-7 h-7" fill="currentColor" viewBox="0 0 24 24"><path d="M20.52 3.48A11.86 11.86 0 0012.06 0C5.46 0 .1 5.36.1 11.96c0 2.1.55 4.16 1.6 5.97L0 24l6.24-1.64a11.9 11.9 0 005.82 1.48h.01c6.6 0 11.96-5.36 11.96-11.96 0-3.2-1.25-6.2-3.51-8.4zM12.07 21.8h-.01a9.84 9.84 0 01-5.02-1.37l-.36-.21-3.7.97.99-3.6-.23-.37a9.85 9.85 0 01-1.51-5.26C2.23 6.53 6.64 2.12 12.07 2.12c2.63 0 5.1 1.03 6.96 2.89a9.78 9.78 0 012.88 6.96c0 5.43-4.42 9.83-9.84 9.83zm5.4-7.37c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.6.13-.13.3-.35.44-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.08-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.87 1.21 3.07.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.69.63.71.22 1.36.19 1.87.11.57-.08 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35z"/></svg>
      </a>

      <!-- Toast -->
      <div id="toast" class="hidden fixed left-1/2 -translate-x-1/2 bottom-6 z-50 max-w-[calc(100vw-2rem)] text-center px-5 py-2.5 rounded-full bg-navy text-white text-sm font-semibold shadow-xl"></div>
    `;
    document.body.appendChild(extras);
  }

  function updateCartUI() {
    cart = cart.filter((x) => ITEM_MAP.has(x.id));
    const totalQty = cart.reduce((sum, x) => sum + x.qty, 0);
    if ($('navCartCount')) $('navCartCount').textContent = totalQty;
    if ($('drawerCountLabel')) $('drawerCountLabel').textContent = `${totalQty} ${totalQty === 1 ? 'item' : 'items'} selected`;
    if ($('inlineCartCount')) $('inlineCartCount').textContent = `${totalQty} ${totalQty === 1 ? 'item' : 'items'}`;

    const container = $('drawerItems');
    if (!container) return;
    if (cart.length === 0) {
      container.innerHTML = `
        <div class="h-full flex flex-col items-center justify-center text-center py-12 text-slate-500">
          <div class="w-14 h-14 rounded-2xl bg-pink-50 flex items-center justify-center text-2xl mb-3">🛍️</div>
          <p class="font-display font-bold text-navy">Inquiry Cart is empty</p>
          <p class="text-sm mt-1">Kisi bhi service page se items add karke ek saath WhatsApp par order bhejein.</p>
        </div>`;
      return;
    }

    container.innerHTML = cart
      .map((entry) => {
        const item = ITEM_MAP.get(entry.id);
        return `
        <div class="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 flex items-start justify-between gap-3">
          <div>
            <span class="text-[10px] font-bold uppercase tracking-wider text-slate-500">${escapeHTML(item.serviceTitle)}</span>
            <h4 class="font-semibold text-sm text-navy leading-snug">${escapeHTML(item.nameEn)} / ${escapeHTML(item.nameHi)}</h4>
            <p class="text-xs text-royal font-semibold mt-0.5">${escapeHTML(item.priceText)}</p>
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            <button type="button" data-dec="${item.id}" class="w-7 h-7 rounded-lg bg-white border border-slate-300 font-bold text-sm hover:border-royal">−</button>
            <span class="w-6 text-center text-sm font-bold">${entry.qty}</span>
            <button type="button" data-inc="${item.id}" class="w-7 h-7 rounded-lg bg-white border border-slate-300 font-bold text-sm hover:border-royal">+</button>
          </div>
        </div>`;
      })
      .join('');
  }

  function addToCart(id) {
    const item = ITEM_MAP.get(id);
    if (!item) return;
    const found = cart.find((x) => x.id === id);
    if (found) found.qty += 1;
    else cart.push({ id, qty: 1 });
    saveCart(cart);
    updateCartUI();
    showToast(`Added "${item.nameEn}" to Inquiry Cart`);
  }

  function openDrawer() {
    $('cartBackdrop').classList.remove('hidden');
    $('inquiryDrawer').classList.remove('translate-x-full');
    document.body.classList.add('overflow-hidden');
  }

  function closeDrawer() {
    $('cartBackdrop').classList.add('hidden');
    $('inquiryDrawer').classList.add('translate-x-full');
    document.body.classList.remove('overflow-hidden');
  }

  function requireCustomerLogin() {
    try {
      const cs = JSON.parse(localStorage.getItem('rps_customer_session_v1') || 'null');
      if (cs && cs.id) return cs;
    } catch {}
    showToast('Please login / register Customer ID first to order!');
    setTimeout(() => {
      window.location.href = 'customer.html';
    }, 650);
    return null;
  }

  function sendCartToWhatsApp() {
    const cs = requireCustomerLogin();
    if (!cs) return;
    if (cart.length === 0) {
      showToast('Please add at least 1 item to Inquiry Cart');
      openDrawer();
      return;
    }
    const name = $('cartCustomerName').value.trim() || cs.name;
    const branch = $('cartBranch').value;
    const lines = cart.map((entry, idx) => {
      const item = ITEM_MAP.get(entry.id);
      return `${idx + 1}. ${item.nameEn} / ${item.nameHi} (${item.priceText}) — Qty: ${entry.qty}`;
    });
    // Also log into Admin Online Orders table automatically!
    try {
      const ords = JSON.parse(localStorage.getItem('rps_customer_orders_v1') || '[]');
      let maxNum = 1000;
      ords.forEach((o) => { const m = String(o.id || '').match(/(\d+)$/); if (m) maxNum = Math.max(maxNum, Number(m[1])); });
      const newOrder = {
        id: `RPS-${maxNum + 1}`,
        date: new Date().toISOString().slice(0, 10),
        source: 'ONLINE',
        customerId: cs.id,
        customer: name,
        phone: cs.phone || '',
        address: cs.address || branch,
        branch,
        operatorId: 'ONLINE',
        operator: 'Customer Portal',
        deliveryBoyId: '',
        deliveryOtp: String(1000 + Math.floor(Math.random() * 9000)),
        categoryId: 'online',
        categoryName: 'Online Order',
        details: lines.join(' | '),
        qty: cart.reduce((s, x) => s + x.qty, 0),
        total: 0,
        paid: 0,
        kharch: 0,
        payMode: 'UPI',
        status: 'Pending',
        statusHistory: [{ status: 'Pending', by: cs.id, at: new Date().toLocaleString('en-IN') }]
      };
      ords.unshift(newOrder);
      localStorage.setItem('rps_customer_orders_v1', JSON.stringify(ords));
      cart = [];
      saveCart(cart);
      updateCartUI();
      closeDrawer();
      showToast(`Order ${newOrder.id} sent to Admin Online Orders!`);
      setTimeout(() => { window.location.href = 'customer.html'; }, 700);
      return;
    } catch {}
  }

  // ---- Homepage Renderer ----
  function renderHomePage() {
    // 0. Apply Admin-Editable Site Settings (Headline, Tagline, Announcement)
    try {
      const sRaw = localStorage.getItem('rps_site_settings_v1');
      if (sRaw) {
        const s = JSON.parse(sRaw);
        const h1 = document.getElementById('heroHeadlineText');
        const sub = document.getElementById('heroSubText');
        if (h1 && s.headline) h1.innerHTML = escapeHTML(s.headline);
        if (sub && s.subtext) sub.textContent = s.subtext;
      }
    } catch {}

    // 0b. Render Live Photo Product Catalog (added from Admin Panel with Photo Upload!)
    const catGrid = document.getElementById('homePhotoCatalogGrid');
    if (catGrid) {
      let catalog = [];
      try { catalog = JSON.parse(localStorage.getItem('rps_photo_catalog_v1') || '[]'); } catch {}
      const sec = document.getElementById('photoCatalogSection');
      if (sec) sec.classList.toggle('hidden', catalog.length === 0);
      catGrid.innerHTML = catalog.map((p) => `
        <article class="card-lift rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-sm flex flex-col">
          <div class="aspect-square bg-slate-100 overflow-hidden relative">
            ${p.image ? `<img src="${escapeHTML(p.image)}" alt="${escapeHTML(p.name)}" loading="lazy" decoding="async" class="w-full h-full object-cover" />` : `<div class="w-full h-full flex items-center justify-center text-4xl">🛍️</div>`}
            ${p.category ? `<span class="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-navy/85 text-white text-[10px] font-bold">${escapeHTML(p.category)}</span>` : ''}
          </div>
          <div class="p-4 flex flex-col flex-1">
            <h3 class="font-display font-bold text-base text-navy leading-snug">${escapeHTML(p.name)}</h3>
            ${p.desc ? `<p class="text-xs text-slate-600 mt-1 line-clamp-2">${escapeHTML(p.desc)}</p>` : ''}
            <div class="mt-3 flex items-baseline gap-2">
              <span class="font-display font-extrabold text-lg text-royal">₹${Number(p.price || 0).toLocaleString('en-IN')}</span>
              ${p.mrp && Number(p.mrp) > Number(p.price) ? `<span class="text-xs text-slate-400 line-through">₹${Number(p.mrp).toLocaleString('en-IN')}</span>` : ''}
            </div>
            <a href="${waUrl(`Hello ${CFG.brandName}, I want to order from Catalog:\n• Product: ${p.name}\n• Price: ₹${p.price}`)}" target="_blank" rel="noopener" class="mt-auto pt-3 block">
              <span class="w-full inline-flex items-center justify-center px-3 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:brightness-105 text-white text-xs sm:text-sm font-bold transition">Order on WhatsApp →</span>
            </a>
          </div>
        </article>`).join('');
    }

    // 1. Sync Hero Quick Launcher box with ALL live categories (including newly added Admin categories!)
    const heroBox = document.getElementById('heroQuickPages');
    if (heroBox) {
      heroBox.innerHTML = SERVICES.map(
        (s) => `
        <a href="${escapeHTML(s.page)}" class="rounded-xl bg-gradient-to-br ${s.theme.iconGrad} p-3 hover:brightness-110 transition text-white">
          <div class="text-lg mb-0.5">${escapeHTML(s.emoji)}</div>
          <div class="font-display font-bold text-xs truncate">${escapeHTML(s.shortNav)}</div>
          <div class="text-[10px] text-white/90">${s.items.length} options →</div>
        </a>`
      ).join('');
    }
    const heroBadge = document.getElementById('heroPagesCountLabel');
    if (heroBadge) heroBadge.textContent = `✨ ${SERVICES.length} Service Pages`;
    const heroCta = document.getElementById('heroExploreBtn');
    if (heroCta) heroCta.textContent = `Explore ${SERVICES.length} Service Pages →`;
    const homeSecTitle = document.getElementById('homeServicesBadge');
    if (homeSecTitle) homeSecTitle.textContent = `Our ${SERVICES.length} Main Services · हमारी प्रमुख सेवाएं`;

    // 1. Colorful Service Cards linking to their dedicated pages
    const svcGrid = $('homeServicesGrid');
    if (svcGrid) {
      svcGrid.innerHTML = SERVICES.map(
        (s) => `
        <article class="card-lift rounded-2xl bg-white border border-slate-100 shadow-md ${s.theme.shadow} overflow-hidden flex flex-col">
          <div class="h-1.5 bg-gradient-to-r ${s.theme.topBar}"></div>
          <div class="p-6 flex flex-col flex-1">
            <a href="${s.page}" class="flex items-center gap-3.5 pb-4 mb-5 border-b border-slate-100 group">
              <div class="w-14 h-14 shrink-0 rounded-full bg-gradient-to-br ${s.theme.iconGrad} text-white flex items-center justify-center shadow-lg">
                ${s.iconSvg}
              </div>
              <h3 class="font-display font-extrabold text-xl text-navy leading-snug group-hover:text-royal transition">
                ${s.emoji} ${escapeHTML(s.titleEn)} / <span class="${s.theme.titleHiColor}">${escapeHTML(s.titleHi)}</span>
              </h3>
            </a>
            <ul class="space-y-2 flex-1">
              ${s.items
                .map(
                  (it) => `
                <li class="svc-item">
                  <span class="svc-bullet"><svg class="w-3 h-3" fill="none" stroke="currentColor" stroke-width="3" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7"/></svg></span>
                  <a href="item.html?id=${it.id}" class="hover:text-royal hover:underline transition">
                    ${escapeHTML(it.nameEn)} / ${escapeHTML(it.nameHi)}
                  </a>
                </li>`
                )
                .join('')}
            </ul>
            <a href="${s.page}" class="mt-6 w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r ${s.theme.btnGrad} hover:brightness-105 text-white text-sm font-bold shadow-sm transition">
              ${escapeHTML(s.ctaLabel)}
            </a>
          </div>
        </article>`
      ).join('');
    }

    // Wire Customer Shopping Page 8-Filter Bar
    const sfCat = $('shopFilterCat');
    if (sfCat) {
      sfCat.innerHTML = `<option value="All">All Categories</option>` + SERVICES.map((s) => `<option value="${escapeHTML(s.id)}">${escapeHTML(s.titleEn)}</option>`).join('');
      ['shopFilterCat', 'shopFilterPrice', 'shopFilterRating', 'shopFilterAvail', 'shopFilterDisc', 'shopFilterSize', 'shopFilterColor', 'shopFilterSort'].forEach((id) => {
        $(id)?.addEventListener('change', renderFeaturedHomeProducts);
        $(id)?.addEventListener('input', renderFeaturedHomeProducts);
      });
    }

    // 2. Featured Home Products controlled by Owner "Allow on Home" switches
    renderFeaturedHomeProducts();
    setupHomeAllowModal();
    setupContactForm();
  }

  function renderFeaturedHomeProducts() {
    const grid = $('featuredHomeGrid');
    const countLabel = $('allowedCountBadge');
    if (!grid) return;

    const filtered = ALL_ITEMS.filter((i) => {
      if (!allowedSet.has(i.id)) return false;
      const fCat = $('shopFilterCat')?.value || 'All';
      const fPrice = Number($('shopFilterPrice')?.value) || 999999;
      const fRating = Number($('shopFilterRating')?.value) || 0;
      const fAvail = $('shopFilterAvail')?.value || 'All';
      const fDisc = Number($('shopFilterDisc')?.value) || 0;
      const fSize = $('shopFilterSize')?.value || 'All';
      const fColor = $('shopFilterColor')?.value || 'All';
      if (fCat !== 'All' && i.serviceId !== fCat) return false;
      const pm = String(i.priceText).match(/₹\s*([0-9,]+)/);
      const numPrice = pm ? Number(pm[1].replace(/,/g, '')) : 0;
      if (numPrice > fPrice) return false;
      const itemRating = i.rating || 4.8;
      if (itemRating < fRating) return false;
      if (fAvail === 'In Stock' && i.outOfStock) return false;
      if (fDisc > 0 && (i.discount || 0) < fDisc) return false;
      if (fSize !== 'All' && !`${i.nameEn} ${i.desc}`.toLowerCase().includes(fSize.toLowerCase())) return false;
      if (fColor !== 'All' && !`${i.nameEn} ${i.desc}`.toLowerCase().includes(fColor.toLowerCase())) return false;
      return true;
    });
    const sortVal = $('shopFilterSort')?.value || 'featured';
    const priceOf = (it) => { const m = String(it.priceText).match(/₹\s*([0-9,]+)/); return m ? Number(m[1].replace(/,/g, '')) : 99999; };
    if (sortVal === 'price-asc') filtered.sort((a, b) => priceOf(a) - priceOf(b));
    else if (sortVal === 'price-desc') filtered.sort((a, b) => priceOf(b) - priceOf(a));
    else if (sortVal === 'rating') filtered.sort((a, b) => (b.rating || 4.8) - (a.rating || 4.8));
    const allowedItems = filtered;
    if (countLabel) {
      countLabel.textContent = `${allowedItems.length} of ${ALL_ITEMS.length} allowed`;
    }

    if (allowedItems.length === 0) {
      grid.innerHTML = `
        <div class="sm:col-span-2 lg:col-span-3 rounded-2xl border-2 border-dashed border-slate-300 bg-white p-10 text-center">
          <p class="text-2xl mb-2">✨</p>
          <h3 class="font-display font-bold text-lg text-navy">No products allowed on Home page yet</h3>
          <p class="text-sm text-slate-600 mt-1 mb-4">Click "Allow / Manage Home Products" to pick which services/products show here.</p>
          <button type="button" data-open-allow class="px-5 py-2.5 rounded-xl bg-royal text-white text-sm font-bold hover:bg-royal-dark transition">Choose Products</button>
        </div>`;
      return;
    }

    grid.innerHTML = allowedItems
      .map(
        (item) => `
      <article class="card-lift rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-sm flex flex-col">
        <div class="h-1.5 bg-gradient-to-r ${item.serviceTheme.topBar}"></div>
        <div class="p-5 flex flex-col flex-1">
          <div class="flex items-center justify-between gap-2 mb-2.5">
            <a href="${item.servicePage}" class="px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${item.serviceTheme.badgeBg}">
              ${escapeHTML(item.serviceTitle)}
            </a>
            <span class="text-[11px] font-semibold text-slate-500">${escapeHTML(item.tag)}</span>
          </div>
          <h3 class="font-display font-bold text-lg text-navy leading-snug">
            ${escapeHTML(item.nameEn)} <span class="text-slate-500 font-semibold text-sm">/ ${escapeHTML(item.nameHi)}</span>
          </h3>
          <p class="text-sm text-slate-600 mt-1.5 leading-relaxed">${escapeHTML(item.desc)}</p>
          <div class="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
            <span class="font-display font-extrabold text-royal text-sm">${escapeHTML(item.priceText)}</span>
            <a href="item.html?id=${item.id}" class="text-xs font-bold text-slate-500 hover:text-royal">Open Page →</a>
          </div>
          <div class="mt-3 grid grid-cols-2 gap-2">
            <button type="button" data-add-id="${item.id}" class="px-3 py-2 rounded-xl bg-gradient-to-r ${item.serviceTheme.btnGrad} hover:brightness-105 text-white text-xs sm:text-sm font-bold transition">
              + Add Inquiry
            </button>
            <a href="${waUrl(`Hello ${CFG.brandName}, I want to order/inquire about: ${item.nameEn} / ${item.nameHi} (${item.priceText}).`)}" target="_blank" rel="noopener" class="inline-flex items-center justify-center px-3 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:brightness-105 text-white text-xs sm:text-sm font-bold transition">
              WhatsApp Order
            </a>
          </div>
        </div>
      </article>`
      )
      .join('');
  }

  function setupHomeAllowModal() {
    const modal = $('allowProductsModal');
    const body = $('allowModalBody');
    if (!modal || !body) return;

    const renderAllowList = () => {
      body.innerHTML = SERVICES.map(
        (svc) => `
        <div class="rounded-2xl border border-slate-200 bg-slate-50/70 overflow-hidden">
          <div class="px-4 py-2.5 bg-gradient-to-r ${svc.theme.topBar} text-white flex items-center justify-between">
            <span class="font-display font-bold text-sm">${svc.emoji} ${escapeHTML(svc.titleEn)} / ${escapeHTML(svc.titleHi)}</span>
            <span class="text-[11px] font-semibold bg-white/20 px-2 py-0.5 rounded-full">
              ${svc.items.filter((i) => allowedSet.has(i.id)).length}/${svc.items.length} shown
            </span>
          </div>
          <div class="divide-y divide-slate-200/80 bg-white">
            ${svc.items
              .map((it) => {
                const on = allowedSet.has(it.id);
                return `
              <label class="flex items-center justify-between gap-3 px-4 py-2.5 cursor-pointer hover:bg-slate-50">
                <div>
                  <span class="block text-sm font-semibold text-navy">${escapeHTML(it.nameEn)} <span class="text-slate-500 font-normal">/ ${escapeHTML(it.nameHi)}</span></span>
                  <span class="block text-[11px] text-slate-500">${escapeHTML(it.priceText)}</span>
                </div>
                <span class="toggle-switch">
                  <input type="checkbox" data-allow-id="${it.id}" ${on ? 'checked' : ''} />
                  <span class="toggle-slider"></span>
                </span>
              </label>`;
              })
              .join('')}
          </div>
        </div>`
      ).join('');
    };

    const openModal = () => {
      renderAllowList();
      modal.classList.remove('hidden');
      document.body.classList.add('overflow-hidden');
    };
    const closeModal = () => {
      modal.classList.add('hidden');
      document.body.classList.remove('overflow-hidden');
    };

    document.addEventListener('click', (e) => {
      if (e.target.closest('[data-open-allow]')) openModal();
      if (e.target.closest('[data-close-allow]')) closeModal();
    });

    body.addEventListener('change', (e) => {
      const cb = e.target.closest('[data-allow-id]');
      if (!cb) return;
      if (cb.checked) allowedSet.add(cb.dataset.allowId);
      else allowedSet.delete(cb.dataset.allowId);
      saveAllowedSet(allowedSet);
      renderFeaturedHomeProducts();
      renderAllowList();
    });

    const resetBtn = $('resetAllowBtn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        allowedSet = new Set(getDefaultAllowedIds());
        saveAllowedSet(allowedSet);
        renderFeaturedHomeProducts();
        renderAllowList();
        showToast('Default Home products restored');
      });
    }

    const copyCfgBtn = $('copyAllowConfigBtn');
    if (copyCfgBtn) {
      copyCfgBtn.addEventListener('click', async () => {
        const listText = [...allowedSet].join(', ');
        try {
          await navigator.clipboard.writeText(listText);
          showToast('Allowed product IDs copied! (For data.js)');
        } catch {
          showToast(`Selected ${allowedSet.size} products`);
        }
      });
    }
  }

  // ---- Dedicated Service Page Renderer ----
  function renderServicePage(serviceId) {
    const svc = SERVICES.find((s) => s.id === serviceId);
    if (!svc) return;

    // 1. Sub-Header Bar with ALL options inside this service linking to their own mini page!
    const subBar = $('serviceSubHeader');
    if (subBar) {
      subBar.innerHTML = renderServiceSubBarHTML(svc, null);
    }

    // 2. Service Hero
    const hero = $('serviceHero');
    if (hero) {
      hero.innerHTML = `
        <section class="bg-gradient-to-br ${svc.theme.heroBg} border-b border-slate-200 py-10 sm:py-14">
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div class="max-w-3xl">
              <div class="flex flex-wrap items-center gap-2 mb-4">
                <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${svc.theme.badgeBg}">
                  ${svc.emoji} ${svc.items.length} Services Available
                </span>
                <span class="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-white border border-slate-200 text-slate-600">
                  Open Sundays · Lucknow
                </span>
              </div>
              <div class="flex items-center gap-4">
                <div class="w-16 h-16 shrink-0 rounded-full bg-gradient-to-br ${svc.theme.iconGrad} text-white flex items-center justify-center shadow-lg">
                  ${svc.iconSvg}
                </div>
                <div>
                  <h1 class="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl text-navy leading-tight">
                    ${escapeHTML(svc.titleEn)} / <span class="${svc.theme.titleHiColor}">${escapeHTML(svc.titleHi)}</span>
                  </h1>
                </div>
              </div>
              <p class="mt-4 text-slate-600 text-base sm:text-lg leading-relaxed">${escapeHTML(svc.heroSubtitle)}</p>
              <p class="mt-1.5 text-sm font-medium text-slate-500">${escapeHTML(svc.tagline)}</p>
            </div>

            <div class="flex flex-wrap lg:flex-col gap-3 shrink-0">
              <a
                href="${waUrl(`Hello ${CFG.brandName}, I want details/quote for ${svc.titleEn} / ${svc.titleHi}.`)}"
                target="_blank"
                rel="noopener"
                class="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:brightness-105 text-white font-bold text-sm shadow-lg shadow-emerald-600/20 transition"
              >
                💬 WhatsApp Now (${CFG.primaryPhone})
              </a>
              <a
                href="tel:+91${CFG.primaryPhone}"
                class="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white border-2 border-slate-200 hover:border-royal text-navy font-bold text-sm transition"
              >
                📞 Call: ${CFG.primaryPhone}
              </a>
            </div>
          </div>
        </section>
      `;
    }

    // 3. Optional Transparent Pricing Table (Photo Frame page!)
    const pricingMount = $('servicePricing');
    if (pricingMount && svc.pricingPlans) {
      pricingMount.innerHTML = `
        <section class="py-12 bg-white border-b border-slate-200">
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <span class="inline-block px-3 py-1 rounded-full bg-cyan-50 border border-cyan-200 text-cyan-700 text-xs font-bold uppercase tracking-wider mb-2">
                  Transparent Pricing · स्पष्ट रेट्स
                </span>
                <h2 class="font-display font-extrabold text-2xl sm:text-3xl text-navy">Photo Frame Price List</h2>
              </div>
              <span class="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl">⚡ 24-Hr Online Order Facility</span>
            </div>
            <div class="grid sm:grid-cols-2 lg:grid-cols-5 gap-5">
              ${svc.pricingPlans
                .map(
                  (pl) => `
                <div class="card-lift rounded-2xl ${pl.featured ? 'bg-navy text-white border-2 border-amber shadow-xl shadow-amber/20' : 'bg-white border border-slate-200 shadow-sm'} overflow-hidden flex flex-col">
                  <div class="h-1.5 bg-gradient-to-r ${pl.bar}"></div>
                  <div class="p-5 flex flex-col flex-1">
                    <span class="text-[11px] font-extrabold uppercase tracking-wider ${pl.featured ? 'text-amber-300' : 'text-royal'}">${escapeHTML(pl.label)}</span>
                    <h3 class="mt-1.5 font-display font-bold text-base leading-snug ${pl.featured ? 'text-white' : 'text-navy'}">${escapeHTML(pl.title)}</h3>
                    <div class="mt-3">
                      <span class="font-display font-extrabold text-2xl ${pl.featured ? 'text-white' : 'text-navy'}">${escapeHTML(pl.price)}</span>
                      <span class="block text-xs mt-1 ${pl.featured ? 'text-slate-300' : 'text-slate-500'}">${escapeHTML(pl.note)}</span>
                    </div>
                    <ul class="mt-3.5 space-y-1.5 text-xs ${pl.featured ? 'text-slate-200' : 'text-slate-600'}">
                      ${pl.points.map((pt) => `<li>✓ ${escapeHTML(pt)}</li>`).join('')}
                    </ul>
                    <a href="${waUrl(pl.waText)}" target="_blank" rel="noopener" class="mt-auto pt-4 block">
                      <span class="w-full inline-flex items-center justify-center px-3 py-2.5 rounded-xl bg-gradient-to-r ${pl.btn} hover:brightness-105 text-xs sm:text-sm font-bold transition">Order Now</span>
                    </a>
                  </div>
                </div>`
                )
                .join('')}
            </div>
          </div>
        </section>
      `;
    }

    // 4. All Sub-Option Cards (matching every option in the sub-header bar!)
    const gridMount = $('serviceItemsGrid');
    if (gridMount) {
      gridMount.innerHTML = svc.items
        .map(
          (item, i) => `
        <article id="${item.id}" class="option-target card-lift rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-sm flex flex-col">
          <div class="h-1.5 bg-gradient-to-r ${svc.theme.topBar}"></div>
          <div class="p-6 flex flex-col flex-1">
            <div class="flex items-center justify-between gap-2 mb-3">
              <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${svc.theme.badgeBg}">
                #${i + 1} · ${escapeHTML(item.tag)}
              </span>
              <span class="font-display font-extrabold text-sm text-royal">${escapeHTML(item.priceText)}</span>
            </div>
            <h2 class="font-display font-extrabold text-xl text-navy leading-snug">
              <a href="item.html?id=${item.id}" class="hover:text-royal transition">
                ${escapeHTML(item.nameEn)}
                <span class="block text-base font-bold ${svc.theme.titleHiColor} mt-0.5">${escapeHTML(item.nameHi)}</span>
              </a>
            </h2>
            <p class="mt-3 text-sm text-slate-600 leading-relaxed flex-1">${escapeHTML(item.desc)}</p>
            <div class="mt-3 flex items-center justify-between text-xs font-bold">
              <a href="item.html?id=${item.id}" class="text-royal hover:underline">View Option Page →</a>
              <a href="orders.html?item=${item.id}" class="text-slate-500 hover:text-navy">+ Save Order</a>
            </div>
            <div class="mt-3.5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                data-add-id="${item.id}"
                class="px-3.5 py-2.5 rounded-xl bg-gradient-to-r ${svc.theme.btnGrad} hover:brightness-105 text-white text-xs sm:text-sm font-bold shadow-sm transition"
              >
                + Add to Inquiry
              </button>
              <a
                href="${waUrl(`Hello ${CFG.brandName}, I want to order/inquire about:\n${item.nameEn} / ${item.nameHi} (${item.priceText})\nPage: ${svc.page}`)}"
                target="_blank"
                rel="noopener"
                class="inline-flex items-center justify-center px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:brightness-105 text-white text-xs sm:text-sm font-bold transition"
              >
                Order WhatsApp
              </a>
            </div>
          </div>
        </article>`
        )
        .join('');
    }

    // 5. Other Services Switcher
    const othersMount = $('otherServicesStrip');
    if (othersMount) {
      othersMount.innerHTML = SERVICES.filter((s) => s.id !== svc.id)
        .map(
          (s) => `
        <a href="${s.page}" class="card-lift rounded-2xl bg-white border border-slate-200 p-4 flex items-center gap-3 shadow-sm">
          <div class="w-11 h-11 shrink-0 rounded-full bg-gradient-to-br ${s.theme.iconGrad} text-white flex items-center justify-center text-lg">
            ${s.emoji}
          </div>
          <div class="leading-tight">
            <span class="block font-display font-bold text-sm text-navy">${escapeHTML(s.titleEn)}</span>
            <span class="block text-xs ${s.theme.titleHiColor} font-semibold">${escapeHTML(s.titleHi)}</span>
          </div>
        </a>`
        )
        .join('');
    }
  }

  function setupContactForm() {
    const form = $('contactForm');
    if (!form) return;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = $('inqName').value.trim();
      const phone = $('inqPhone').value.trim();
      const service = $('inqService').value;
      const message = $('inqMessage').value.trim();
      const text = [
        `Hello ${CFG.brandName},`,
        `Name: ${name}`,
        `Phone: ${phone}`,
        `Service: ${service}`,
        `Details: ${message}`,
        '',
        `(Sent from ${CFG.website})`
      ].join('\n');
      window.open(waUrl(text), '_blank', 'noopener');
      showToast('Opening WhatsApp with your inquiry...');
      form.reset();
    });
  }

  // ---- Global Event Binding ----
  function bindGlobalEvents() {
    document.addEventListener('click', (e) => {
      if (e.target.closest('#mobileMenuBtn')) {
        $('mobileMenu')?.classList.toggle('hidden');
        return;
      }
      if (e.target.closest('#openInquiryBtn') || e.target.closest('#inlineOpenCartBtn')) {
        openDrawer();
        return;
      }
      if (e.target.closest('#closeDrawerBtn') || e.target.id === 'cartBackdrop') {
        closeDrawer();
        return;
      }
      if (e.target.closest('#sendCartWaBtn') || e.target.closest('#inlineSendWaBtn')) {
        sendCartToWhatsApp();
        return;
      }
      if (e.target.closest('#clearCartBtn')) {
        cart = [];
        saveCart(cart);
        updateCartUI();
        showToast('Inquiry Cart cleared');
        return;
      }
      const addBtn = e.target.closest('[data-add-id]');
      if (addBtn) {
        addToCart(addBtn.dataset.addId);
        return;
      }
      const incBtn = e.target.closest('[data-inc]');
      if (incBtn) {
        const entry = cart.find((x) => x.id === incBtn.dataset.inc);
        if (entry) entry.qty += 1;
        saveCart(cart);
        updateCartUI();
        return;
      }
      const decBtn = e.target.closest('[data-dec]');
      if (decBtn) {
        const idx = cart.findIndex((x) => x.id === decBtn.dataset.dec);
        if (idx >= 0) {
          cart[idx].qty -= 1;
          if (cart[idx].qty <= 0) cart.splice(idx, 1);
          saveCart(cart);
          updateCartUI();
        }
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeDrawer();
        $('allowProductsModal')?.classList.add('hidden');
        document.body.classList.remove('overflow-hidden');
      }
    });
  }

  function renderServiceSubBarHTML(svc, activeItemId) {
    return `
      <div class="sticky top-16 z-30 bg-white/95 border-b border-slate-200 shadow-sm">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center lg:flex-wrap gap-1.5 sm:gap-2 overflow-x-auto lg:overflow-visible subnav-scroll">
          <button type="button" onclick="history.length > 1 ? history.back() : (location.href='index.html')" class="whitespace-nowrap shrink-0 px-3 py-1.5 rounded-full text-xs font-bold bg-navy text-white hover:bg-royal transition">
            ← Back
          </button>
          <a href="${activeItemId ? svc.page : 'index.html'}" class="whitespace-nowrap shrink-0 px-3 py-1.5 rounded-full text-xs font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200 transition">
            ${activeItemId ? `All ${escapeHTML(svc.shortNav)}` : '🏠 Home'}
          </a>
          <span class="h-5 w-px bg-slate-200 shrink-0"></span>
          ${svc.items
            .map((it) => {
              const isActive = activeItemId === it.id;
              return `
              <a
                href="item.html?id=${it.id}"
                class="whitespace-nowrap shrink-0 px-3 py-1.5 rounded-full text-xs font-bold border transition ${
                  isActive ? svc.theme.pillActive : svc.theme.pillIdle
                }"
              >
                ${escapeHTML(it.shortLabel)}
              </a>`;
            })
            .join('')}
        </div>
      </div>
    `;
  }

  function renderItemPage() {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    const item = ITEM_MAP.get(id) || ALL_ITEMS[0];
    const svc = SERVICES.find((s) => s.id === item.serviceId) || SERVICES[0];
    const idx = svc.items.findIndex((x) => x.id === item.id);
    const prevItem = idx > 0 ? svc.items[idx - 1] : null;
    const nextItem = idx < svc.items.length - 1 ? svc.items[idx + 1] : null;

    document.title = `${item.nameEn} / ${item.nameHi} | ${CFG.brandName}`;

    // Update top header highlight to parent service
    renderHeader(svc.id);

    const subBar = $('serviceSubHeader');
    if (subBar) {
      subBar.innerHTML = renderServiceSubBarHTML(svc, item.id);
    }

    const mount = $('itemPageContent');
    if (!mount) return;

    const highlights = [
      `Category: ${svc.titleEn} / ${svc.titleHi}`,
      'Available at Kamta (Gomti Nagar) & Verma Market (Samesi-Nagram Road)',
      'Open all days including Sundays',
      'Fast WhatsApp confirmation & custom size/design support'
    ];

    let selectedQty = 1;
    const draw = () => {
      mount.innerHTML = `
        <section class="bg-gradient-to-br ${svc.theme.heroBg} border-b border-slate-200 py-10 sm:py-14">
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <nav class="flex flex-wrap items-center gap-2 text-xs font-bold text-slate-500 mb-5" aria-label="Breadcrumb">
              <a href="index.html" class="hover:text-royal">Home</a>
              <span>/</span>
              <a href="${svc.page}" class="hover:text-royal">${escapeHTML(svc.titleEn)}</a>
              <span>/</span>
              <span class="text-navy">${escapeHTML(item.nameEn)}</span>
            </nav>

            <div class="grid lg:grid-cols-12 gap-8 items-start">
              <div class="lg:col-span-7">
                <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold border ${svc.theme.badgeBg} mb-4">
                  ${svc.emoji} ${escapeHTML(item.tag)} · Option #${idx + 1} of ${svc.items.length}
                </div>
                <h1 class="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl text-navy leading-tight">
                  ${escapeHTML(item.nameEn)}
                </h1>
                <p class="font-display font-bold text-2xl sm:text-3xl ${svc.theme.titleHiColor} mt-1">
                  ${escapeHTML(item.nameHi)}
                </p>
                <p class="mt-4 text-slate-600 text-base sm:text-lg leading-relaxed max-w-2xl">
                  ${escapeHTML(item.desc)}
                </p>

                <ul class="mt-6 space-y-2.5">
                  ${highlights
                    .map(
                      (h) => `
                    <li class="svc-item text-sm sm:text-base">
                      <span class="svc-bullet"><svg class="w-3 h-3" fill="none" stroke="currentColor" stroke-width="3" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7"/></svg></span>
                      <span>${escapeHTML(h)}</span>
                    </li>`
                    )
                    .join('')}
                </ul>
              </div>

              <!-- Action Card -->
              <div class="lg:col-span-5">
                <div class="rounded-3xl bg-white border border-slate-200 shadow-xl overflow-hidden">
                  <div class="h-1.5 bg-gradient-to-r ${svc.theme.topBar}"></div>
                  <div class="p-6 sm:p-7">
                    <span class="text-xs font-bold uppercase tracking-wider text-slate-500">Price / Rate</span>
                    <div class="font-display font-extrabold text-3xl text-navy mt-1">${escapeHTML(item.priceText)}</div>
                    <p class="text-xs text-slate-500 mt-1">Exact final quote size, design aur quantity ke hisaab se.</p>

                    <div class="mt-5 flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
                      <span class="text-sm font-bold text-slate-700">Quantity</span>
                      <div class="flex items-center gap-2">
                        <button type="button" id="itemQtyDec" class="w-8 h-8 rounded-lg bg-white border border-slate-300 font-bold text-lg leading-none hover:border-royal">−</button>
                        <span id="itemQtyVal" class="w-8 text-center font-display font-extrabold text-base">${selectedQty}</span>
                        <button type="button" id="itemQtyInc" class="w-8 h-8 rounded-lg bg-white border border-slate-300 font-bold text-lg leading-none hover:border-royal">+</button>
                      </div>
                    </div>

                    <div class="mt-5 space-y-2.5">
                      <a
                        href="${waUrl(`Hello ${CFG.brandName},\nI want to order:\n• Service: ${svc.titleEn}\n• Item: ${item.nameEn} / ${item.nameHi}\n• Price: ${item.priceText}\n• Quantity: ${selectedQty}\nPlease share confirmation & delivery timing.`)}"
                        target="_blank"
                        rel="noopener"
                        class="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:brightness-105 text-white font-extrabold text-sm shadow-lg shadow-emerald-600/20 transition"
                      >
                        💬 Order on WhatsApp (${CFG.primaryPhone})
                      </a>
                      <button
                        type="button"
                        id="itemAddCartBtn"
                        class="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r ${svc.theme.btnGrad} hover:brightness-105 text-white font-bold text-sm shadow-sm transition"
                      >
                        + Add ${selectedQty} to Inquiry Cart
                      </button>
                      <a
                        href="orders.html?item=${item.id}"
                        class="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-navy hover:bg-royal text-white font-bold text-xs sm:text-sm transition"
                      >
                        📒 Save Customer Order (Shop Counter)
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Prev / Next Option Navigation -->
            <div class="mt-10 flex flex-wrap items-center justify-between gap-3 pt-6 border-t border-slate-200/80">
              ${
                prevItem
                  ? `<a href="item.html?id=${prevItem.id}" class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 text-sm font-bold text-navy hover:border-royal hover:text-royal transition">← ${escapeHTML(prevItem.shortLabel)}</a>`
                  : `<span></span>`
              }
              ${
                nextItem
                  ? `<a href="item.html?id=${nextItem.id}" class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 text-sm font-bold text-navy hover:border-royal hover:text-royal transition">${escapeHTML(nextItem.shortLabel)} →</a>`
                  : `<span></span>`
              }
            </div>
          </div>
        </section>

        <!-- Other Options in Same Category -->
        <section class="py-12 sm:py-16">
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 class="font-display font-extrabold text-2xl text-navy mb-6">
              More in ${escapeHTML(svc.titleEn)} / <span class="${svc.theme.titleHiColor}">${escapeHTML(svc.titleHi)}</span>
            </h2>
            <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              ${svc.items
                .filter((x) => x.id !== item.id)
                .map(
                  (sib) => `
                <a href="item.html?id=${sib.id}" class="card-lift rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-sm flex flex-col">
                  <div class="h-1 bg-gradient-to-r ${svc.theme.topBar}"></div>
                  <div class="p-4">
                    <span class="text-[11px] font-bold ${svc.theme.titleHiColor}">${escapeHTML(sib.tag)}</span>
                    <h3 class="font-display font-bold text-base text-navy mt-0.5">${escapeHTML(sib.nameEn)}</h3>
                    <p class="text-xs text-slate-500">${escapeHTML(sib.nameHi)}</p>
                    <p class="text-xs font-extrabold text-royal mt-2">${escapeHTML(sib.priceText)} →</p>
                  </div>
                </a>`
                )
                .join('')}
            </div>
          </div>
        </section>
      `;

      $('itemQtyDec').addEventListener('click', () => {
        if (selectedQty > 1) {
          selectedQty--;
          draw();
        }
      });
      $('itemQtyInc').addEventListener('click', () => {
        selectedQty++;
        draw();
      });
      $('itemAddCartBtn').addEventListener('click', () => {
        const found = cart.find((x) => x.id === item.id);
        if (found) found.qty += selectedQty;
        else cart.push({ id: item.id, qty: selectedQty });
        saveCart(cart);
        updateCartUI();
        showToast(`Added ${selectedQty}× "${item.nameEn}" to Inquiry Cart`);
      });
    };

    draw();
  }

  // ---- Global Live Digit Limiter (10-digit Mobile, 12-digit Aadhaar) ----
  document.addEventListener('input', (e) => {
    const el = e.target;
    if (!el || !el.dataset || !el.dataset.digits) return;
    const lim = Number(el.dataset.digits);
    const cleaned = el.value.replace(/\D/g, '').slice(0, lim);
    if (el.value !== cleaned) el.value = cleaned;
  });

  // ---- Auto Init ----
  const pageType = document.body.dataset.page || 'home';
  if (pageType === 'dynamic-service') {
    const params = new URLSearchParams(window.location.search);
    const catId = params.get('cat') || (SERVICES[0] && SERVICES[0].id);
    const svc = SERVICES.find((s) => s.id === catId) || SERVICES[0];
    if (svc) document.title = `${svc.titleEn} / ${svc.titleHi} | ${CFG.brandName}`;
    renderHeader(svc ? svc.id : 'home');
    renderFooterAndShell();
    bindGlobalEvents();
    if (svc) renderServicePage(svc.id);
  } else {
    renderHeader(pageType);
    renderFooterAndShell();
    bindGlobalEvents();

    if (pageType === 'home') {
      renderHomePage();
    } else if (pageType === 'item') {
      renderItemPage();
    } else if (pageType === 'orders') {
      // orders.js handles orders page logic
    } else {
      renderServicePage(pageType);
    }
  }
  updateCartUI();
})();
