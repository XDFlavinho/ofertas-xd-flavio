// chuva-pecas.js — Chuva de peças de PC em canvas próprio (RAM, SSD, ventoinha, GPU, CPU).
// Tons violeta/lilás/magenta, parallax por profundidade, atrás do conteúdo e sem bloquear clique.
// No máximo 26 peças no celular; pausa com a aba oculta; reduced-motion desliga a chuva.
(function () {
  "use strict";
  var canvas = document.getElementById("chuva-pecas");
  if (!canvas || !canvas.getContext) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var ctx = canvas.getContext("2d");
  var CORES = ["#a855f7", "#e879f9", "#c4b5fd", "#7c3aed", "#d8ccf5"];
  var TIPOS = ["ram", "ssd", "fan", "gpu", "cpu", "cubo", "bolha", "bolha"];
  var pecas = [];
  var rodando = true;
  var ultimo = 0;

  function quantidade() {
    var w = window.innerWidth;
    if (w <= 640) return Math.min(26, Math.max(14, Math.round(w / 18)));
    return Math.min(42, Math.round(w / 34));
  }
  function novaPeca(comeco) {
    var prof = 0.35 + Math.random() * 0.65; // profundidade = parallax
    return {
      tipo: TIPOS[Math.floor(Math.random() * TIPOS.length)],
      cor: CORES[Math.floor(Math.random() * CORES.length)],
      x: Math.random() * window.innerWidth,
      y: comeco ? Math.random() * window.innerHeight : -70,
      tam: (13 + Math.random() * 20) * prof,
      vel: (16 + Math.random() * 34) * prof, // px por segundo (bolha sobe: sinal trocado no quadro)
      balanco: Math.random() * Math.PI * 2,
      giro: (Math.random() - 0.5) * 0.9,
      rot: Math.random() * Math.PI * 2,
      alfa: 0.16 + prof * 0.34
    };
  }
  function dimensionar() {
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(window.innerWidth * dpr);
    canvas.height = Math.round(window.innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var alvo = quantidade();
    while (pecas.length < alvo) pecas.push(novaPeca(true));
    pecas.length = alvo;
  }

  function retangulo(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function desenhar(p) {
    var t = p.tam;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.globalAlpha = p.alfa;
    ctx.strokeStyle = p.cor;
    ctx.fillStyle = p.cor;
    ctx.lineWidth = Math.max(1.2, t * 0.07);
    if (p.tipo === "ram") {
      retangulo(-t, -t * 0.3, t * 2, t * 0.6, t * 0.1); ctx.stroke();
      for (var i = 0; i < 4; i++) ctx.fillRect(-t * 0.82 + i * t * 0.46, -t * 0.18, t * 0.3, t * 0.36);
      for (var j = 0; j < 7; j++) ctx.fillRect(-t * 0.9 + j * t * 0.28, t * 0.32, t * 0.12, t * 0.18);
    } else if (p.tipo === "ssd") {
      retangulo(-t * 0.72, -t * 0.5, t * 1.44, t, t * 0.16); ctx.stroke();
      retangulo(-t * 0.5, -t * 0.3, t, t * 0.42, t * 0.08); ctx.fill();
      ctx.beginPath(); ctx.arc(0, t * 0.3, t * 0.11, 0, Math.PI * 2); ctx.fill();
    } else if (p.tipo === "fan") {
      ctx.beginPath(); ctx.arc(0, 0, t * 0.72, 0, Math.PI * 2); ctx.stroke();
      for (var k = 0; k < 5; k++) {
        var a = (Math.PI * 2 * k) / 5;
        ctx.beginPath();
        ctx.ellipse(Math.cos(a) * t * 0.38, Math.sin(a) * t * 0.38, t * 0.3, t * 0.15, a + 0.7, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.beginPath(); ctx.arc(0, 0, t * 0.16, 0, Math.PI * 2); ctx.fill();
    } else if (p.tipo === "gpu") {
      retangulo(-t * 1.15, -t * 0.34, t * 2.3, t * 0.68, t * 0.12); ctx.stroke();
      [-0.55, 0.45].forEach(function (dx) {
        ctx.beginPath(); ctx.arc(dx * t, 0, t * 0.24, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(dx * t, 0, t * 0.07, 0, Math.PI * 2); ctx.fill();
      });
      ctx.fillRect(-t * 1.15, t * 0.36, t * 0.7, t * 0.14);
    } else if (p.tipo === "bolha") {
      ctx.beginPath(); ctx.arc(0, 0, t * 0.42, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(-t * 0.14, -t * 0.14, t * 0.1, 0, Math.PI * 2); ctx.fill();
    } else if (p.tipo === "cubo") {
      var d = t * 0.34;
      retangulo(-t * 0.5, -t * 0.5, t, t, t * 0.08); ctx.stroke();
      retangulo(-t * 0.5 + d, -t * 0.5 - d, t, t, t * 0.08); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-t * 0.5, -t * 0.5); ctx.lineTo(-t * 0.5 + d, -t * 0.5 - d);
      ctx.moveTo(t * 0.5, -t * 0.5); ctx.lineTo(t * 0.5 + d, -t * 0.5 - d);
      ctx.moveTo(t * 0.5, t * 0.5); ctx.lineTo(t * 0.5 + d, t * 0.5 - d);
      ctx.moveTo(-t * 0.5, t * 0.5); ctx.lineTo(-t * 0.5 + d, t * 0.5 - d);
      ctx.stroke();
    } else { // cpu
      retangulo(-t * 0.58, -t * 0.58, t * 1.16, t * 1.16, t * 0.12); ctx.stroke();
      retangulo(-t * 0.32, -t * 0.32, t * 0.64, t * 0.64, t * 0.08); ctx.fill();
      for (var m = -2; m <= 2; m++) {
        ctx.fillRect(m * t * 0.24 - 1, -t * 0.78, 2, t * 0.16);
        ctx.fillRect(m * t * 0.24 - 1, t * 0.62, 2, t * 0.16);
        ctx.fillRect(-t * 0.78, m * t * 0.24 - 1, t * 0.16, 2);
        ctx.fillRect(t * 0.62, m * t * 0.24 - 1, t * 0.16, 2);
      }
    }
    ctx.restore();
  }

  function quadro(agora) {
    if (!rodando) return;
    var dt = Math.min(0.05, (agora - ultimo) / 1000 || 0.016);
    ultimo = agora;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    for (var i = 0; i < pecas.length; i++) {
      var p = pecas[i];
      p.y += (p.tipo === "bolha" ? -p.vel * 0.55 : p.vel) * dt;
      p.balanco += dt * 1.4;
      p.x += Math.sin(p.balanco) * 9 * dt;
      p.rot += p.giro * dt;
      if (p.y > window.innerHeight + 80) pecas[i] = novaPeca(false);
      if (p.y < -80) { pecas[i] = novaPeca(false); pecas[i].y = window.innerHeight + 60; }
      desenhar(pecas[i]);
    }
    requestAnimationFrame(quadro);
  }
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) { rodando = false; }
    else if (!rodando) { rodando = true; ultimo = performance.now(); requestAnimationFrame(quadro); }
  });
  var timerResize;
  window.addEventListener("resize", function () {
    clearTimeout(timerResize);
    timerResize = setTimeout(dimensionar, 160);
  }, { passive: true });
  // Chuva quase some sobre a seção creme e volta forte perto da loja/favoritos.
  var secaoCreme = document.querySelector(".hero");
  function ajustarOpacidade() {
    var op = 0.48;
    if (secaoCreme) {
      var r = secaoCreme.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.75 && r.bottom > window.innerHeight * 0.25) op = 0.1;
      else if (r.bottom <= window.innerHeight * 0.25) op = 0.58;
    }
    canvas.style.opacity = String(op);
  }
  window.addEventListener("scroll", ajustarOpacidade, { passive: true });
  ajustarOpacidade();
  dimensionar();
  requestAnimationFrame(quadro);
})();
