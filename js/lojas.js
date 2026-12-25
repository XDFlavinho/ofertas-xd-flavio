// Lojas: cores/logos oficiais (assets/), seletor de lojas acima dos cards e setStore().
const STORE_META={
 'mercado livre':{name:'Mercado Livre',color:'#FFE600',ink:'#2D3277',soft:'#FFF8BF',logo:'assets/logo-mercadolivre.svg'},
 'shopee':{name:'Shopee',color:'#EE4D2D',ink:'#FFFFFF',soft:'#FFE9E4',logo:'assets/logo-shopee.svg'},
 'aliexpress':{name:'AliExpress',color:'#E62E04',ink:'#FFFFFF',soft:'#FFE8E0',logo:'assets/logo-aliexpress.svg'},
 'kabum':{name:'KaBuM!',color:'#0060B1',ink:'#FFFFFF',soft:'#E2F0FB',logo:'assets/logo-kabum.svg'},
 'amazon':{name:'Amazon',color:'#FF9900',ink:'#111111',soft:'#FFF1D6',logo:''},
 'magazine luiza':{name:'Magazine Luiza',color:'#0086FF',ink:'#FFFFFF',soft:'#E1F2FF',logo:''},
 'magalu':{name:'Magalu',color:'#0086FF',ink:'#FFFFFF',soft:'#E1F2FF',logo:''},
 'pichau':{name:'Pichau',color:'#E30613',ink:'#FFFFFF',soft:'#FFE3E6',logo:''},
 'terabyte':{name:'Terabyte',color:'#7C3AED',ink:'#FFFFFF',soft:'#EFE7FF',logo:''}
};
function storeMeta(name){let k=norm(name||'').replace(/!/g,'').trim();return STORE_META[k]||{name:name||'Loja',color:'#0047FF',ink:'#FFFFFF',soft:'#EAF4FF',logo:''}}
function storeOptions(){let sel=document.getElementById('store');let counts={};P.forEach(p=>counts[p.store]=(counts[p.store]||0)+1);
 sel.innerHTML='<option value="">Todas as lojas ('+P.length.toLocaleString('pt-BR')+')</option>'+Object.keys(counts).map(st=>`<option value="${esc(st)}">${storeMeta(st).name} (${counts[st].toLocaleString('pt-BR')})</option>`).join('')}
function drawStores(){let counts={};P.forEach(p=>counts[p.store]=(counts[p.store]||0)+1);let cur=document.getElementById('store').value;
 let order=['KaBuM','Pichau','AliExpress','Shopee','Mercado Livre'];
 let btn=(v,label,count,sm)=>`<button type="button" class="store-btn ${v?'':'all'} ${cur===v?'on':''}" style="--store:${sm?sm.color:'#0047FF'};--store-ink:${sm?sm.ink:'#fff'};--store-soft:${sm?sm.soft:'#eaf4ff'}" onclick="setStore('${v}')" aria-pressed="${cur===v}">${sm&&sm.logo?`<img loading="lazy" decoding="async" src="${sm.logo}" alt="Logo ${sm.name}">`:''}<span class="n">${label}</span><span class="c">${count.toLocaleString('pt-BR')} ofertas</span></button>`;
 document.getElementById('stores').innerHTML=btn('','Todas',P.length,null)+order.map(st=>btn(st,storeMeta(st).name,counts[st]||0,storeMeta(st))).join('')}
function setStore(v){document.getElementById('store').value=v;onlyFav=false;lim=PAGE;render()}
