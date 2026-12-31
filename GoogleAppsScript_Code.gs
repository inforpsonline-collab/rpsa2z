/**
 * RPS A2Z SERVICES — Google Drive & Google Sheets Master Database Server
 * Save location: YOUR Google Drive (https://drive.google.com/drive/my-drive)
 * Folder created automatically: RPS_A2Z_DATABASE
 * Master Sheet created automatically: RPS_A2Z_MASTER_DB
 *
 * SETUP (One-time, 2 minutes):
 * 1. Go to https://script.google.com -> New project
 * 2. Delete default code, paste ALL of this file, and click Save (Ctrl+S)
 * 3. Click Deploy -> New deployment -> Select type: Web app
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 4. Click Deploy -> Authorize access -> Copy the Web App URL (ends with /exec)
 * 5. Paste that Web App URL into Admin Panel -> Security & Cloud -> Save Cloud Config!
 */

const FOLDER_NAME = 'RPS_A2Z_DATABASE';
const STUDIO_FOLDER_NAME = 'DESIGNER_STUDIO';
const SHEET_ID = '15EPCSxa59b5yYs4waU7HjpDiKFH_8qXWO50JJZi3J3g';
const SHEET_NAME = 'RPS_A2Z_MASTER_DB';

function getOrCreateStudioFolder_() {
  const props = PropertiesService.getScriptProperties();
  const savedId = props.getProperty('RPS_STUDIO_FOLDER_ID');
  if (savedId) {
    try { return DriveApp.getFolderById(savedId); } catch (e) {}
  }
  const it = DriveApp.getFoldersByName(STUDIO_FOLDER_NAME);
  const folder = it.hasNext() ? it.next() : DriveApp.createFolder(STUDIO_FOLDER_NAME);
  props.setProperty('RPS_STUDIO_FOLDER_ID', folder.getId());
  return folder;
}

function getOrCreateFolder_() {
  const props = PropertiesService.getScriptProperties();
  const savedId = props.getProperty('RPS_FOLDER_ID');
  if (savedId) {
    try { return DriveApp.getFolderById(savedId); } catch (e) {}
  }
  const it = DriveApp.getFoldersByName(FOLDER_NAME);
  const folder = it.hasNext() ? it.next() : DriveApp.createFolder(FOLDER_NAME);
  props.setProperty('RPS_FOLDER_ID', folder.getId());
  return folder;
}

function getOrCreateSheet_() {
  if (SHEET_ID) {
    try { return SpreadsheetApp.openById(SHEET_ID); } catch (e) {}
  }
  try {
    const active = SpreadsheetApp.getActiveSpreadsheet();
    if (active) return active;
  } catch (e) {}
  const props = PropertiesService.getScriptProperties();
  const savedId = props.getProperty('RPS_SHEET_ID');
  if (savedId) {
    try { return SpreadsheetApp.openById(savedId); } catch (e) {}
  }
  const folder = getOrCreateFolder_();
  const files = folder.getFilesByName(SHEET_NAME);
  let ss;
  if (files.hasNext()) {
    ss = SpreadsheetApp.open(files.next());
  } else {
    ss = SpreadsheetApp.create(SHEET_NAME);
    const f = DriveApp.getFileById(ss.getId());
    folder.addFile(f);
    try { DriveApp.getRootFolder().removeFile(f); } catch (e) {}
  }
  props.setProperty('RPS_SHEET_ID', ss.getId());
  return ss;
}

function ensureRpsId_(id, idx) {
  const s = String(id || '').trim();
  if (/^RPS[-_]?/i.test(s)) return s.replace(/^rps[-_]?/i, 'RPS-');
  const digits = s.replace(/\D/g, '');
  if (digits) return 'RPS-' + digits;
  return 'RPS-' + (1001 + (idx || 0));
}

function writeTableSheet_(ss, tabName, headers, rows) {
  let sh = ss.getSheetByName(tabName);
  if (!sh) sh = ss.insertSheet(tabName);
  sh.clearContents();
  const values = [headers].concat(rows);
  if (values.length) sh.getRange(1, 1, values.length, headers.length).setValues(values);
  sh.getRange(1, 1, 1, headers.length).setFontWeight('bold').setBackground('#0F172A').setFontColor('#FFFFFF');
  sh.setFrozenRows(1);
}

