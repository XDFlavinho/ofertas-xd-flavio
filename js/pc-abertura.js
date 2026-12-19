// pc-abertura.js — Splash do PC ligado SÓ na abertura: some sozinho em 2,5s
// (1s com prefers-reduced-motion), toque/clique fecha na hora e, depois de
// removido do DOM, rolar/clicar/navegar nunca faz ele voltar.
// Carregado logo após o markup do splash, antes dos dados: o relógio começa
// na abertura da página, não depois de carregar as ofertas.
(function () {
  "use strict";
  var el = document.getElementById("pcAbertura");
  if (!el) return;
  var reduz = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fechado = false;
  var timer = null;

  function fechar() {
    if (fechado) return;
    fechado = true;
    if (timer !== null) clearTimeout(timer);
    document.removeEventListener("keydown", aoTeclar);
    el.classList.add("pc-abertura-saindo"); // fade + pointer-events desligado já
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, reduz ? 0 : 480);
  }
  function aoTeclar(e) {
    if (e.key === "Escape") fechar();
  }

  // Toque/clique fecha na hora (pointerdown, sem esperar soltar o dedo).
  // A rolagem atrás não é travada: nada de overflow no body.
  el.addEventListener("pointerdown", fechar);
  document.addEventListener("keydown", aoTeclar);
  timer = setTimeout(fechar, reduz ? 1000 : 2500);
})();
