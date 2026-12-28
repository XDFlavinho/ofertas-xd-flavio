// Movimento (GSAP + ScrollTrigger locais). Só transform/opacity; respeita prefers-reduced-motion.
// Fallback sem GSAP ou com movimento reduzido: nada é escondido e o conteúdo fica visível.
(function () {
  "use strict";
  var reduz = false;
  try { reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  if (reduz || !window.gsap || !window.ScrollTrigger) return;
  var gsap = window.gsap;
  try { gsap.registerPlugin(window.ScrollTrigger); } catch (e) { return; }

  document.documentElement.classList.add('js-motion');

  // Sublinhado do título por stroke-dashoffset
  var path = document.querySelector('.sublinhado path');
  if (path && typeof path.getTotalLength === 'function') {
    try {
      var len = path.getTotalLength();
      gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
      gsap.to(path, { strokeDashoffset: 0, duration: 0.75, ease: 'power3.out', delay: 0.15 });
    } catch (e) {}
  }

  // Glow respirando: opacidade 0,5 ↔ 0,8 em ciclo de 6 s
  var glow = document.querySelector('.hero-glow');
  if (glow) {
    gsap.set(glow, { opacity: 0.5 });
    gsap.to(glow, { opacity: 0.8, duration: 3, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  }

  // Capivara flutuando ±6 px em ciclo de 4 s
  var mascote = document.querySelector('.mascote-aro');
  if (mascote) {
    gsap.set(mascote, { y: 0 });
    gsap.to(mascote, { y: -6, duration: 2, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  }

  // Entrada do hero: só transform (o texto nunca começa invisível — LCP preservado)
  try {
    var tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    tl.from('.hero .kicker', { y: 14, duration: 0.5 }, 0)
      .from('.hero h1 .linha', { y: 26, duration: 0.7, stagger: 0.07 }, 0.05)
      .from('.hero .busca-caixa', { y: 16, duration: 0.6, ease: 'power4.out' }, 0.14)
      .from('.hero .busca-dica', { y: 10, duration: 0.45, ease: 'power2.out' }, 0.2)
      .from('.hero-ficha .ficha', { y: 12, duration: 0.5, stagger: 0.06, ease: 'power2.out' }, 0.22)
      .from('.hero-mascote', { y: 18, duration: 0.7 }, 0.18);
  } catch (e) {}

  // Contagem real do hero (800–1200 ms, valor final exato)
  var ht = document.getElementById('heroTotal');
  if (ht && typeof P !== 'undefined' && P.length) {
    var alvo = P.length, obj = { v: 0 };
    ht.textContent = (0).toLocaleString('pt-BR');
    gsap.to(obj, {
      v: alvo, duration: 1.0, ease: 'power2.out',
      onUpdate: function () { ht.textContent = Math.round(obj.v).toLocaleString('pt-BR'); },
      onComplete: function () { ht.textContent = alvo.toLocaleString('pt-BR'); }
    });
  }

  // Reveal de seções estáticas (nunca a grade do catálogo)
  try {
    gsap.utils.toArray('.sr-reveal').forEach(function (elm) {
      gsap.from(elm, {
        y: 26, opacity: 0, duration: 0.6, ease: 'power4.out',
        scrollTrigger: { trigger: elm, start: 'top 85%', once: true }
      });
    });
  } catch (e) {}

  // Troca de aba (painel entra com y + opacity; some sem bloquear)
  window.animarAba = function (nome) {
    var sec = document.getElementById('aba-' + nome);
    if (!sec || sec.hidden) return;
    gsap.fromTo(sec, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out', clearProps: 'transform,opacity' });
  };
})();
