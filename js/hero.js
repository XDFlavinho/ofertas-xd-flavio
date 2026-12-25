// Hero novo: spotlight no ponteiro, bento com contagens reais e marquee de categorias clicável.
(function(){
 "use strict";
 var reduz=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 var hero=document.querySelector(".hero");
 if(!hero||typeof P==="undefined")return;
 // Contagem do hero calculada dos dados carregados (não desatualiza)
 var heroTotal=document.getElementById("heroTotal");
 if(heroTotal)heroTotal.textContent=P.length.toLocaleString("pt-BR")+" ofertas";
 // Spotlight que segue o ponteiro (estilo Magic UI/Aceternity, CSS puro)
 if(!reduz&&window.matchMedia("(hover:hover)").matches){
  var pendente=false;
  hero.addEventListener("pointermove",function(e){
   if(pendente)return;pendente=true;
   requestAnimationFrame(function(){
    var r=hero.getBoundingClientRect();
    hero.style.setProperty("--mx",((e.clientX-r.left)/r.width*100)+"%");
    hero.style.setProperty("--my",((e.clientY-r.top)/r.height*100)+"%");
    pendente=false;
   });
  },{passive:true});
 }
 // Bento com números reais calculados dos dados
 var lojas={},cats={};
 P.forEach(function(p){lojas[p.store]=1;cats[p.cat]=1;});
 var bento=document.createElement("div");bento.className="bento";
 bento.setAttribute("aria-label","Resumo das ofertas");
 bento.innerHTML=
  '<div class="celula"><b>'+P.length.toLocaleString("pt-BR")+'</b><span>ofertas no ar</span></div>'+
  '<div class="celula"><b>'+Object.keys(lojas).length+'</b><span>lojas parceiras</span></div>'+
  '<div class="celula"><b>'+Object.keys(cats).length+'</b><span>categorias</span></div>'+
  '<div class="celula"><b id="bentoFavs">0</b><span>na sua lista ♥</span></div>';
 hero.appendChild(bento);
 var favCount=document.getElementById("favCount"),bentoFavs=document.getElementById("bentoFavs");
 function syncFavs(){if(favCount&&bentoFavs)bentoFavs.textContent=favCount.textContent;}
 syncFavs();
 if(favCount&&"MutationObserver" in window)new MutationObserver(syncFavs).observe(favCount,{childList:true});
 // Marquee de categorias clicável (duplicado só p/ loop visual)
 var contagens={};P.forEach(function(p){contagens[p.cat]=(contagens[p.cat]||0)+1;});
 var nomes=Object.keys(contagens).sort(function(a,b){return contagens[b]-contagens[a];});
 var marquee=document.createElement("div");marquee.className="marquee";
 marquee.setAttribute("aria-label","Categorias em destaque");
 var trilho=document.createElement("div");trilho.className="marquee-trilho";
 function botoes(oculto){
  return nomes.map(function(c){
   return '<button type="button" data-cat="'+c.replace(/"/g,"&quot;")+'"'+
    (oculto?' aria-hidden="true" tabindex="-1"':"")+">"+c+" · "+
    contagens[c].toLocaleString("pt-BR")+"</button>";
  }).join("");
 }
 trilho.innerHTML=botoes(false)+botoes(true);
 marquee.appendChild(trilho);hero.appendChild(marquee);
 trilho.addEventListener("click",function(e){
  var b=e.target.closest("button[data-cat]");if(!b)return;
  if(typeof setCat==="function")setCat(b.getAttribute("data-cat"));
  document.getElementById("listTitle").scrollIntoView({behavior:reduz?"auto":"smooth"});
 });
})();
