// ════════════════════════════════════════
// products.js — Hiển thị & lọc sản phẩm
// ════════════════════════════════════════

// ── Product card HTML ────────────────────
function cardHTML(p) {
  const sale   = +p.sale_price;
  const orig   = +p.price;
  const hasSale = sale && sale < orig;
  const isOut  = String(p.status).toLowerCase() === 'out';
  const tags   = String(p.tags || '').split(',').map(t => t.trim()).filter(Boolean);
  const pct    = hasSale ? Math.round((1 - sale / orig) * 100) : 0;
  const img    = p.image_url || `https://placehold.co/400x400/FFF6EC/FF6B35?text=${encodeURIComponent((p.name||'SP').slice(0,8))}`;

  const badges = [
    isOut    ? '<span class="badge b-out">Hết hàng</span>'   : (hasSale ? `<span class="badge b-sale">-${pct}%</span>` : ''),
    tags.includes('mới')                             ? '<span class="badge b-new">Mới</span>'       : '',
    (tags.includes('bán chạy') || tags.includes('hot')) ? '<span class="badge b-hot">🔥 Hot</span>' : '',
  ].join('');

  return `
    <div class="pcard" onclick="openDetail('${p.id}')">
      <div class="pcard-img">
        <img src="${img}" alt="${p.name}" loading="lazy"
             onerror="this.src='https://placehold.co/400x400/FFF6EC/FF6B35?text=MamaBé'"/>
        <div class="badges">${badges}</div>
      </div>
      <div class="pcard-inf">
        <div class="pcard-name">${p.name}</div>
        <div class="price-row">
          ${hasSale
            ? `<span class="p-sale">${fmt(sale)}</span><span class="p-orig">${fmt(orig)}</span>`
            : `<span class="p-only">${fmt(orig)}</span>`}
        </div>
        <button class="btn-add" ${isOut ? 'disabled' : ''}
          onclick="event.stopPropagation(); addToCart('${p.id}', this)">
          ${isOut ? 'Hết hàng' : '🛒 Thêm vào giỏ'}
        </button>
      </div>
    </div>`;
}

// ── Apply filter + sort ──────────────────
function applyFilter() {
  let f = [...S.products];

  if (S.cat !== 'all') {
    f = f.filter(p => String(p.category) === String(S.cat));
  }
  if (S.q) {
    const q = S.q.toLowerCase();
    f = f.filter(p => (p.name + p.description + p.tags).toLowerCase().includes(q));
  }

  if (S.sort === 'asc')  f.sort((a, b) => ep(a) - ep(b));
  else if (S.sort === 'desc') f.sort((a, b) => ep(b) - ep(a));
  else if (S.sort === 'new')  f.sort((a, b) => Number(b.id) - Number(a.id));

  S.filtered = f;

  // Update section title
  const title = document.getElementById('shopTitle');
  if (S.q) {
    title.textContent = `🔍 "${S.q}"`;
  } else if (S.cat !== 'all') {
    const cat = S.categories.find(c => String(c.id) === String(S.cat));
    title.textContent = `${cat?.icon || '📦'} ${cat?.name || ''}`;
  } else {
    title.textContent = '🛍️ Tất cả sản phẩm';
  }

  renderProducts();
  renderPager();
}

function renderProducts() {
  const grid  = document.getElementById('gridMain');
  const start = (S.page - 1) * CFG.PER_PAGE;
  const slice = S.filtered.slice(start, start + CFG.PER_PAGE);

  if (!slice.length) {
    grid.innerHTML = '<div class="no-res">😔 Không tìm thấy sản phẩm nào</div>';
    return;
  }
  grid.innerHTML = slice.map(cardHTML).join('');
}

function renderPager() {
  const total = Math.ceil(S.filtered.length / CFG.PER_PAGE);
  const pg = document.getElementById('pager');
  if (total <= 1) { pg.innerHTML = ''; return; }
  pg.innerHTML = Array.from({ length: total }, (_, i) => i + 1)
    .map(i => `<button class="pg-btn${i === S.page ? ' on' : ''}" onclick="goPage(${i})">${i}</button>`)
    .join('');
}

function renderFeatured() {
  const feat = S.products.filter(p => String(p.featured).toLowerCase() === 'true').slice(0, 6);
  const sec  = document.getElementById('secFeatured');
  const grid = document.getElementById('gridFeat');

  if (!feat.length) { sec.style.display = 'none'; return; }
  sec.style.display = '';
  grid.innerHTML = feat.map(cardHTML).join('');
}

// ── Product Detail ───────────────────────
function openDetail(id) {
  const p = S.products.find(p => String(p.id) === String(id));
  if (!p) return;

  S.dqty = 1;
  const sale    = +p.sale_price;
  const orig    = +p.price;
  const hasSale = sale && sale < orig;
  const isOut   = String(p.status).toLowerCase() === 'out';
  const tags    = String(p.tags || '').split(',').map(t => t.trim()).filter(Boolean);
  const cat     = S.categories.find(c => String(c.id) === String(p.category));
  const img     = p.image_url || `https://placehold.co/600x600/FFF6EC/FF6B35?text=${encodeURIComponent((p.name||'SP').slice(0,10))}`;
  const pct     = hasSale ? Math.round((1 - sale / orig) * 100) : 0;

  document.getElementById('detContent').innerHTML = `
    <div>
      <img class="det-img" src="${img}" alt="${p.name}"
           onerror="this.src='https://placehold.co/600x600/FFF6EC/FF6B35?text=MamaBé'"/>
    </div>
    <div>
      <div class="det-cat">${cat?.icon || '📦'} ${cat?.name || ''}</div>
      <h1 class="det-name">${p.name}</h1>
      <div class="det-price-row">
        ${hasSale
          ? `<span class="det-sale">${fmt(sale)}</span>
             <span class="det-orig">${fmt(orig)}</span>
             <span class="badge b-sale">-${pct}%</span>`
          : `<span class="det-sale">${fmt(orig)}</span>`}
      </div>
      ${p.description ? `<div class="det-desc">${p.description}</div>` : ''}
      ${tags.length ? `<div class="det-tags">${tags.map(t => `<span class="tag">${t}</span>`).join('')}</div>` : ''}
      <div class="det-qty-row">
        <label>Số lượng:</label>
        <div class="qty-ctl">
          <button class="qbtn" onclick="changeDetailQty(-1)">−</button>
          <span class="qty-val" id="dqtyVal">1</span>
          <button class="qbtn" onclick="changeDetailQty(1)">+</button>
        </div>
      </div>
      <button class="btn-pri" style="width:100%;justify-content:center"
        ${isOut ? 'disabled' : ''} onclick="addFromDetail('${p.id}')">
        ${isOut ? 'Hết hàng' : '🛒 Thêm vào giỏ'}
      </button>
    </div>`;

  showPage('det');
}

function changeDetailQty(d) {
  S.dqty = Math.max(1, S.dqty + d);
  const el = document.getElementById('dqtyVal');
  if (el) el.textContent = S.dqty;
}

function addFromDetail(id) {
  for (let i = 0; i < S.dqty; i++) addToCart(id, null);
  S.dqty = 1;
  const el = document.getElementById('dqtyVal');
  if (el) el.textContent = 1;
}
