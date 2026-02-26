// ════════════════════════════════════════
// ui.js — Giao diện, điều hướng, render layout
// ════════════════════════════════════════

// ── Page routing ─────────────────────────
// currentPage: 'home' | 'det' | 'co' | 'ok'
let currentPage = 'home';

function showPage(page) {
  currentPage = page;
  const map = { home: 'pgHome', det: 'pgDet', co: 'pgCo', ok: 'pgOk' };
  Object.entries(map).forEach(([key, id]) => {
    document.getElementById(id).style.display = key === page ? '' : 'none';
  });
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function goHome() {
  showPage('home');
  // Re-render products để đảm bảo grid luôn đúng sau khi back
  renderProducts();
  renderPager();
}

// ── Navigation / filter ──────────────────
function filterCat(id, btn) {
  S.cat  = id;
  S.page = 1;
  S.q    = '';

  // Reset search inputs
  document.querySelectorAll('#srch, .mob-search input').forEach(el => el.value = '');

  // Update active button
  document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('on'));
  if (btn) {
    btn.classList.add('on');
  } else {
    // Tìm button khớp id để active (khi gọi từ footer)
    document.querySelectorAll('.cat-btn').forEach(b => {
      const isAll  = id === 'all' && b.textContent.includes('Tất cả');
      const hasId  = b.dataset.catid === String(id);
      if (isAll || hasId) b.classList.add('on');
    });
  }

  applyFilter();

  // Nếu đang ở trang khác thì về home, rồi scroll xuống shop
  if (currentPage !== 'home') {
    showPage('home');
  }
  setTimeout(() => scrollToShop(), 50);
}

function doSearch(q) {
  S.q    = q;
  S.page = 1;
  applyFilter();
}

function doSort(v) {
  S.sort = v;
  S.page = 1;
  renderProducts();
  renderPager();
}

function goPage(p) {
  S.page = p;
  renderProducts();
  renderPager();
  scrollToShop();
}

function scrollToShop() {
  document.getElementById('secShop')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ── Render layout sections ───────────────
function renderCatNav() {
  const nav = document.getElementById('catNav');
  const ftc = document.getElementById('ftrCat');
  nav.innerHTML = `<button class="cat-btn on" onclick="filterCat('all', this)">🏠 Tất cả</button>`;
  ftc.innerHTML = '';

  S.categories.forEach(cat => {
    // Header nav button
    const btn = document.createElement('button');
    btn.className       = 'cat-btn';
    btn.dataset.catid   = cat.id;
    btn.textContent     = `${cat.icon || '📦'} ${cat.name}`;
    btn.onclick         = function () { filterCat(cat.id, this); };
    nav.appendChild(btn);

    // Footer link
    const a = document.createElement('a');
    a.href      = '#';
    a.textContent = cat.name;
    a.onclick   = e => { e.preventDefault(); filterCat(cat.id, null); };
    ftc.appendChild(a);
  });
}

function renderCampaigns() {
  const sec = document.getElementById('campaigns');
  if (!S.campaigns.length) { sec.style.display = 'none'; return; }
  sec.style.display = '';
  sec.innerHTML = S.campaigns.map(c => `
    <div class="camp">
      <h3>${c.title}</h3>
      <p>${c.description}</p>
      ${c.discount_percent ? `<span class="camp-badge">Giảm ${c.discount_percent}%</span>` : ''}
    </div>`).join('');
}

function applySettings() {
  const s = S.settings;
  const phone = s.phone || '0909 000 000';

  if (s.announcement) document.getElementById('ann-txt').textContent = s.announcement;
  if (s.shop_name)    document.title = s.shop_name + ' — Mẹ & Bé Yêu';

  // Phone links
  document.getElementById('fPhoneTxt').textContent = phone;
  const tel = 'tel:' + phone.replace(/\s/g, '');
  document.getElementById('btnCall').href = tel;
  document.getElementById('fPhone').href  = tel;

  // Social links
  if (s.facebook) document.getElementById('fFb').href = s.facebook;
  const z = (s.zalo || '').replace(/\s/g, '');
  if (z) {
    document.getElementById('fZalo').href    = 'https://zalo.me/' + z;
    document.getElementById('heroZalo').href = 'https://zalo.me/' + z;
  }
}

// ── Toast notification ───────────────────
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove('show'), 2500);
}

// Alias ngắn
const toast = showToast;

// ── Format helpers ───────────────────────
function fmt(n) {
  return Number(n).toLocaleString('vi-VN') + 'đ';
}

function ep(p) {
  const s = +p.sale_price, o = +p.price;
  return (s && s < o) ? s : o;
}

// ── Full init render ─────────────────────
function renderAll() {
  applySettings();
  renderCatNav();
  renderCampaigns();
  renderFeatured();
  applyFilter();
  renderCartUI();
}
