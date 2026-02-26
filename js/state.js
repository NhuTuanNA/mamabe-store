// ════════════════════════════════════════
// state.js — Trạng thái toàn cục
// ════════════════════════════════════════

const CFG = {
  //SHEET_ID: '1FdPd2DlMvfGwMecqpMc6d_fKF-NC2KnAf6MXWWDZEPw',       // ← ID Google Sheet Catalog
  //SCRIPT_URL: 'https://script.google.com/macros/s/AKfycbybT7Jpd1UrR6tomh-HAjs44FXwhqBLkf0WhnreDbZ7ETOZoE6XnneSN_ZXVBa2ZcjW/exec',      // ← URL Google Apps Script
  PER_PAGE: 12,
  CACHE_MS: 5 * 60 * 1000,
};

const S = {
  // Data
  products: [],
  categories: [],
  campaigns: [],
  settings: {},

  // Cart
  cart: JSON.parse(localStorage.getItem('mb_cart') || '[]'),

  // Filter & pagination
  page: 1,
  cat: 'all',
  q: '',
  sort: '',
  filtered: [],

  // Cache
  cacheTime: 0,

  // Detail page qty
  dqty: 1,
};
