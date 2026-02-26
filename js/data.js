// ════════════════════════════════════════
// data.js — Tải dữ liệu từ Google Sheet
// ════════════════════════════════════════

async function loadData() {
  if (Date.now() - S.cacheTime < CFG.CACHE_MS && S.products.length) return;
  if (CFG.SHEET_ID === 'YOUR_CATALOG_SHEET_ID') {
    applyDemoData(); return;
  }
  try {
    const base = `https://docs.google.com/spreadsheets/d/${CFG.SHEET_ID}/gviz/tq?tqx=out:csv&sheet=`;
    const [p, c, k, t] = await Promise.all([
      fetchCSV(base + 'products'),
      fetchCSV(base + 'categories'),
      fetchCSV(base + 'campaigns'),
      fetchCSV(base + 'settings'),
    ]);
    S.products    = csvToRows(p).filter(r => r.status !== 'hidden' && r.id);
    S.categories  = csvToRows(c).filter(r => r.id).sort((a,b) => (+a.order||99) - (+b.order||99));
    S.campaigns   = csvToRows(k).filter(r => {
      if (!r.id) return false;
      const now = Date.now();
      const s = r.start_date ? new Date(r.start_date).getTime() : 0;
      const e = r.end_date   ? new Date(r.end_date).getTime()   : 9e15;
      return now >= s && now <= e;
    });
    const settRows = csvToRows(t);
    S.settings = {};
    settRows.forEach(r => { if (r.key) S.settings[r.key] = r.value || ''; });
    S.cacheTime = Date.now();
    console.log(`✅ Loaded: ${S.products.length} sản phẩm, ${S.categories.length} danh mục`);
  } catch(e) {
    console.warn('⚠️ Không thể tải Sheet, dùng demo data.', e.message);
    if (window.location.protocol === 'file:') showCORSBanner();
    applyDemoData();
  }
}

async function fetchCSV(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return r.text();
}

// ── CSV Parser ──────────────────────────
function csvToRows(csv) {
  if (!csv?.trim()) return [];
  const lines = csv.trim().split('\n');
  if (lines.length < 2) return [];
  const headers = parseCSVLine(lines[0]).map(h => h.toLowerCase().trim());
  return lines.slice(1)
    .map(line => {
      const vals = parseCSVLine(line);
      const obj  = {};
      headers.forEach((h, i) => obj[h] = (vals[i] || '').trim());
      return obj;
    })
    .filter(r => Object.values(r).some(v => v));
}

function parseCSVLine(line) {
  const result = [];
  let cur = '', inQ = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQ && line[i+1] === '"') { cur += '"'; i++; }
      else inQ = !inQ;
    } else if (ch === ',' && !inQ) {
      result.push(cur); cur = '';
    } else cur += ch;
  }
  result.push(cur);
  return result;
}

// ── CORS banner khi mở file:// ──────────
function showCORSBanner() {
  const bar = document.createElement('div');
  bar.style.cssText = 'position:fixed;bottom:0;left:0;right:0;z-index:9999;background:#1E1E1E;color:#fff;padding:12px 20px;font-size:.85rem;font-family:Nunito,sans-serif;display:flex;align-items:center;gap:10px;flex-wrap:wrap;box-shadow:0 -4px 20px rgba(0,0,0,.3)';
  bar.innerHTML = `
    <span>⚠️ <b>Mở file qua HTTP để kết nối Google Sheet:</b></span>
    <code style="background:#333;padding:2px 8px;border-radius:4px">VS Code → Live Server</code>
    <code style="background:#333;padding:2px 8px;border-radius:4px">npx serve .</code>
    <code style="background:#333;padding:2px 8px;border-radius:4px">python -m http.server</code>
    <button onclick="this.parentElement.remove()" style="margin-left:auto;color:#aaa;font-size:1.3rem;background:none;border:none;cursor:pointer;flex-shrink:0">×</button>`;
  document.body.appendChild(bar);
}

