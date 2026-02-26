// ════════════════════════════════════════
// checkout.js — Đặt hàng & thanh toán
// ════════════════════════════════════════

function goCheckout() {
  toggleCart();

  // Render order summary
  const items = S.cart;
  const total = items.reduce((s, i) => s + i.price * i.qty, 0);

  document.getElementById('coItems').innerHTML = items.map(item => `
    <div class="co-item">
      <img src="${item.img || 'https://placehold.co/60x60/FFF6EC/FF6B35?text=SP'}"
           alt="${item.name}"
           onerror="this.src='https://placehold.co/60x60/FFF6EC/FF6B35?text=SP'"/>
      <div style="flex:1">
        <div class="co-item-n">${item.name}</div>
        <div class="co-item-m">x${item.qty}</div>
      </div>
      <div class="co-item-p">${fmt(item.price * item.qty)}</div>
    </div>`).join('');

  document.getElementById('coTot').textContent = fmt(total);
  showPage('co');
}

async function submitOrder(e) {
  e.preventDefault();
  const btn = document.getElementById('submitBtn');
  btn.textContent = '⏳ Đang xử lý...';
  btn.disabled = true;

  const oid   = 'MB' + Date.now().toString().slice(-8);
  const total = S.cart.reduce((s, i) => s + i.price * i.qty, 0);

  const order = {
    order_id:      oid,
    date:          new Date().toLocaleString('vi-VN'),
    customer_name: document.getElementById('oName').value,
    phone:         document.getElementById('oPhone').value,
    address:       document.getElementById('oAddr').value,
    note:          document.getElementById('oNote').value,
    items:         S.cart.map(i => `${i.name} x${i.qty}`).join(' | '),
    total,
    status:        'Chờ xác nhận',
  };

  // Gửi lên Google Apps Script
  try {
    if (CFG.SCRIPT_URL !== 'YOUR_APPS_SCRIPT_URL') {
      fetch(CFG.SCRIPT_URL, {
        method:  'POST',
        mode:    'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(order),
      });
    }
  } catch {}

  // Tạo link Zalo kèm nội dung đơn điền sẵn
  const zalo = (S.settings.zalo || S.settings.phone || '0909000000').replace(/\s/g, '');
  const msg  = encodeURIComponent(
    `ĐH #${oid}\n` +
    `Khách: ${order.customer_name}\n` +
    `SĐT: ${order.phone}\n` +
    `ĐC: ${order.address}\n` +
    `SP: ${order.items}\n` +
    `Tổng: ${fmt(total)}\n` +
    `Ghi chú: ${order.note || 'Không có'}`
  );

  // Xong — xóa giỏ, chuyển trang thành công
  S.cart = [];
  saveCart();
  renderCartUI();

  document.getElementById('okId').textContent   = `Mã đơn: #${oid}`;
  document.getElementById('okZalo').href = `https://zalo.me/${zalo}?text=${msg}`;

  showPage('ok');

  btn.textContent = '✅ Xác nhận đặt hàng';
  btn.disabled    = false;
}
