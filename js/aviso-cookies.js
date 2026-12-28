/* Aviso de cookies/privacidade — paleta da marca, contraste AA. Sem rastreador: só localStorage. */
(function () {
  try { if (localStorage.getItem('xd-cookies-ok')) return; } catch (e) { return; }
  var d = document.createElement('div');
  d.setAttribute('role', 'region');
  d.setAttribute('aria-label', 'Aviso de privacidade');
  d.style.cssText = 'position:fixed;left:12px;right:12px;bottom:12px;z-index:9999;max-width:560px;margin:auto;background:#120A24;color:#F4F0FF;border:1px solid #8B5CF6;border-radius:16px;padding:14px 16px;font:400 14px/1.5 Inter,system-ui,Arial,sans-serif;box-shadow:0 18px 44px rgba(0,0,0,.55);display:flex;flex-wrap:wrap;align-items:center;gap:10px 14px;box-sizing:border-box';
  var txt = document.createElement('span');
  txt.style.cssText = 'flex:1 1 260px;min-width:0';
  txt.appendChild(document.createTextNode('Este site usa só o armazenamento do seu navegador (login, favoritos e preferências). Sem rastreador de publicidade. '));
  var a = document.createElement('a');
  a.href = 'privacidade.html';
  a.textContent = 'Privacidade e cookies';
  a.style.cssText = 'color:#FFF3D6;font-weight:600;text-decoration:underline;text-underline-offset:2px';
  txt.appendChild(a);
  var b = document.createElement('button');
  b.type = 'button';
  b.textContent = 'Entendi';
  b.style.cssText = 'background:#FFF3D6;color:#1A0F33;border:0;border-radius:12px;min-height:44px;padding:0 18px;font-weight:700;font-size:14px;cursor:pointer;flex:0 0 auto';
  b.addEventListener('click', function () {
    try { localStorage.setItem('xd-cookies-ok', '1'); } catch (e) {}
    d.remove();
  });
  d.appendChild(txt);
  d.appendChild(b);
  document.body.appendChild(d);
})();