function writeOrdersSheet_(ss, orders) {
  const headers = [
    'Order ID', 'Date', 'Time', 'Source', 'Customer ID', 'Customer', 'Mobile',
    'Address', 'Lat', 'Lng', 'Maps Link', 'Category', 'Details', 'Qty',
    'Total', 'Paid', 'Due', 'Kharch', 'Bachat', 'Pay Mode', 'Pay Status',
    'UTR', 'Status', 'Confirmed By', 'Operator', 'Delivery Boy', 'Delivery Status', 'OTP', 'Notes'
  ];
  const rows = (orders || []).map(function (o, i) {
    const id = ensureRpsId_(o.id, i);
    const total = Number(o.total) || 0;
    const paid = Number(o.paid) || 0;
    const kharch = Number(o.kharch) || 0;
    return [
      id, o.date || '', o.orderTime || '', o.source || 'MANUAL',
      o.customerId || '', o.customer || '', o.phone || '', o.address || '',
      o.lat || '', o.lng || '', o.mapsUrl || '',
      o.categoryName || '', o.details || '', Number(o.qty) || 1,
      total, paid, Math.max(0, total - paid), kharch, total - kharch,
      o.payMode || '', o.payStatus || '', o.utr || '',
      o.status || 'Pending', o.confirmedBy || '', o.operator || o.operatorId || '',
      o.deliveryBoyId || '', o.deliveryStatus || '', o.deliveryOtp || '', o.notes || ''
    ];
  });
  writeTableSheet_(ss, 'Orders', headers, rows);
}

function saveRawJsonSnapshot_(folder, name, obj) {
  const text = JSON.stringify(obj);
  const existing = folder.getFilesByName(name);
  if (existing.hasNext()) {
    const file = existing.next();
    file.setContent(text);
    return file.getUrl();
  }
  return folder.createFile(name, text, MimeType.PLAIN_TEXT).getUrl();
}

