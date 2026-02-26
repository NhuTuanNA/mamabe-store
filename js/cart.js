// ════════════════════════════════════════
// cart.js — Giỏ hàng
// ════════════════════════════════════════

function addToCart(id, btn) {
  const p = S.products.find(p => String(p.id) === String(id));
  if (!p) return;

  const existing = S.cart.find(i => i.id === id);
  if (existing) {
    existing.qty++;
  } else {
    S.cart.push({
      id,
      name:  p.name,
      price: +p.sale_price || +p.price,
      img:   p.image_url,
      qty:   1,
    });
  }

  saveCart();
  renderCartUI();
  showToast(`✅ Đã thêm "${p.name.slice(0, 22)}..." vào giỏ`);

  if (btn) {
    btn.textContent = '✓ Đã thêm!';
    btn.classList.add('done');
    setTimeout(() => {
      btn.textContent = '🛒 Thêm vào giỏ';
      btn.classList.remove('done');
    }, 1500);
  }
}

function updateCartQty(id, delta) {
  const item = S.cart.find(i => i.id === id);
  if (!item) return;
  item.qty = Math.max(1, item.qty + delta);
  saveCart();
  renderCartUI();
}

function removeFromCart(id) {
  S.cart = S.cart.filter(i => i.id !== id);
  saveCart();
  renderCartUI();
}

function saveCart() {
  localStorage.setItem('mb_cart', JSON.stringify(S.cart));
}

function toggleCart() {
  document.getElementById('cartSide').classList.toggle('on');
  document.getElementById('cartOvl').classList.toggle('on');
}

function renderCartUI() {
  const count = S.cart.reduce((s, i) => s + i.qty, 0);
  document.getElementById('cartN').textContent = count;

  const body = document.getElementById('cartBody');
  const foot = document.getElementById('cartFoot');

  if (!S.cart.length) {
    body.innerHTML = '<div class="cart-empty">🛒 Giỏ hàng trống</div>';
    foot.style.display = 'none';
    return;
  }

  foot.style.display = 'block';
  body.innerHTML = S.cart.map(item => `
    <div class="ci">
      <img src="${item.img || 'https://placehold.co/80x80/FFF6EC/FF6B35?text=SP'}"
           alt="${item.name}"
           onerror="this.src='https://placehold.co/80x80/FFF6EC/FF6B35?text=SP'"/>
      <div class="ci-inf">
        <div class="ci-name">${item.name}</div>
        <div class="ci-price">${fmt(item.price * item.qty)}</div>
        <div class="ci-qty">
          <button class="qbtn" onclick="updateCartQty('${item.id}', -1)">−</button>
          <span>${item.qty}</span>
          <button class="qbtn" onclick="updateCartQty('${item.id}', 1)">+</button>
          <button class="ci-del" onclick="removeFromCart('${item.id}')">🗑️</button>
        </div>
      </div>
    </div>`).join('');

  const total = S.cart.reduce((s, i) => s + i.price * i.qty, 0);
  document.getElementById('cartTot').textContent = fmt(total);
}
