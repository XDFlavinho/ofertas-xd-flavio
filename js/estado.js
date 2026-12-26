// Estado global compartilhado (cat, onlyFav, lim, PAGE, favoritos) + norm/esc + índice das ofertas.
let cat='',onlyFav=false,lim=48;const PAGE=48;
const store={get(k,d){try{return localStorage.getItem(k)??d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
let favs=[];try{favs=JSON.parse(store.get('favs','[]'))}catch(e){favs=[]} if(!Array.isArray(favs))favs=[]; favs=favs.filter(n=>Number.isInteger(n)&&n>=0&&n<P.length).slice(0,500);
let favSet=new Set(favs);
function norm(t){return (t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')}
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;')}
function urlSegura(u){if(typeof u==='string'&&/^data:image\/(png|jpe?g|webp|gif);base64,/i.test(u))return u;try{const x=new URL(u);return x.protocol==='https:'?x.href:'#'}catch(e){return '#'}}
P.forEach((p,i)=>{p._i=i;p._q=norm(p.title+' '+p.desc+' '+p.cat+' '+p.store)});
const cats=['',...['Roupas Femininas','Roupas Masculinas'].filter(c=>P.some(p=>p.cat===c)),...[...new Set(P.map(p=>p.cat))].filter(c=>c!=='Roupas Femininas'&&c!=='Roupas Masculinas')];
