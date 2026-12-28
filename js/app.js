// Inicialização: controles, gaveta de filtros, FAQ, topo, estado na URL e primeira renderização.
(function () {
  "use strict";
  function el(id) { return document.getElementById(id); }
  var reduzir = false;
  try { reduzir = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  // ---------- Gaveta de filtros (≤1100px) ----------
  var _focoAntes = null;
  function gavetaAberta() { var f = el('filtros'); return !!(f && f.classList.contains('aberta')); }
  function abrirGaveta() {
    var f = el('filtros'), bg = el('filtrosFundo'), btn = el('abrirFiltros');
    if (!f || window.innerWidth >= 1101) return;
    _focoAntes = document.activeElement;
    f.classList.add('aberta');
    if (bg) bg.classList.add('aberta');
    document.body.classList.add('gaveta-aberta');
    if (btn) btn.setAttribute('aria-expanded', 'true');
    var focar = f.querySelector('#fecharFiltros') || f.querySelector('button,select,input');
    if (focar) setTimeout(function () { try { focar.focus(); } catch (e) {} }, 40);
  }
  function fecharGaveta(devolver) {
    var f = el('filtros'), bg = el('filtrosFundo'), btn = el('abrirFiltros');
    if (!f) return;
    var estava = f.classList.contains('aberta');
    f.classList.remove('aberta');
    if (bg) bg.classList.remove('aberta');
    document.body.classList.remove('gaveta-aberta');
    if (btn) btn.setAttribute('aria-expanded', 'false');
    if (estava && devolver !== false) {
      var alvo = (_focoAntes && _focoAntes.isConnected) ? _focoAntes : btn;
      if (alvo) { try { alvo.focus(); } catch (e) {} }
    }
    _focoAntes = null;
  }
  var abrirBtn = el('abrirFiltros');
  if (abrirBtn) abrirBtn.addEventListener('click', function () { gavetaAberta() ? fecharGaveta() : abrirGaveta(); });
  var fecharBtn = el('fecharFiltros');
  if (fecharBtn) fecharBtn.addEventListener('click', function () { fecharGaveta(true); });
  var fundo = el('filtrosFundo');
  if (fundo) fundo.addEventListener('click', function () { fecharGaveta(true); });
  var verBtn = el('verOfertas');
  if (verBtn) verBtn.addEventListener('click', function () { fecharGaveta(true); });

  document.addEventListener('keydown', function (e) {
    if (!gavetaAberta()) return;
    if (e.key === 'Escape') { e.preventDefault(); fecharGaveta(true); return; }
    if (e.key !== 'Tab') return;
    var f = el('filtros');
    var foc = f.querySelectorAll('button:not([disabled]), select:not([disabled]), input:not([disabled]), a[href]');
    if (!foc.length) return;
    var primeiro = foc[0], ultimo = foc[foc.length - 1];
    if (e.shiftKey && document.activeElement === primeiro) { e.preventDefault(); ultimo.focus(); }
    else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primeiro.focus(); }
    else if (!f.contains(document.activeElement)) { e.preventDefault(); primeiro.focus(); }
  });
  window.addEventListener('resize', function () { if (window.innerWidth >= 1101 && gavetaAberta()) fecharGaveta(false); });

  // ---------- Limpar tudo ----------
  var limparTudo = el('limparTudo');
  if (limparTudo) {
    limparTudo.addEventListener('click', function () {
      if (typeof window.limparTudoAgora === 'function') window.limparTudoAgora();
    });
  }

  // ---------- FAQ (acordeão 280 ms) ----------
  document.querySelectorAll('.faq-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.closest('.faq-item');
      var resp = document.getElementById(btn.getAttribute('aria-controls'));
      if (!item || !resp) return;
      var abrir = !item.classList.contains('aberto');
      item.classList.toggle('aberto', abrir);
      btn.setAttribute('aria-expanded', abrir ? 'true' : 'false');
      if (abrir) resp.removeAttribute('inert');
      else resp.setAttribute('inert', '');
    });
  });

  // ---------- Voltar ao topo ----------
  var topBtn = el('top');
  var agendado = false;
  function verTopo() {
    agendado = false;
    if (!topBtn) return;
    topBtn.classList.toggle('mostrar', window.scrollY > 700);
  }
  window.addEventListener('scroll', function () {
    if (agendado) return;
    agendado = true;
    (window.requestAnimationFrame || function (fn) { setTimeout(fn, 60); })(verTopo);
  }, { passive: true });
  if (topBtn) {
    topBtn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduzir ? 'auto' : 'smooth' });
      var logo = document.querySelector('.topo .logo');
      if (logo) setTimeout(function () { try { logo.focus({ preventScroll: true }); } catch (e) {} }, 40);
    });
    verTopo();
  }

  // ---------- Erro de imagem: estado honesto "Sem foto disponível" (uma vez, sem loop) ----------
  document.addEventListener('error', function (e) {
    var t = e.target;
    if (!t || t.tagName !== 'IMG' || !t.classList || !t.classList.contains('product-img')) return;
    var th = t.closest('.thumb');
    if (!th) return;
    th.classList.add('sem-foto');
    var av = document.createElement('span');
    av.className = 'sem-foto-aviso';
    av.innerHTML = (typeof IC !== 'undefined' && IC.photo ? IC.photo : '') + '<span>Sem foto disponível</span>';
    t.remove();
    var link = th.querySelector('.thumb-link');
    if (link) th.insertBefore(av, link); else th.appendChild(av);
  }, true);

  // ---------- Delegação dos cards (favorito, compartilhar, cupom, clique no card) ----------
  document.addEventListener('click', function (e) {
    var fav = e.target.closest('[data-fav]');
    if (fav) { e.preventDefault(); toggleFav(+fav.getAttribute('data-fav')); return; }
    var sh = e.target.closest('[data-share]');
    if (sh) { e.preventDefault(); if (typeof window.compartilharIndice === 'function') window.compartilharIndice(+sh.getAttribute('data-share')); return; }
    var cp = e.target.closest('[data-cupom]');
    if (cp) { e.preventDefault(); copiarCupom(cp.getAttribute('data-cupom'), cp); return; }
    if (e.target.closest('button,a,input,select,textarea,label')) return;
    var cardEl = e.target.closest('.card');
    if (!cardEl) return;
    var buy = cardEl.querySelector('a.buy');
    if (buy) window.open(buy.href, '_blank', 'noopener');
  });

  // ---------- Mostrar mais (lotes de 24, teto de 96 no DOM) ----------
  ['more', 'listaMore'].forEach(function (id) {
    var b = el(id);
    if (b) b.addEventListener('click', function () { if (typeof showMore === 'function') showMore(); });
  });

  // ---------- Popstate: voltar/avançar restaura filtros da URL ----------
  window.addEventListener('popstate', function () {
    if (typeof lerURL === 'function') {
      lerURL();
      resetLista();
      render();
    }
  });

  // ---------- Primeira renderização ----------
  storeOptions();
  if (typeof lerURL === 'function') lerURL();
  var total = (typeof P !== 'undefined') ? P.length : 0;
  var ht = el('heroTotal'); if (ht) ht.textContent = total.toLocaleString('pt-BR');
  var hl = el('heroLojas'); if (hl) hl.textContent = String(LOJAS.length);
  var hc = el('heroCats'); if (hc) hc.textContent = String(Math.max(0, cats.length - 1));
  if (typeof renderCupons === 'function') renderCupons();
  if (typeof renderFaixaCupons === 'function') renderFaixaCupons();
  if (typeof renderDestaques === 'function') renderDestaques();
  render();
  if (typeof idxIniciar === 'function') idxIniciar();
})();
