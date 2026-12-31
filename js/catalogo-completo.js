// Catálogo completo progressivo: a primeira pintura usa as partes já carregadas
// (shopee/aliexpress/mercadolivre/kabum parte 1). As partes restantes
// (kabum2–9, shopee2–8) entram em sequência no tempo ocioso, fundidas em P
// na ordem do índice original. Busca/filtro acelera o carregamento.
(function () {
  "use strict";
  if (typeof P === 'undefined' || !Array.isArray(P)) return;

  var PARTES = [];
  for (var n = 2; n <= 9; n++) {
    PARTES.push({ loja: 'kabum', src: 'dados/kabum' + n + '.js' });
    if (n <= 8) PARTES.push({ loja: 'shopee', src: 'dados/shopee' + n + '.js' });
  }

  var feitas = 0, falhas = [], acelerado = false, rodando = false, terminou = false;
  var status = document.createElement('p');
  status.id = 'catalogoStatus';
  status.className = 'count';
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  status.hidden = true;
  var count = document.getElementById('count');
  if (count && count.parentNode) count.parentNode.insertBefore(status, count.nextSibling);

  function mostrarStatus(txt) {
    status.textContent = txt;
    status.hidden = !txt;
  }
  function statusCarregando() {
    mostrarStatus('Carregando catálogo completo… ' + P.length.toLocaleString('pt-BR') +
      ' ofertas até agora (parte ' + Math.min(feitas + 1, PARTES.length) + ' de ' + PARTES.length + ').');
  }

  // Libera os pares [índice, oferta] das partes iniciais: P já está montado.
  window.__PARTES = {};
  // Índices já presentes: se alguma parte voltar a encadear via document.write
  // numa republicação de dados, a fusão não duplica oferta.
  var presentes = new Set();
  for (var pi = 0; pi < P.length; pi++) if (P[pi]._orig != null) presentes.add(P[pi]._orig);

  function ocioso(fn) {
    if (acelerado) { setTimeout(fn, 0); return; }
    if (window.requestIdleCallback) requestIdleCallback(fn, { timeout: 2500 });
    else setTimeout(fn, 350);
  }

  function atualizarTotais() {
    LOJA_TOTAL = {};
    CAT_TOTAL = {};
    for (var i = 0; i < P.length; i++) {
      LOJA_TOTAL[P[i].store] = (LOJA_TOTAL[P[i].store] || 0) + 1;
      CAT_TOTAL[P[i].cat] = (CAT_TOTAL[P[i].cat] || 0) + 1;
    }
    LOJAS = Object.keys(LOJA_TOTAL).sort(function (a, b) { return LOJA_TOTAL[b] - LOJA_TOTAL[a]; });
    var vistas = {}, ordemCats = [];
    for (var j = 0; j < P.length; j++) {
      if (!vistas[P[j].cat]) { vistas[P[j].cat] = 1; ordemCats.push(P[j].cat); }
    }
    cats = [''].concat(
      ['Roupas Femininas', 'Roupas Masculinas'].filter(function (c) { return vistas[c]; }),
      ordemCats.filter(function (c) { return c !== 'Roupas Femininas' && c !== 'Roupas Masculinas'; })
    );
    var sel = document.getElementById('store');
    var lojaSel = sel ? sel.value : '';
    if (typeof storeOptions === 'function') storeOptions();
    if (sel && lojaSel && LOJA_TOTAL[lojaSel]) sel.value = lojaSel;
    var ht = document.getElementById('heroTotal');
    if (ht) ht.textContent = P.length.toLocaleString('pt-BR');
    var hl = document.getElementById('heroLojas');
    if (hl) hl.textContent = String(LOJAS.length);
    var hc = document.getElementById('heroCats');
    if (hc) hc.textContent = String(Math.max(0, cats.length - 1));
  }

  function fundir(pares) {
    if (!pares || !pares.length) return 0;
    // Favoritos guardam posição em P: captura os links antes da fusão
    // e remapeia pra nova posição depois, sem trocar de produto.
    var favLinks = [];
    favSet.forEach(function (i) { if (P[i] && P[i].link) favLinks.push(P[i].link); });

    pares.sort(function (a, b) { return a[0] - b[0]; });
    var novos = [];
    pares.forEach(function (par) {
      if (presentes.has(par[0])) return;
      presentes.add(par[0]);
      var p = par[1];
      p._orig = par[0];
      var m = String(p.badge || '').match(/(\d+)%/);
      p._off = m ? +m[1] : 0;
      novos.push(p);
    });
    if (!novos.length) return 0;
    var fundido = new Array(P.length + novos.length);
    var a = 0, b = 0, k = 0;
    while (a < P.length && b < novos.length) {
      if ((P[a]._orig == null ? Infinity : P[a]._orig) <= novos[b]._orig) fundido[k++] = P[a++];
      else fundido[k++] = novos[b++];
    }
    while (a < P.length) fundido[k++] = P[a++];
    while (b < novos.length) fundido[k++] = novos[b++];
    P.length = 0;
    for (var i = 0; i < fundido.length; i++) { fundido[i]._i = i; P.push(fundido[i]); }

    if (favLinks.length) {
      var quer = {};
      favLinks.forEach(function (l) { quer[l] = 1; });
      var novoSet = new Set();
      for (var j = 0; j < P.length && novoSet.size < favLinks.length; j++) {
        if (quer[P[j].link]) novoSet.add(j);
      }
      favSet = novoSet;
      favs = Array.from(favSet);
      store.set('favs', JSON.stringify(favs));
    }
    // Índice de busca é por posição: invalida e reconstrói em blocos.
    _idx = null; _idxPos = 0; _idxPronto = false;
    if (typeof idxIniciar === 'function') idxIniciar();
    return novos.length;
  }

  function redesenhar() {
    var y = window.scrollY;
    atualizarTotais();
    if (typeof render === 'function') render();
    if (Math.abs(window.scrollY - y) > 1) window.scrollTo(0, y);
  }

  function carregarParte(parte, tentativa, done) {
    var s = document.createElement('script');
    s.src = parte.src;
    s.async = true;
    // Parte antiga pode trazer document.write de encadeamento: depois do
    // parse isso apagaria a página. Neutraliza só durante esta carga.
    var writeOriginal = document.write;
    document.write = function () {};
    function restaurar() { document.write = writeOriginal; }
    s.onload = function () {
      restaurar();
      var pares = (window.__PARTES && window.__PARTES[parte.loja]) || [];
      window.__PARTES = {};
      s.remove();
      fundir(pares);
      done(true);
    };
    s.onerror = function () {
      restaurar();
      s.remove();
      if (tentativa < 1) { setTimeout(function () { carregarParte(parte, tentativa + 1, done); }, 600); return; }
      falhas.push(parte.src);
      done(false);
    };
    document.head.appendChild(s);
  }

  function passo() {
    if (feitas >= PARTES.length) {
      terminou = true;
      redesenhar();
      if (typeof renderDestaques === 'function') renderDestaques();
      if (falhas.length) {
        mostrarStatus('Catálogo carregado com ' + P.length.toLocaleString('pt-BR') +
          ' ofertas. ' + falhas.length + ' parte(s) não carregaram nesta visita — recarrega a página pra tentar de novo.');
      } else {
        mostrarStatus('Catálogo completo: ' + P.length.toLocaleString('pt-BR') + ' ofertas carregadas.');
        setTimeout(function () { mostrarStatus(''); }, 6000);
      }
      window.__catalogoCompleto = { total: P.length, falhas: falhas.slice() };
      document.dispatchEvent(new CustomEvent('catalogo-completo', { detail: window.__catalogoCompleto }));
      return;
    }
    statusCarregando();
    carregarParte(PARTES[feitas], 0, function () {
      feitas++;
      redesenhar();
      ocioso(passo);
    });
  }

  function acelerar() {
    if (terminou || acelerado) return;
    acelerado = true;
    if (!rodando) comecar();
  }
  ['q', 'qBarra', 'store', 'price', 'sort', 'fCupom', 'fDesconto'].forEach(function (id) {
    var e = document.getElementById(id);
    if (e) { e.addEventListener('input', acelerar); e.addEventListener('change', acelerar); }
  });
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('#cats [data-cat], #stores [data-store]')) acelerar();
  });
  try {
    var sp = new URLSearchParams(location.search);
    if (sp.get('q') || sp.get('loja') || sp.get('cat')) acelerado = true;
  } catch (e) {}

  function comecar() {
    if (rodando) return;
    rodando = true;
    // Espera a animação de contagem do hero (motion.js) terminar pra não
    // ser sobrescrito pelo valor inicial.
    setTimeout(function () { ocioso(passo); }, acelerado ? 0 : 1800);
  }
  if (document.readyState === 'complete') comecar();
  else window.addEventListener('load', comecar);
})();
