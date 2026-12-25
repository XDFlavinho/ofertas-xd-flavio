// Filtro por categoria (drawCats/setCat) e leitura do selo de desconto (off) p/ ordenação.
function drawCats(){document.getElementById('cats').innerHTML=cats.map(c=>`<button class="${c===cat&&!onlyFav?'on':''}" onclick="setCat('${esc(c)}')">${esc(c)||'Tudo'}</button>`).join('')}
function setCat(c){cat=c;onlyFav=false;lim=PAGE;render()}
function off(p){let m=(p.badge||'').match(/(\d+)%/);return m?+m[1]:0}
