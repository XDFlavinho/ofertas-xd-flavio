// Estado global compartilhado + utilitários + índice de busca sob demanda.
// Mantém os nomes usados pelo conta-sync.js: P, favSet, favs, store, render(), syncFavs.
var cat = '', onlyFav = false, lim = 24, inicio = 0;
var PAGE = 24, CAP = 96;

var store = {
  get: function (k, d) { try { return localStorage.getItem(k) ?? d; } catch (e) { return d; } },
  set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
};

var favs = [];
try { favs = JSON.parse(store.get('favs', '[]')); } catch (e) { favs = []; }
if (!Array.isArray(favs)) favs = [];
favs = favs.filter(function (n) { return Number.isInteger(n) && n >= 0 && n < P.length; }).slice(0, 500);
var favSet = new Set(favs);

function norm(t) {
  return (t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}
function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
// Links de oferta usam o valor original (sem normalizar/encurtar). Só https.
function linkValido(p) {
  return !!(p && typeof p.link === 'string' && /^https:\/\//i.test(p.link));
}
function imgValida(p) {
  return !!(p && typeof p.img === 'string' && (/^https:\/\//i.test(p.img) || /^data:image\/(png|jpe?g|webp|gif);base64,/i.test(p.img)));
}
// Mantém o contrato de urlSegura para imagens/links; nunca inventa link.
function urlSegura(u) {
  if (typeof u !== 'string') return '#';
  if (/^https:\/\//i.test(u) || /^data:image\/(png|jpe?g|webp|gif);base64,/i.test(u)) return u;
  return '#';
}
function precoNum(p) {
  var n = typeof p.num === 'number' ? p.num : parseFloat(String(p.num == null ? '' : p.num).replace(',', '.'));
  return Number.isFinite(n) ? n : 0;
}

// Índices e selo (%) calculados uma única vez, sem tocar no formato dos dados.
var _idx = null, _idxPos = 0, _idxPronto = false;
for (var _k = 0; _k < P.length; _k++) {
  var _p = P[_k];
  _p._i = _k;
  var _m = String(_p.badge || '').match(/(\d+)%/);
  _p._off = _m ? +_m[1] : 0;
}

function _idxBloco() {
  if (_idxPronto) return;
  if (!_idx) { _idx = new Array(P.length); _idxPos = 0; }
  var fim = Math.min(P.length, _idxPos + 1500);
  for (; _idxPos < fim; _idxPos++) {
    var p = P[_idxPos];
    _idx[_idxPos] = norm(p.title + ' ' + p.desc + ' ' + p.cat + ' ' + p.store);
  }
  if (_idxPos < P.length) setTimeout(_idxBloco, 30);
  else _idxPronto = true;
}
function idxIniciar() {
  if (_idx || _idxPronto) return;
  _idx = new Array(P.length); _idxPos = 0;
  setTimeout(_idxBloco, 220);
}
function idxTerminar() {
  if (_idxPronto) return;
  if (!_idx) { _idx = new Array(P.length); _idxPos = 0; }
  for (; _idxPos < P.length; _idxPos++) {
    var p = P[_idxPos];
    _idx[_idxPos] = norm(p.title + ' ' + p.desc + ' ' + p.cat + ' ' + p.store);
  }
  _idxPronto = true;
}
function idxContem(i, q) {
  return !!(_idx && _idx[i] && _idx[i].indexOf(q) >= 0);
}

// Categorias na mesma ordem do projeto original.
var cats = ['', ...['Roupas Femininas', 'Roupas Masculinas'].filter(function (c) { return P.some(function (p) { return p.cat === c; }); }),
  ...[...new Set(P.map(function (p) { return p.cat; }))].filter(function (c) { return c !== 'Roupas Femininas' && c !== 'Roupas Masculinas'; })];

// Ícones SVG (traço, sem emoji como ícone).
var IC = {
  heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 20.3s-7.5-4.6-7.5-10.1A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.6c0 5.5-7.5 10.1-7.5 10.1Z"/></svg>',
  wa: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.2 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.9-1.2-4.7-4.1-4.9-4.3-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.4 1.8 2.2 1.2 1.1 2.3 1.5 2.6 1.6.3.1.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2.1 1c.3.2.5.3.6.4 0 .1 0 .7-.2 1.2Z"/></svg>',
  share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/><path d="m8.4 10.7 7.2-4.3M8.4 13.3l7.2 4.3"/></svg>',
  ticket: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4Z"/><path d="M14 7v2M14 11v2M14 15v2" stroke-linecap="round"/></svg>',
  copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  photo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="m4 17 5-4.5 3.5 3 2.5-2 5 4"/></svg>'
};
