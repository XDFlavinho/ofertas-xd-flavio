// Estado global compartilhado (cat, onlyFav, lim, PAGE, favoritos) + norm/esc + índice das ofertas.
let cat='',onlyFav=false,lim=48;const PAGE=48;
const store={get(k,d){try{return localStorage.getItem(k)??d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
let favs=[];try{favs=JSON.parse(store.get('favs','[]'))}catch(e){favs=[]}
let favSet=new Set(favs);
function norm(t){return (t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')}
function esc(s){return (s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
P.forEach((p,i)=>{p._i=i;p._q=norm(p.title+' '+p.desc+' '+p.cat+' '+p.store)});
const cats=['',...new Set(P.map(p=>p.cat))];
