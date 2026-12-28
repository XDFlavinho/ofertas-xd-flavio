// Lojas: metadados oficiais (assets/), contagens reais, chips e select de loja.
var STORE_META = {
  'mercado livre': { name: 'Mercado Livre', color: '#FFE600', ink: '#2D3277', soft: '#FFF8BF', logo: 'assets/logo-mercadolivre.svg' },
  'shopee': { name: 'Shopee', color: '#EE4D2D', ink: '#FFFFFF', soft: '#FFE9E4', logo: 'assets/logo-shopee.svg' },
  'aliexpress': { name: 'AliExpress', color: '#E62E04', ink: '#FFFFFF', soft: '#FFE8E0', logo: 'assets/logo-aliexpress.svg' },
  'kabum': { name: 'KaBuM!', color: '#0060B1', ink: '#FFFFFF', soft: '#E2F0FB', logo: 'assets/logo-kabum.svg' },
  'amazon': { name: 'Amazon', color: '#FF9900', ink: '#111111', soft: '#FFF1D6', logo: '' },
  'magazine luiza': { name: 'Magazine Luiza', color: '#0086FF', ink: '#FFFFFF', soft: '#E1F2FF', logo: '' },
  'magalu': { name: 'Magalu', color: '#0086FF', ink: '#FFFFFF', soft: '#E1F2FF', logo: '' },
  'pichau': { name: 'Pichau', color: '#E30613', ink: '#FFFFFF', soft: '#FFE3E6', logo: '' },
  'terabyte': { name: 'Terabyte', color: '#7C3AED', ink: '#FFFFFF', soft: '#EFE7FF', logo: '' }
};
function storeMeta(name) {
  var k = norm(name || '').replace(/!/g, '').trim();
  return STORE_META[k] || { name: name || 'Loja', color: '#8B5CF6', ink: '#FFFFFF', soft: '#EFE7FF', logo: '' };
}

var LOJA_TOTAL = {};
P.forEach(function (p) { LOJA_TOTAL[p.store] = (LOJA_TOTAL[p.store] || 0) + 1; });
// Ordem por volume real de ofertas (KaBuM, Shopee, AliExpress, Mercado Livre).
var LOJAS = Object.keys(LOJA_TOTAL).sort(function (a, b) { return LOJA_TOTAL[b] - LOJA_TOTAL[a]; });

function storeOptions() {
  var sel = document.getElementById('store');
  if (!sel) return;
  sel.innerHTML = '<option value="">Todas as lojas (' + P.length.toLocaleString('pt-BR') + ')</option>' +
    LOJAS.map(function (st) {
      return '<option value="' + esc(st) + '">' + esc(storeMeta(st).name) + ' (' + (LOJA_TOTAL[st] || 0).toLocaleString('pt-BR') + ')</option>';
    }).join('');
}

// Chips de loja com contagem facetada real (por padrão, a contagem total de cada loja).
function drawStores(porLoja, totalGeral) {
  var box = document.getElementById('stores');
  if (!box) return;
  var sel = document.getElementById('store');
  var cur = sel ? sel.value : '';
  var counts = porLoja || LOJA_TOTAL;
  var todas = typeof totalGeral === 'number' ? totalGeral : P.length;
  var html = '<button type="button" class="chip' + (cur === '' ? ' on' : '') + '" data-store="" aria-pressed="' + (cur === '' ? 'true' : 'false') + '" aria-label="Filtrar por todas as lojas (' + todas.toLocaleString('pt-BR') + ' ofertas)">' +
    '<span>Todas</span><span class="c">' + todas.toLocaleString('pt-BR') + '</span></button>';
  html += LOJAS.map(function (st) {
    var sm = storeMeta(st);
    var n = counts[st] || 0;
    var on = cur === st;
    return '<button type="button" class="chip' + (on ? ' on' : '') + '" data-store="' + esc(st) + '" aria-pressed="' + (on ? 'true' : 'false') + '" aria-label="Filtrar por ' + esc(sm.name) + ' (' + n.toLocaleString('pt-BR') + ' ofertas)">' +
      '<span class="dot" style="--sc:' + sm.color + '" aria-hidden="true"></span>' +
      '<span>' + esc(sm.name) + '</span><span class="c">' + n.toLocaleString('pt-BR') + '</span></button>';
  }).join('');
  box.innerHTML = html;
}

function setStore(v) {
  v = String(v == null ? '' : v);
  if (v && !LOJA_TOTAL[v]) v = '';
  var sel = document.getElementById('store');
  if (sel) sel.value = v;
  onlyFav = false;
  if (typeof resetLista === 'function') resetLista();
  if (typeof render === 'function') render();
  if (typeof syncURL === 'function') syncURL('push');
}

document.addEventListener('click', function (e) {
  var chip = e.target.closest('#stores [data-store]');
  if (!chip) return;
  e.preventDefault();
  setStore(chip.getAttribute('data-store') || '');
});
