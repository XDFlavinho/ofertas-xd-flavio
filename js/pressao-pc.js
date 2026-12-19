// pressao-pc.js — Variantes RGB do PC (persistidas) + medidor de pressão com payoff.
// Chacoalhar o cursor de lado a lado sobre o PC ou rolar rápido enche o medidor;
// ele decai rápido se parar. Em 100% o PC "liga": payoff violeta vivo por ~1,6s.
(function () {
  "use strict";
  var cena = document.getElementById("cenaPc");
  var pc = document.getElementById("pcGamer");
  if (!cena || !pc) return;
  var reduz = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Variantes: mudam a cor RGB do PC e persistem a escolha na cena.
  var botoes = cena.querySelectorAll(".variantes button[data-variante]");
  function aplicarVariante(nome) {
    cena.setAttribute("data-rgb", nome);
    botoes.forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-variante") === nome));
    });
    try { localStorage.setItem("achadinhos-rgb", nome); } catch (e) { /* sem storage, segue o jogo */ }
  }
  var salva = null;
  try { salva = localStorage.getItem("achadinhos-rgb"); } catch (e) { salva = null; }
  if (salva && cena.querySelector('[data-variante="' + salva + '"]')) aplicarVariante(salva);
  botoes.forEach(function (b) {
    b.addEventListener("click", function () { aplicarVariante(b.getAttribute("data-variante")); });
  });

  if (reduz) return;

  // Pressão: velocidade horizontal do cursor sobre o PC + velocidade de rolagem.
  var pressao = 0;
  var ultimoX = null;
  var ultimoScroll = window.scrollY;
  var emPayoff = false;
  var ultimoQuadro = performance.now();

  function encher(qtd) {
    if (emPayoff) return;
    pressao = Math.min(1, pressao + qtd);
    if (pressao >= 1) ligar();
  }
  function ligar() {
    emPayoff = true;
    pc.classList.add("turbo");
    var payoff = document.getElementById("payoffPc");
    if (payoff) payoff.classList.add("on");
    setTimeout(function () {
      var pf = document.getElementById("payoffPc");
      if (pf) pf.classList.remove("on");
      pc.classList.remove("turbo");
      pressao = 0;
      emPayoff = false;
    }, 1650);
  }
  pc.addEventListener("pointermove", function (e) {
    if (ultimoX !== null) encher(Math.abs(e.clientX - ultimoX) / 2600);
    ultimoX = e.clientX;
  }, { passive: true });
  pc.addEventListener("pointerleave", function () { ultimoX = null; });
  window.addEventListener("scroll", function () {
    var y = window.scrollY;
    encher(Math.abs(y - ultimoScroll) / 5200);
    ultimoScroll = y;
  }, { passive: true });

  function quadro(agora) {
    var dt = Math.min(0.05, (agora - ultimoQuadro) / 1000);
    ultimoQuadro = agora;
    if (!emPayoff && pressao > 0) pressao = Math.max(0, pressao - dt * 0.55);
    cena.style.setProperty("--pressao", pressao.toFixed(3));
    // PC treme/inclina conforme a pressão (só visual, sem bloquear clique).
    var inclina = pressao > 0.55
      ? Math.sin(agora / 34) * (pressao - 0.5) * 5
      : pressao * 1.6;
    cena.style.setProperty("--pc-inclina", inclina.toFixed(2));
    requestAnimationFrame(quadro);
  }
  requestAnimationFrame(quadro);
})();