function doPost(e) {
  try {
    const data = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const folder = getOrCreateFolder_();
    const ss = getOrCreateSheet_();
    const action = data.action || 'sync_all';

    if (action === 'save_studio_file' && data.fileBase64 && data.fileName) {
      const studioFolder = getOrCreateStudioFolder_();
      const cleanName = 'STUDIO_' + new Date().toISOString().slice(0, 10) + '_' + data.fileName;
      const bytes = Utilities.base64Decode(data.fileBase64);
      const blob = Utilities.newBlob(bytes, data.mimeType || 'image/png', cleanName);
      const f = studioFolder.createFile(blob);
      let stSh = ss.getSheetByName('DesignerStudio');
      if (!stSh) {
        stSh = ss.insertSheet('DesignerStudio');
        stSh.appendRow(['Saved At', 'Customer ID', 'Tool', 'File Name', 'Notes', 'Drive Link']);
      }
      stSh.appendRow([new Date().toLocaleString('en-IN'), data.customerId || 'ADMIN', data.tool || 'Studio', cleanName, data.notes || '', f.getUrl()]);
      return jsonOut_({ ok: true, fileUrl: f.getUrl(), studioFolderUrl: studioFolder.getUrl() });
    }

    if (action === 'upload_excel' && data.fileBase64 && data.fileName) {
      const cleanName = 'EXCEL_' + new Date().toISOString().slice(0, 10) + '_' + data.fileName;
      const bytes = Utilities.base64Decode(data.fileBase64);
      const blob = Utilities.newBlob(bytes, data.mimeType || 'application/octet-stream', cleanName);
      const f = folder.createFile(blob);
      let logSh = ss.getSheetByName('ExcelUploads');
      if (!logSh) {
        logSh = ss.insertSheet('ExcelUploads');
        logSh.appendRow(['Uploaded At', 'File Name', 'Rows Imported', 'Drive Link']);
      }
      logSh.appendRow([new Date().toLocaleString('en-IN'), cleanName, Number(data.rowCount) || 0, f.getUrl()]);
      return jsonOut_({ ok: true, fileUrl: f.getUrl(), sheetUrl: ss.getUrl(), folderUrl: folder.getUrl() });
    }

    // Default: sync_all (Orders + Customers + Stock + Sellers + Rent + Expenses + JSON Master Backup)
    if (Array.isArray(data.orders)) writeOrdersSheet_(ss, data.orders);

    if (Array.isArray(data.customers)) {
      writeTableSheet_(ss, 'Customers',
        ['Customer ID', 'Name', 'Mobile', 'Password', 'Aadhaar', 'Email', 'Address', 'City', 'Pincode', 'Lat', 'Lng', 'Maps Link', 'Studio Access'],
        data.customers.map(function (c) {
          return [c.id || '', c.name || '', c.phone || '', c.pass || '', c.aadhaar || '', c.email || '', c.address || '', c.city || '', c.pincode || '', c.lat || '', c.lng || '', c.mapsUrl || '', c.studioAccess ? 'ACTIVE' : 'LOCKED'];
        })
      );
    }

    if (Array.isArray(data.stock)) {
      writeTableSheet_(ss, 'Stock',
        ['ID', 'Name', 'Qty', 'Min Alert', 'Unit', 'Rate', 'Value'],
        data.stock.map(function (s) {
          const q = Number(s.qty) || 0, r = Number(s.rate) || 0;
          return [s.id || '', s.name || '', q, Number(s.min) || 0, s.unit || 'Pcs', r, q * r];
        })
      );
    }

    if (Array.isArray(data.sellers)) {
      writeTableSheet_(ss, 'Sellers',
        ['Date', 'Seller Name', 'Phone', 'Item', 'Qty', 'Price', 'Kharcha', 'Paid', 'Due'],
        data.sellers.map(function (s) {
          const t = (Number(s.price) || 0) + (Number(s.kharcha) || 0);
          return [s.date || '', s.name || '', s.phone || '', s.item || '', Number(s.qty) || 1, Number(s.price) || 0, Number(s.kharcha) || 0, Number(s.paid) || 0, Math.max(0, t - (Number(s.paid) || 0))];
        })
      );
    }

    if (Array.isArray(data.rent)) {
      writeTableSheet_(ss, 'Rent',
        ['Month', 'Branch', 'Rent', 'Electricity', 'Paid', 'Due'],
        data.rent.map(function (r) {
          const t = (Number(r.rent) || 0) + (Number(r.light) || 0);
          return [r.month || '', r.branch || '', Number(r.rent) || 0, Number(r.light) || 0, Number(r.paid) || 0, Math.max(0, t - (Number(r.paid) || 0))];
        })
      );
    }

    if (Array.isArray(data.expenses)) {
      writeTableSheet_(ss, 'Expenses',
        ['Date', 'Title', 'Branch', 'Amount'],
        data.expenses.map(function (x) { return [x.date || '', x.title || '', x.branch || '', Number(x.amount) || 0]; })
      );
    }

    if (Array.isArray(data.operators)) {
      writeTableSheet_(ss, 'Operators',
        ['Operator ID', 'Name', 'Aadhaar', 'Branch', 'PIN'],
        data.operators.map(function (o) { return [o.id || '', o.name || '', o.aadhaar || '', o.branch || '', o.pin || '']; })
      );
    }

    if (Array.isArray(data.deliveryBoys)) {
      writeTableSheet_(ss, 'DeliveryBoys',
        ['Delivery ID', 'Name', 'Mobile', 'Aadhaar', 'PIN'],
        data.deliveryBoys.map(function (d) { return [d.id || '', d.name || '', d.phone || '', d.aadhaar || '', d.pin || '']; })
      );
    }

    if (Array.isArray(data.catalog)) {
      writeTableSheet_(ss, 'Catalog',
        ['Product ID', 'Name', 'Category', 'Price', 'MRP', 'Description', 'Photo Count'],
        data.catalog.map(function (p) {
          var imgs = Array.isArray(p.images) ? p.images.length : (p.image ? 1 : 0);
          return [p.id || '', p.name || '', p.category || '', Number(p.price) || 0, Number(p.mrp) || 0, p.desc || '', imgs];
        })
      );
    }

    if (Array.isArray(data.ads)) {
      writeTableSheet_(ss, 'Ads',
        ['Ad ID', 'Title', 'Tag', 'Subtitle', 'Link', 'Has Image'],
        data.ads.map(function (a) {
          return [a.id || '', a.title || '', a.tag || '', a.subtitle || '', a.link || '', a.image ? 'Yes' : 'No'];
        })
      );
    }

    // Master JSON snapshot in My Drive folder for 100% lossless restore across devices
    saveRawJsonSnapshot_(folder, 'RPS_A2Z_MASTER_BACKUP.json', data);

    return jsonOut_({
      ok: true,
      updatedAt: new Date().toISOString(),
      reason: data.reason || 'auto',
      sheetUrl: ss.getUrl(),
      folderUrl: folder.getUrl()
    });
  } catch (err) {
    return jsonOut_({ ok: false, error: String(err) });
  }
}

function doGet(e) {
  try {
    const folder = getOrCreateFolder_();
    const ss = getOrCreateSheet_();
    const action = (e && e.parameter && e.parameter.action) || 'status';

    if (action === 'pull_all') {
      const files = folder.getFilesByName('RPS_A2Z_MASTER_BACKUP.json');
      if (files.hasNext()) {
        const raw = files.next().getBlob().getDataAsString();
        return ContentService.createTextOutput(raw).setMimeType(ContentService.MimeType.JSON);
      }
      return jsonOut_({ ok: true, empty: true, sheetUrl: ss.getUrl(), folderUrl: folder.getUrl() });
    }

    return jsonOut_({
      ok: true,
      server: 'RPS A2Z SERVICES Google Drive Master DB',
      folderUrl: folder.getUrl(),
      sheetUrl: ss.getUrl()
    });
  } catch (err) {
    return jsonOut_({ ok: false, error: String(err) });
  }
}

function jsonOut_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
