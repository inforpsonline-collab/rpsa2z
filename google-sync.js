/* RPS A2Z SERVICES — Shared RPS Order ID helper & Google Drive/Sheets Auto-Sync Engine */
(() => {
  const CLOUD_KEY = 'rps_cloud_settings_v1';
  const DEFAULT_DRIVE_URL = 'https://docs.google.com/spreadsheets/d/15EPCSxa59b5yYs4waU7HjpDiKFH_8qXWO50JJZi3J3g/edit';
  const DEFAULT_WEBAPP_URL = 'https://script.google.com/macros/s/AKfycbzNuhv6woTDPuP-fYH3xIlOtJa0JyvwURSSpHfp4VdtyTM9aEoebo7A4ZHK-duvHQQh_g/exec';
  const SYNC_KEYS = [
    'rps_customer_orders_v1',
    'rps_customers_auth_v1',
    'rps_stock_items_v1',
    'rps_seller_purchases_v1',
    'rps_shop_rent_v1',
    'rps_shop_expenses_v1',
    'rps_operator_ids_v1',
    'rps_delivery_ids_v1',
    'rps_photo_catalog_v1',
    'rps_item_photos_v1',
    'rps_site_settings_v1',
    'rps_services_override_v1',
    'rps_website_ads_v1',
    'rps_studio_subscribers_v1'
  ];

  const safeLoad = (k, fb) => {
    try { const r = localStorage.getItem(k); return r ? JSON.parse(r) : fb; } catch { return fb; }
  };
  const safeSet = (k, v) => {
    try {
      localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
      return true;
    } catch (e) {
      if (k === 'rps_item_photos_v1' && v && typeof v === 'object') window.__RPS_MEM_ITEM_PHOTOS = v;
      console.warn('RPS storage quota full for', k, e);
      return false;
    }
  };

  // Global Order ID normalizer: ALWAYS starts with RPS-
  window.ensureRpsOrderId = function (rawId, existingOrders) {
    const s = String(rawId || '').trim();
    if (/^RPS-\d+$/i.test(s)) return s.toUpperCase();
    if (/^RPS[-_\s]?\w+/i.test(s)) return 'RPS-' + s.replace(/^RPS[-_\s]*/i, '').toUpperCase();
    const digits = s.replace(/\D/g, '');
    if (digits.length >= 1 && digits.length <= 8) return `RPS-${digits}`;
    const list = Array.isArray(existingOrders) ? existingOrders : safeLoad('rps_customer_orders_v1', []);
    let max = 1000;
    list.forEach((o) => {
      const m = String(o && o.id || '').match(/(\d+)$/);
      if (m) max = Math.max(max, Number(m[1]));
    });
    return `RPS-${max + 1}`;
  };

  function getSettings() {
    const s = safeLoad(CLOUD_KEY, {});
    return {
      driveUrl: s.driveUrl || DEFAULT_DRIVE_URL,
      sheetUrl: (s.sheetUrl && s.sheetUrl.includes('AKfycbzNuhv6woTDPuP')) ? s.sheetUrl.trim() : DEFAULT_WEBAPP_URL,
      driveId: (s.driveId || '').trim(),
      autoSync: s.autoSync !== false,
      autoBackup: s.autoBackup !== false,
      lastSync: s.lastSync || ''
    };
  }

  function buildPayload(reason) {
    return {
      action: 'sync_all',
      reason: reason || 'auto',
      syncedAt: new Date().toISOString(),
      orders: safeLoad('rps_customer_orders_v1', []),
      customers: safeLoad('rps_customers_auth_v1', []),
      stock: safeLoad('rps_stock_items_v1', []),
      sellers: safeLoad('rps_seller_purchases_v1', []),
      rent: safeLoad('rps_shop_rent_v1', []),
      expenses: safeLoad('rps_shop_expenses_v1', []),
      operators: safeLoad('rps_operator_ids_v1', []),
      deliveryBoys: safeLoad('rps_delivery_ids_v1', []),
      catalog: safeLoad('rps_photo_catalog_v1', []),
      itemPhotos: (window.mergeItemPhotos ? window.mergeItemPhotos(safeLoad('rps_item_photos_v1', {})) : safeLoad('rps_item_photos_v1', {})),
      siteSettings: safeLoad('rps_site_settings_v1', {}),
      services: safeLoad('rps_services_override_v1', null),
      ads: safeLoad('rps_website_ads_v1', []),
      studioSubscribers: safeLoad('rps_studio_subscribers_v1', [])
    };
  }

  let syncTimer = null;
  let internalWrite = false;

  async function pushAll(reason) {
    const cfg = getSettings();
    if (!cfg.sheetUrl || !/^https:\/\/script\.google\.com\//i.test(cfg.sheetUrl)) {
      return { ok: false, skipped: true, reason: 'no_webapp_url' };
    }
    try {
      const payload = JSON.stringify(buildPayload(reason));
      await fetch(cfg.sheetUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: payload
      });
      const updated = { ...cfg, lastSync: new Date().toLocaleString('en-IN') };
      internalWrite = true;
      localStorage.setItem(CLOUD_KEY, JSON.stringify(updated));
      internalWrite = false;
      window.dispatchEvent(new CustomEvent('rps-drive-synced', { detail: updated }));
      return { ok: true, lastSync: updated.lastSync };
    } catch (err) {
      return { ok: false, error: String(err) };
    }
  }

  async function uploadExcelFile(file, rowCount) {
    const cfg = getSettings();
    if (!cfg.sheetUrl || !/^https:\/\/script\.google\.com\//i.test(cfg.sheetUrl)) {
      return { ok: false, skipped: true };
    }
    return new Promise((resolve) => {
      const r = new FileReader();
      r.onload = async () => {
        try {
          const base64 = String(r.result).split(',')[1] || '';
          await fetch(cfg.sheetUrl, {
            method: 'POST',
            mode: 'no-cors',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify({
              action: 'upload_excel',
              fileName: file.name,
              mimeType: file.type || 'application/octet-stream',
              rowCount: Number(rowCount) || 0,
              fileBase64: base64
            })
          });
          resolve({ ok: true });
        } catch (err) {
          resolve({ ok: false, error: String(err) });
        }
      };
      r.readAsDataURL(file);
    });
  }

  let inFlightPull = null;
  let lastPullTs = 0;

  async function pullAll(opts) {
    const force = Boolean(opts && opts.force);
    const timeoutMs = (opts && opts.timeoutMs) || 6000;
    const cfg = getSettings();
    if (!cfg.sheetUrl || !/^https:\/\/script\.google\.com\//i.test(cfg.sheetUrl)) {
      return { ok: false, error: 'Pehle Admin Panel → Security & Cloud mein Google Apps Script Web App URL save karein.' };
    }
    if (inFlightPull) return inFlightPull;
    if (!force && Date.now() - lastPullTs < 2000) {
      return { ok: true, cached: true };
    }
    inFlightPull = (async () => {
      const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const tId = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs) : null;
      try {
        const sep = cfg.sheetUrl.includes('?') ? '&' : '?';
        const resp = await fetch(`${cfg.sheetUrl}${sep}action=pull_all`, ctrl ? { signal: ctrl.signal } : undefined);
        const d = await resp.json();
        lastPullTs = Date.now();
        if (!d || d.empty) return { ok: true, empty: true };
        internalWrite = true;
        const map = {
          orders: 'rps_customer_orders_v1',
          customers: 'rps_customers_auth_v1',
          stock: 'rps_stock_items_v1',
          sellers: 'rps_seller_purchases_v1',
          rent: 'rps_shop_rent_v1',
          expenses: 'rps_shop_expenses_v1',
          operators: 'rps_operator_ids_v1',
          deliveryBoys: 'rps_delivery_ids_v1',
          catalog: 'rps_photo_catalog_v1'
        };
        Object.keys(map).forEach((k) => {
          if (Array.isArray(d[k])) safeSet(map[k], d[k]);
        });
        if (d.itemPhotos && typeof d.itemPhotos === 'object') {
          window.__RPS_MEM_ITEM_PHOTOS = d.itemPhotos;
          safeSet('rps_item_photos_v1', d.itemPhotos);
        }
        if (d.siteSettings && typeof d.siteSettings === 'object') safeSet('rps_site_settings_v1', d.siteSettings);
        if (Array.isArray(d.services) && d.services.length) safeSet('rps_services_override_v1', d.services);
        if (Array.isArray(d.ads)) safeSet('rps_website_ads_v1', d.ads);
        if (Array.isArray(d.studioSubscribers)) safeSet('rps_studio_subscribers_v1', d.studioSubscribers);
        internalWrite = false;
        window.dispatchEvent(new CustomEvent('rps-cloud-updated', { detail: { ordersCount: Array.isArray(d.orders) ? d.orders.length : 0 } }));
        return { ok: true, ordersCount: Array.isArray(d.orders) ? d.orders.length : 0 };
      } catch (err) {
        internalWrite = false;
        const aborted = err && err.name === 'AbortError';
        return { ok: false, timeout: aborted, error: aborted ? 'Cloud sync timeout (local data shown)' : String(err) };
      } finally {
        if (tId) clearTimeout(tId);
        inFlightPull = null;
      }
    })();
    return inFlightPull;
  }

  // Auto-sync hook: whenever ANY RPS data key is written, schedule a debounced Drive push
  const origSetItem = Storage.prototype.setItem;
  Storage.prototype.setItem = function (key, value) {
    origSetItem.apply(this, arguments);
    if (!internalWrite && SYNC_KEYS.includes(key)) {
      const cfg = getSettings();
      if (cfg.autoSync && cfg.sheetUrl) {
        clearTimeout(syncTimer);
        syncTimer = setTimeout(() => pushAll('change:' + key), 600);
      }
    }
  };

  async function saveStudioAsset({ fileName, base64, mimeType, tool, customerId, notes }) {
    const cfg = getSettings();
    if (!cfg.sheetUrl || !/^https:\/\/script\.google\.com\//i.test(cfg.sheetUrl)) {
      return { ok: false, skipped: true };
    }
    try {
      await fetch(cfg.sheetUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          action: 'save_studio_file',
          fileName,
          fileBase64: base64,
          mimeType: mimeType || 'image/png',
          tool: tool || 'Designer Studio',
          customerId: customerId || 'ADMIN',
          notes: notes || ''
        })
      });
      return { ok: true };
    } catch (err) {
      return { ok: false, error: String(err) };
    }
  }

  // Auto-pull latest data silently on page load (never blocks UI; never crashes on quota!)
  if (typeof window !== 'undefined' && window.top === window.self) {
    setTimeout(() => {
      const cfg = getSettings();
      if (cfg.autoSync && cfg.sheetUrl && !sessionStorage.getItem('rps_auto_pulled_once')) {
        sessionStorage.setItem('rps_auto_pulled_once', '1');
        pullAll().catch(() => {});
      }
    }, 900);
  }

  window.RPS_CLOUD = {
    DEFAULT_DRIVE_URL,
    DEFAULT_WEBAPP_URL,
    getSettings,
    pushAll,
    pullAll,
    fastRefresh() {
      window.dispatchEvent(new CustomEvent('rps-cloud-updated', { detail: { instant: true } }));
      pullAll({ force: true, timeoutMs: 6000 }).catch(() => {});
    },
    uploadExcelFile,
    saveStudioAsset
  };
})();