// ── Demo data ───────────────────────────
function applyDemoData() {
  const d = getDemoData();
  S.products   = d.products;
  S.categories = d.categories;
  S.campaigns  = d.campaigns;
  S.settings   = d.settings;
  S.cacheTime  = Date.now();
}

function getDemoData() {
  return {
    settings: {
      shop_name: 'MamaBé Store',
      phone: '0909 000 000',
      zalo: '0909000000',
      facebook: 'https://facebook.com/mamabe.store',
      announcement: '🎉 Freeship đơn từ 300k! Flash sale cuối tuần giảm đến 30%',
    },
    categories: [
      {id:'sua',    name:'Sữa & Dinh dưỡng',   icon:'🥛', order:1},
      {id:'ta',     name:'Tã & Bỉm',            icon:'🧸', order:2},
      {id:'quanao', name:'Quần áo bé',           icon:'👗', order:3},
      {id:'docho',  name:'Đồ chơi',              icon:'🎠', order:4},
      {id:'chamsoc',name:'Chăm sóc da bé',       icon:'🧴', order:5},
      {id:'dungcu', name:'Dụng cụ & Phụ kiện',   icon:'🍼', order:6},
      {id:'me',     name:'Dành cho Mẹ',          icon:'💛', order:7},
    ],
    campaigns: [
      {id:'1', title:'Flash Sale Cuối Tuần 🔥', description:'Giảm mạnh T7 & CN!',           discount_percent:30, start_date:'', end_date:''},
      {id:'2', title:'Freeship Toàn Quốc 🚚',   description:'Miễn phí ship đơn từ 300.000đ', discount_percent:0,  start_date:'', end_date:''},
    ],
    products: [
      {id:'1', name:'Sữa bột Nan Optipro số 1 — 800g',           category:'sua',     price:485000, sale_price:389000, image_url:'https://placehold.co/400x400/FFF0DC/FF6B35?text=Nan+Optipro',  description:'Sữa công thức cho trẻ 0-6 tháng, DHA và Prebiotics giúp bé phát triển toàn diện.', status:'active', featured:'true',  tags:'bán chạy'},
      {id:'2', name:'Tã quần Pampers Premium size M — 62 miếng', category:'ta',      price:320000, sale_price:275000, image_url:'https://placehold.co/400x400/E8F4FF/4A90E2?text=Pampers',      description:'Tã siêu mỏng, thấm hút 12 tiếng, mềm mại không hăm da bé.',                     status:'active', featured:'true',  tags:'bán chạy,hot'},
      {id:'3', name:'Bộ quần áo sơ sinh cotton 100% — set 5 bộ',category:'quanao',  price:250000, sale_price:'',     image_url:'https://placehold.co/400x400/FFF0F5/FF69B4?text=Cotton+Set',   description:'Cotton 100% thoáng mát, an toàn cho da nhạy cảm của bé sơ sinh.',                 status:'active', featured:'true',  tags:'mới'},
      {id:'4', name:'Máy hút sữa điện đôi Medela Pump In Style', category:'me',      price:3200000,sale_price:2750000,image_url:'https://placehold.co/400x400/FFF8DC/FFD700?text=Medela',       description:'Máy hút sữa điện đôi, công nghệ 2-Phase mô phỏng tự nhiên bú mẹ.',              status:'active', featured:'true',  tags:'bán chạy'},
      {id:'5', name:'Đồ chơi gặm nướu silicon an toàn',          category:'docho',   price:89000,  sale_price:'',     image_url:'https://placehold.co/400x400/F0FFF0/32CD32?text=Teether',      description:'Gặm nướu an toàn cho bé từ 3 tháng, silicon không BPA.',                         status:'active', featured:'false', tags:'mới'},
      {id:'6', name:"Sữa tắm gội Johnson's Baby 2in1 — 500ml",   category:'chamsoc', price:125000, sale_price:99000,  image_url:'https://placehold.co/400x400/F0F8FF/87CEEB?text=Johnson',      description:'Dịu nhẹ, không cay mắt, phù hợp da nhạy cảm từ sơ sinh.',                       status:'active', featured:'false', tags:'bán chạy'},
      {id:'7', name:'Bình sữa Pigeon cổ rộng PP — 240ml',        category:'dungcu',  price:180000, sale_price:'',     image_url:'https://placehold.co/400x400/FFF5EE/FF7F50?text=Pigeon',       description:'Cổ rộng dễ cầm, núm ty mềm mô phỏng ti mẹ giúp bé bú dễ dàng.',                 status:'active', featured:'false', tags:''},
      {id:'8', name:'Sữa bột Similac Gain Plus 4 — 1.7kg',       category:'sua',     price:698000, sale_price:620000, image_url:'https://placehold.co/400x400/FFFACD/FFD700?text=Similac',      description:'Cho trẻ 2-6 tuổi, EyeQ Plus với DHA, Lutein và Vitamin E.',                      status:'active', featured:'false', tags:''},
      {id:'9', name:'Tã dán Merries sơ sinh NB — 90 miếng',      category:'ta',      price:310000, sale_price:285000, image_url:'https://placehold.co/400x400/E8F4FF/5B9BD5?text=Merries',      description:'Tã dán siêu mềm Nhật Bản, bề mặt thoáng ngăn hăm hiệu quả.',                    status:'active', featured:'false', tags:'bán chạy'},
      {id:'10',name:'Địu em bé Ergobaby 360 — màu Navy',         category:'dungcu',  price:2890000,sale_price:2450000,image_url:'https://placehold.co/400x400/EEF0FF/4B0082?text=Ergobaby',     description:'Đa tư thế, hỗ trợ hông M-shape đúng chuẩn, dùng từ 0-48 tháng.',                status:'active', featured:'false', tags:'hot'},
      {id:'11',name:'Kem chống hăm Bepanthen — 100g',            category:'chamsoc', price:145000, sale_price:'',     image_url:'https://placehold.co/400x400/F5FFF5/228B22?text=Bepanthen',    description:'Điều trị hăm tã hiệu quả, dịu nhẹ an toàn cho sơ sinh.',                        status:'active', featured:'false', tags:'bán chạy'},
      {id:'12',name:'Xe đẩy Combi F2 Plus — màu hồng',           category:'dungcu',  price:4500000,sale_price:3980000,image_url:'https://placehold.co/400x400/FFF0F5/FF69B4?text=Combi',        description:'Xe đẩy nhẹ siêu gọn Nhật, gập 1 tay, mái che UPF50+.',                          status:'active', featured:'false', tags:'hot'},
      {id:'13',name:'Áo ngực cho con bú Wacoal — size M',        category:'me',      price:380000, sale_price:320000, image_url:'https://placehold.co/400x400/FFF5EE/FF7F50?text=Wacoal',       description:'Cotton mềm mại, thiết kế tiện lợi cho mẹ đang cho con bú.',                      status:'active', featured:'false', tags:'mới'},
      {id:'14',name:'Bộ xếp hình Lego Duplo 3+ — 45 mảnh',       category:'docho',   price:650000, sale_price:'',     image_url:'https://placehold.co/400x400/FFFFF0/FFD700?text=Duplo',        description:'Xếp hình an toàn cho bé 3+ tuổi, phát triển tư duy sáng tạo.',                  status:'active', featured:'false', tags:'mới'},
      {id:'15',name:'Máy tiệt trùng bình sữa Philips Avent',     category:'dungcu',  price:1250000,sale_price:990000, image_url:'https://placehold.co/400x400/F0F8FF/4169E1?text=Avent',        description:'Tiệt trùng hơi nước, diệt 99.9% vi khuẩn trong 6 phút.',                        status:'active', featured:'false', tags:'bán chạy'},
      {id:'16',name:'Ghế ăn dặm Richell đa năng',                category:'dungcu',  price:1890000,sale_price:'',     image_url:'https://placehold.co/400x400/FFF5EE/8B4513?text=Richell',      description:'Điều chỉnh nhiều độ cao, khay tháo rời dễ vệ sinh.',                            status:'active', featured:'false', tags:'mới'},
    ],
  };
}
