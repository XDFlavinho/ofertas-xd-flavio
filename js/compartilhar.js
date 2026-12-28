// Compartilhar oferta (Web Share API + fallback copiar link) e toast.
// O texto compartilhado leva só o título e o link original — nunca preço.
(function () {
  "use strict";
  var toastEl = document.getElementById('toast');
  var toastTimer = null, hideTimer = null;

  function avisar(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('on');
    clearTimeout(toastTimer); clearTimeout(hideTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove('on');
      hideTimer = setTimeout(function () {
        if (!toastEl.classList.contains('on')) toastEl.textContent = '';
      }, 220);
    }, 1600);
  }
  window.avisar = avisar;

  function copiarTexto(texto) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(texto).then(
        function () { avisar('Link copiado'); },
        function () { avisar('Não consegui copiar. Abre a oferta e copia o link da loja.'); }
      );
      return;
    }
    avisar('Abre a oferta e copia o link da loja.');
  }

  function compartilharIndice(i) {
    var p = (typeof P !== 'undefined') ? P[i] : null;
    if (!p || !linkValido(p)) { avisar('Essa oferta está sem link disponível.'); return; }
    var titulo = limpaTitulo(p.title) || 'Oferta';
    var url = p.link;
    var texto = titulo + ' — ' + url;
    if (navigator.share) {
      navigator.share({ title: titulo, text: titulo, url: url }).catch(function (err) {
        if (err && err.name === 'AbortError') return; // usuário cancelou
        copiarTexto(texto);
      });
    } else {
      copiarTexto(texto);
    }
  }
  window.compartilharIndice = compartilharIndice;
})();
