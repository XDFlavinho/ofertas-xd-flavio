// Abas: Ofertas | Cupons | Minha lista | Conta | Apoie.
// Hash na URL (#ofertas, #cupons, #minha-lista, #conta, #apoie) preservando a query string.
var ABAS = ['ofertas', 'cupons', 'minha-lista', 'conta', 'apoie'];
var _abaAtual = null;

function ativarAba(nome, empurrar) {
  if (ABAS.indexOf(nome) < 0) nome = 'ofertas';
  var anterior = _abaAtual;
  _abaAtual = nome;
  ABAS.forEach(function (a) {
    var sec = document.getElementById('aba-' + a);
    if (sec) sec.hidden = (a !== nome);
    var btn = document.querySelector('.abas button[data-aba="' + a + '"]');
    if (btn) {
      btn.classList.toggle('on', a === nome);
      btn.setAttribute('aria-selected', a === nome ? 'true' : 'false');
      btn.tabIndex = (a === nome) ? 0 : -1;
    }
  });
  var querFav = (nome === 'minha-lista');
  if (querFav !== onlyFav) {
    onlyFav = querFav;
    if (querFav) cat = '';
    resetLista();
    render();
  }
  if (nome === 'cupons' && typeof renderCupons === 'function') renderCupons();
  if (empurrar !== false && location.hash !== '#' + nome) {
    try { history.pushState(null, '', location.pathname + location.search + '#' + nome); }
    catch (e) { location.hash = nome; }
  }
  if (empurrar !== false && anterior !== nome) {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }
  if (anterior !== null && anterior !== nome && typeof window.animarAba === 'function') window.animarAba(nome);
}

function abaDoHash() {
  var h = (location.hash || '').replace('#', '');
  return ABAS.indexOf(h) >= 0 ? h : 'ofertas';
}

document.querySelectorAll('.abas button[data-aba]').forEach(function (btn) {
  btn.addEventListener('click', function () { ativarAba(btn.getAttribute('data-aba')); });
  btn.addEventListener('keydown', function (e) {
    var i = ABAS.indexOf(btn.getAttribute('data-aba')), n = null;
    if (e.key === 'ArrowRight') n = (i + 1) % ABAS.length;
    else if (e.key === 'ArrowLeft') n = (i - 1 + ABAS.length) % ABAS.length;
    else if (e.key === 'Home') n = 0;
    else if (e.key === 'End') n = ABAS.length - 1;
    if (n != null) {
      e.preventDefault();
      var b = document.querySelector('.abas button[data-aba="' + ABAS[n] + '"]');
      if (b) { b.focus(); ativarAba(ABAS[n]); }
    }
  });
});

document.addEventListener('click', function (e) {
  var a = e.target.closest('[data-aba-link]');
  if (!a) return;
  var nome = a.getAttribute('data-aba-link');
  if (ABAS.indexOf(nome) < 0) return;
  e.preventDefault();
  ativarAba(nome);
});

window.addEventListener('hashchange', function () {
  var h = abaDoHash();
  if (h !== _abaAtual) ativarAba(h, false);
});

ativarAba(abaDoHash(), false);
