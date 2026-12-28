// Busca (debounce 180 ms) e listeners de filtros/ordenação. Estado vai para a URL.
(function () {
  "use strict";
  var q = document.getElementById('q');
  var qBarra = document.getElementById('qBarra');
  var limpar = document.getElementById('limparBusca');
  var timer = null;

  function aplicarBusca(valor, modo) {
    if (q) q.value = valor;
    if (qBarra) qBarra.value = valor;
    resetLista();
    render();
    if (typeof syncURL === 'function') syncURL(modo || 'replace');
  }

  function agendarBusca(valor) {
    if (limpar) limpar.hidden = !valor.trim();
    clearTimeout(timer);
    timer = setTimeout(function () { aplicarBusca(valor, 'replace'); }, 180);
  }

  if (q) {
    q.addEventListener('input', function () { agendarBusca(q.value); });
    q.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && q.value) {
        e.preventDefault();
        clearTimeout(timer);
        aplicarBusca('', 'replace');
      }
    });
  }
  if (qBarra) {
    qBarra.addEventListener('input', function () { agendarBusca(qBarra.value); });
    qBarra.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        clearTimeout(timer);
        aplicarBusca(qBarra.value, 'replace');
        var catEl = document.getElementById('catalogo');
        if (catEl) catEl.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
      }
    });
  }
  if (limpar) {
    limpar.addEventListener('click', function () {
      clearTimeout(timer);
      aplicarBusca('', 'replace');
      if (q) q.focus();
    });
  }

  var form = document.getElementById('buscaHero');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      clearTimeout(timer);
      aplicarBusca(q ? q.value : '', 'replace');
      var catEl = document.getElementById('catalogo');
      if (catEl) catEl.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    });
  }

  function aoMudarFiltro(modo) {
    resetLista();
    render();
    if (typeof syncURL === 'function') syncURL(modo || 'push');
  }

  ['store', 'price', 'sort'].forEach(function (id) {
    var elx = document.getElementById(id);
    if (elx) elx.addEventListener('change', function () { aoMudarFiltro('push'); });
  });
  ['fCupom', 'fDesconto'].forEach(function (id) {
    var elx = document.getElementById(id);
    if (elx) elx.addEventListener('change', function () { aoMudarFiltro('push'); });
  });

  // Botões de topo: Buscar, Categorias, Cupons
  var btnBuscar = document.getElementById('btnBuscarTopo');
  if (btnBuscar) {
    btnBuscar.addEventListener('click', function () {
      var catEl = document.getElementById('catalogo');
      if (catEl) catEl.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
      if (q) setTimeout(function () { q.focus({ preventScroll: true }); }, 60);
    });
  }
  var btnCategorias = document.getElementById('btnCategorias');
  if (btnCategorias) {
    btnCategorias.addEventListener('click', function () {
      var c = document.getElementById('cats');
      if (c) c.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
    });
  }
  var btnCupons = document.getElementById('btnCuponsTopo');
  if (btnCupons) {
    btnCupons.addEventListener('click', function () {
      if (typeof ativarAba === 'function') ativarAba('cupons');
    });
  }

  // Limpar todos os filtros e a busca (usado pelo botão da gaveta e do estado vazio)
  function limparTudoAgora() {
    clearTimeout(timer);
    if (q) q.value = '';
    if (qBarra) qBarra.value = '';
    if (limpar) limpar.hidden = true;
    var sel = document.getElementById('store'); if (sel) sel.value = '';
    var pr = document.getElementById('price'); if (pr) pr.value = '0';
    var so = document.getElementById('sort'); if (so) so.value = '';
    var fc = document.getElementById('fCupom'); if (fc) fc.checked = false;
    var fd = document.getElementById('fDesconto'); if (fd) fd.checked = false;
    cat = '';
    onlyFav = false;
    resetLista();
    render();
    if (typeof syncURL === 'function') syncURL('push');
  }
  window.limparTudoAgora = limparTudoAgora;

  // Ações dentro do estado vazio e "limpar tudo"
  document.addEventListener('click', function (e) {
    var limparTudo = e.target.closest('[data-limpar-tudo]');
    if (limparTudo) {
      limparTudoAgora();
      return;
    }
    var sug = e.target.closest('[data-sug]');
    if (sug) {
      clearTimeout(timer);
      aplicarBusca(sug.getAttribute('data-sug') || '', 'push');
      return;
    }
    var ordBtn = e.target.closest('#abrirOrdem');
    if (ordBtn) {
      var s = document.getElementById('sort');
      if (!s) return;
      var ordem = ['', 'low', 'high', 'off'];
      var i = ordem.indexOf(s.value);
      s.value = ordem[(i + 1) % ordem.length];
      s.dispatchEvent(new Event('change', { bubbles: true }));
    }
  });
})();
