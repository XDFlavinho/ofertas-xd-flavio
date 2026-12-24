// Renderização dos cards e da lista em lotes (card/render/showMore).
function card(p){let share=encodeURIComponent(p.title+' por '+p.price+' '+p.link);let sm=storeMeta(p.store);
let thumb=p.img
 ?`<div class="thumb">${p.badge?`<span class="badge">${esc(p.badge)}</span>`:''}${sm.logo?`<span class="store-logo"><img loading="lazy" decoding="async" src="${sm.logo}" alt="Logo ${sm.name}"></span>`:''}<img class="product-img" loading="${p._i<12?'eager':'lazy'}" decoding="async" referrerpolicy="no-referrer" src="${esc(p.img)}" alt="${esc(p.title)}" onerror="this.onerror=null;this.src='${sm.logo}';this.classList.add('fallback-logo')"></div>`
 :`<div class="thumb noimg">${p.badge?`<span class="badge">${esc(p.badge)}</span>`:''}${sm.logo?`<img class="fallback-logo" loading="lazy" decoding="async" src="${sm.logo}" alt="Logo ${sm.name}">`:''}<small>Oferta ${sm.name}</small></div>`;
return `<article class="card" style="--store:${sm.color};--store-ink:${sm.ink};--store-soft:${sm.soft}">${thumb}
<div class="body"><div class="meta-row"><span class="cat-chip">${esc(p.cat)}</span><span class="store-badge" aria-label="Loja: ${sm.name}"><span class="dot" aria-hidden="true"></span><span>${sm.name}</span></span></div><h3>${esc(p.title)}</h3><p class="desc">${esc(p.desc)}</p><div class="price-row"><div class="price"><small>Preço na loja</small>${esc(p.price)}</div></div>
${typeof cupomDoCard==='function'?cupomDoCard(p):''}
<a class="buy" target="_blank" rel="noopener sponsored" href="${esc(p.link)}">Ver oferta na ${sm.name} →</a>
<div class="actions"><button onclick="toggleFav(${p._i})">${favSet.has(p._i)?'♥ Salvo':'♡ Favoritar'}</button>
<button onclick="window.open('https://wa.me/?text=${share}','_blank')">WhatsApp</button>
<button onclick="window.open('https://t.me/share/url?url=${encodeURIComponent(p.link)}&text=${share}','_blank')">Telegram</button></div></div></article>`}
function render(){
 let q=norm(document.getElementById('q').value.trim()),st=document.getElementById('store').value,pr=+document.getElementById('price').value,so=document.getElementById('sort').value;
 let list=P.filter(p=>(!cat||p.cat===cat)&&(!st||p.store===st)&&(!onlyFav||favSet.has(p._i))&&(!q||p._q.includes(q))&&(!pr||(pr>90000?p.num>1500:p.num<=pr)));
 if(so==='low')list=[...list].sort((a,b)=>(a.num||9e9)-(b.num||9e9));if(so==='high')list=[...list].sort((a,b)=>(b.num||0)-(a.num||0));if(so==='off')list=[...list].sort((a,b)=>off(b)-off(a));
 let shown=list.slice(0,lim);
 document.getElementById('grid').innerHTML=shown.map(card).join('');
 let emp=document.getElementById('empty');emp.hidden=list.length>0;
 emp.textContent=onlyFav&&!favSet.size?'Sua lista está vazia. Toque em ♡ Favoritar num produto pra salvar aqui.':'Nada encontrado. Tenta outra busca ou limpa os filtros.';
 let more=document.getElementById('more');more.hidden=list.length<=lim;
 more.textContent='Mostrar mais ofertas ('+(list.length-lim).toLocaleString('pt-BR')+' restantes)';
 document.getElementById('favCount').textContent=favSet.size;
 document.getElementById('listTitle').textContent=onlyFav?'♥ Minha lista':(cat||'Todas as ofertas');
 document.getElementById('count').textContent=list.length.toLocaleString('pt-BR')+(list.length===1?' oferta':' ofertas')+(list.length>shown.length?' · mostrando '+shown.length.toLocaleString('pt-BR'):'');
 drawCats();drawStores();
 let filtering=q||cat||onlyFav||st||pr||so;
 let day=P[new Date().getDate()%P.length];
 document.getElementById('special').innerHTML=filtering?'':`<h2>🔥 Achado do dia</h2><div class="grid">${card(day)}</div>`;
}
function showMore(){lim+=PAGE;render()}
