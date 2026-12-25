function limpaDesc(d){return String(d||'').replace(/: de R\$[^.]*?(?=\.|$)/g,'').replace(/R\$\s?[\d.,]+/g,'').replace(/\s{2,}/g,' ').replace(/\s+([.,])/g,'$1').trim()}
// Renderização dos cards e da lista em lotes (card/render/showMore).
function card(p){let share=encodeURIComponent(p.title+' por '+p.price+' '+p.link);let sm=storeMeta(p.store);
let thumb=p.img
 ?`<div class="thumb">${p.badge?`<span class="badge">${esc(p.badge)}</span>`:''}${sm.logo?`<span class="store-logo"><img loading="lazy" decoding="async" src="${sm.logo}" alt="Logo ${sm.name}"></span>`:''}<img class="product-img" loading="${p._i<12?'eager':'lazy'}" decoding="async" referrerpolicy="no-referrer" src="${esc(urlSegura(p.img))}" alt="${esc(p.title)}" onerror="this.onerror=null;this.src='${sm.logo}';this.classList.add('fallback-logo')"></div>`
 :`<div class="thumb noimg">${p.badge?`<span class="badge">${esc(p.badge)}</span>`:''}${sm.logo?`<img class="fallback-logo" loading="lazy" decoding="async" src="${sm.logo}" alt="Logo ${sm.name}">`:''}<small>Oferta ${sm.name}</small></div>`;
return `<article class="card" style="--store:${sm.color};--store-ink:${sm.ink};--store-soft:${sm.soft}">${thumb}
<div class="body"><div class="meta-row"><span class="cat-chip">${esc(p.cat)}</span><span class="store-badge" aria-label="Loja: ${sm.name}"><span class="dot" aria-hidden="true"></span><span>${sm.name}</span></span></div><h3>${esc(p.title)}</h3><p class="desc">${esc(limpaDesc(p.desc))}</p><div class="price-row"><div class="price"><small>Preço na loja</small>${esc(p.price)}</div></div>
${typeof cupomDoCard==='function'?cupomDoCard(p):''}
<a class="buy" target="_blank" rel="noopener sponsored" href="${esc(urlSegura(p.link))}">Ver oferta na ${sm.name} →</a>
<div class="actions"><button aria-label="Favoritar" title="Favoritar" onclick="toggleFav(${p._i})">${favSet.has(p._i)?'♥':'♡'}</button>
<button aria-label="Compartilhar no WhatsApp" title="WhatsApp" onclick="window.open('https://wa.me/?text=${share}','_blank')"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.2 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.9-1.2-4.7-4.1-4.9-4.3-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.4 1.8 2.2 1.2 1.1 2.3 1.5 2.6 1.6.3.1.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2.1 1c.3.2.5.3.6.4 0 .1 0 .7-.2 1.2Z"/></svg></button>
<button aria-label="Compartilhar no Telegram" title="Telegram" onclick="window.open('https://t.me/share/url?url=${encodeURIComponent(p.link)}&text=${share}','_blank')"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21.9 4.6 19 19.3c-.2 1-.8 1.2-1.6.8l-4.5-3.3-2.2 2.1c-.2.2-.4.4-.9.4l.3-4.6L18.5 7c.4-.3-.1-.5-.6-.2L7.6 13.2 3.1 11.8c-1-.3-1-1 .2-1.4l17.4-6.7c.8-.3 1.5.2 1.2.9Z"/></svg></button></div></div></article>`}
function render(){
 let q=norm(document.getElementById('q').value.trim()),st=document.getElementById('store').value,pr=+document.getElementById('price').value,so=document.getElementById('sort').value;
 // Na aba Minha lista, só favoritos (busca/filtros são da aba Ofertas).
 let list=onlyFav?P.filter(p=>favSet.has(p._i))
   :P.filter(p=>(!cat||p.cat===cat)&&(!st||p.store===st)&&(!q||p._q.includes(q))&&(!pr||(pr>90000?p.num>1500:p.num<=pr)));
 if(so==='low')list=[...list].sort((a,b)=>(a.num||9e9)-(b.num||9e9));if(so==='high')list=[...list].sort((a,b)=>(b.num||0)-(a.num||0));if(so==='off')list=[...list].sort((a,b)=>off(b)-off(a));
 let shown=list.slice(0,lim);
 let alvo=onlyFav?{grid:'listaGrid',empty:'listaEmpty',more:'listaMore',count:'listaCount'}:{grid:'grid',empty:'empty',more:'more',count:'count'};
 document.getElementById(alvo.grid).innerHTML=shown.map(card).join('');
 let emp=document.getElementById(alvo.empty);emp.hidden=list.length>0;
 if(!onlyFav)emp.textContent='Nada encontrado. Tenta outra busca ou limpa os filtros.';
 let more=document.getElementById(alvo.more);more.hidden=list.length<=lim;
 more.textContent='Mostrar mais ofertas ('+(list.length-lim).toLocaleString('pt-BR')+' restantes)';
 document.getElementById('favCount').textContent=favSet.size;
 document.getElementById('listTitle').textContent=cat||'Todas as ofertas';
 document.getElementById(alvo.count).textContent=list.length.toLocaleString('pt-BR')+(list.length===1?' oferta':' ofertas')+(list.length>shown.length?' · mostrando '+shown.length.toLocaleString('pt-BR'):'');
 drawCats();drawStores();
 let filtering=q||cat||st||pr||so;
 let day=P[new Date().getDate()%P.length];
 document.getElementById('special').innerHTML=(filtering||onlyFav)?'':`<h2>🔥 Achado do dia</h2><div class="grid">${card(day)}</div>`;
}
function showMore(){lim+=PAGE;render()}
