// pc-scroll.js — Giro do PC gamer conforme a rolagem + estalo ao tocar.
// Vanilla, sem biblioteca: listener passivo + requestAnimationFrame.
// Progresso da cena sticky controla --pc-rot (-18deg→28deg), --pc-open (vidro 0→1),
// --pc-y (flutuação leve) e --pc-progresso (barrinha). Reduced-motion: PC parado, vidro entreaberto.
(function () {
  "use strict";
  var cena = document.getElementById("cenaPc");
  var pc = document.getElementById("pcGamer");
  if (!cena || !pc) return;
  var reduz = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function limitar(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function suave(v) { v = limitar(v); return v * v * (3 - 2 * v); }

  if (reduz) {
    cena.style.setProperty("--pc-rot", "-6deg");
    cena.style.setProperty("--pc-open", "0.45");
    cena.style.setProperty("--pc-y", "0px");
    cena.style.setProperty("--pc-progresso", "0.45");
  } else {
    var pendente = false;
    // Trajeto: inclinado sobre o nome gigante -> endireita e cresce -> lateral de
    // vidro abre com fitas orbitando -> vislumbre da traseira -> volta menor.
    function trilha(p, pontos) {
      for (var i = 1; i < pontos.length; i++) {
        if (p <= pontos[i][0]) {
          var a = pontos[i - 1], b = pontos[i];
          var t = suave((p - a[0]) / (b[0] - a[0]));
          return a[1] + (b[1] - a[1]) * t;
        }
      }
      return pontos[pontos.length - 1][1];
    }
    function atualizar() {
      pendente = false;
      var total = cena.offsetHeight - window.innerHeight;
      var p = total > 0 ? limitar(-cena.getBoundingClientRect().top / total) : 0;
      var abre = suave((p - 0.24) / 0.3) * (1 - suave((p - 0.66) / 0.18));
      var maxX = window.innerWidth <= 820 ? 16 : 64;
      cena.style.setProperty("--pc-rot",
        trilha(p, [[0, -18], [0.3, 10], [0.55, 34], [0.78, 132], [1, -8]]).toFixed(2) + "deg");
      cena.style.setProperty("--pc-open", abre.toFixed(3));
      cena.style.setProperty("--pc-y", (Math.sin(p * Math.PI) * -11).toFixed(1) + "px");
      cena.style.setProperty("--pc-x",
        (trilha(p, [[0, 0], [0.42, 0.55], [0.72, 1], [1, 0]]) * maxX).toFixed(1) + "px");
      cena.style.setProperty("--pc-escala",
        trilha(p, [[0, 0.94], [0.35, 1.07], [0.72, 1.02], [1, 0.9]]).toFixed(3));
      cena.style.setProperty("--pc-orbita",
        (suave((p - 0.34) / 0.16) * (1 - suave((p - 0.8) / 0.16))).toFixed(3));
      cena.style.setProperty("--pc-legendas",
        trilha(p, [[0, 1], [0.6, 1], [0.72, 0], [0.92, 0], [1, 1]]).toFixed(3));
      cena.style.setProperty("--pc-progresso", p.toFixed(3));
    }
    function agendar() {
      if (pendente) return;
      pendente = true;
      requestAnimationFrame(atualizar);
    }
    window.addEventListener("scroll", agendar, { passive: true });
    window.addEventListener("resize", agendar, { passive: true });
    atualizar();
  }

  // Toque/clique (ou Enter/Espaço): treme, fans aceleram ~1s e estala faíscas, sem som.
  var estalo = pc.querySelector(".pc-estalo");
  var timerTurbo = null;
  function estalar() {
    pc.classList.remove("treme");
    void pc.offsetWidth; // reinicia a animação se tocar de novo rápido
    pc.classList.add("treme");
    pc.classList.add("turbo");
    clearTimeout(timerTurbo);
    timerTurbo = setTimeout(function () { pc.classList.remove("turbo"); }, 1000);
    if (reduz || !estalo) return;
    estalo.textContent = "";
    for (var i = 0; i < 16; i++) {
      var f = document.createElement("span");
      f.className = "faisca" + (i % 3 === 0 ? " clara" : "");
      var ang = (Math.PI * 2 * i) / 16 + Math.random() * 0.5;
      var dist = 74 + Math.random() * 88;
      f.style.setProperty("--dx", Math.round(Math.cos(ang) * dist) + "px");
      f.style.setProperty("--dy", Math.round(Math.sin(ang) * dist - 26) + "px");
      f.style.setProperty("--r", Math.round(Math.random() * 320 - 160) + "deg");
      estalo.appendChild(f);
    }
    setTimeout(function () { estalo.textContent = ""; }, 780);
  }
  pc.addEventListener("click", estalar);
  pc.addEventListener("keydown", function (e) {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); estalar(); }
  });
  pc.addEventListener("animationend", function (e) {
    if (e.animationName === "pc-treme") pc.classList.remove("treme");
  });
})();
