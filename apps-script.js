// ════════════════════════════════════════════════════════
// apps-script.js — Dán vào Google Apps Script
// Extensions → Apps Script → Xóa code cũ → Dán vào → Deploy
// ════════════════════════════════════════════════════════

const ORDERS_SHEET_ID = 'YOUR_ORDERS_SHEET_ID'; // ← Thay bằng ID file Orders

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    saveOrder(data);
    return ContentService
      .createTextOutput(JSON.stringify({ success: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ success: false, error: err.message }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function saveOrder(data) {
  const ss  = SpreadsheetApp.openById(ORDERS_SHEET_ID);
  const now = new Date();
  const tab = `orders_${now.getFullYear()}_${String(now.getMonth() + 1).padStart(2, '0')}`;

  let sheet = ss.getSheetByName(tab);
  if (!sheet) {
    sheet = ss.insertSheet(tab);
    sheet.getRange(1, 1, 1, 9).setValues([[
      'order_id', 'date', 'customer_name', 'phone',
      'address', 'items', 'total', 'status', 'note'
    ]]);
    sheet.getRange(1, 1, 1, 9)
      .setBackground('#FF6B35')
      .setFontColor('white')
      .setFontWeight('bold');
    sheet.setFrozenRows(1);
  }

  sheet.appendRow([
    data.order_id,
    data.date,
    data.customer_name,
    data.phone,
    data.address,
    data.items,
    data.total,
    data.status || 'Chờ xác nhận',
    data.note   || '',
  ]);

  sheet.autoResizeColumns(1, 9);
}

// Chạy hàm này để test trước khi deploy
function testSaveOrder() {
  saveOrder({
    order_id:      'MB-TEST-001',
    date:          new Date().toLocaleString('vi-VN'),
    customer_name: 'Nguyễn Thị Test',
    phone:         '0909 123 456',
    address:       '123 Đường ABC, Quận 1, TP.HCM',
    items:         'Sữa Nan Optipro x1 | Tã Pampers x2',
    total:         939000,
    status:        'Chờ xác nhận',
    note:          'Giao giờ hành chính',
  });
  Logger.log('✅ Test order saved!');
}
