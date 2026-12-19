// Toolbar sticky, filtro só-favoritos, reveal dos cards, scroll infinito em lotes, estado vazio e voltar ao topo.
(function(){
 "use strict";
 var reduz=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 // Toolbar sticky: sai de dentro do hero (senão o sticky morre no fim do hero)
 var toolbar=document.querySelector(".toolbar"),hero=document.querySelector(".hero");
 var header=document.querySelector("header");
 function alturaHeader(){
  if(header)document.documentElement.style.setProperty("--header-h",header.offsetHeight+"px");
 }
 if(toolbar&&hero&&hero.parentNode)hero.parentNode.insertBefore(toolbar,hero.nextSibling);
 alturaHeader();window.addEventListener("resize",alturaHeader,{passive:true});
 // Alternância "só favoritos" na toolbar (usa o mesmo estado do showFavs original)
 var filters=toolbar?toolbar.querySelectorAll(".filters"):null;
 if(filters&&filters.length){
  var favBtn=document.createElement("button");favBtn.type="button";favBtn.id="favToggle";
  favBtn.textContent="♥ Só favoritos";favBtn.setAttribute("aria-pressed","false");
  filters[filters.length-1].appendChild(favBtn);
  favBtn.addEventListener("click",function(){
   onlyFav=!onlyFav;if(onlyFav)cat="";lim=PAGE;render();
  });
  var titulo=document.getElementById("listTitle");
  function syncFavBtn(){favBtn.setAttribute("aria-pressed",String(!!onlyFav));}
  if(titulo&&"MutationObserver" in window)
   new MutationObserver(syncFavBtn).observe(titulo,{childList:true});
 }
 // Reveal suave só nos cards novos (não re-anima os que já estavam na tela)
 var grid=document.getElementById("grid"),vistos=0;
 function revelar(){
  var cards=grid.querySelectorAll(".card");
  cards.forEach(function(card,i){
   if(reduz)return;
   if(i>=vistos||cards.length<=vistos){
    if(i<24){card.classList.add("card-novo");card.style.setProperty("--i",String(i%12));}
   }
  });
  vistos=cards.length;
 }
 revelar();
 if("MutationObserver" in window)
  new MutationObserver(revelar).observe(grid,{childList:true});
 // Scroll infinito em lotes (o botão "Mostrar mais" continua como reserva)
 var more=document.getElementById("more");
 var carregando=document.createElement("div");carregando.className="carregando";
 carregando.setAttribute("aria-hidden","true");
 var sentinela=document.createElement("div");sentinela.className="sentinela";
 if(more&&more.parentNode){
  more.parentNode.insertBefore(carregando,more.nextSibling);
  more.parentNode.insertBefore(sentinela,carregando.nextSibling);
 }
 var ocupado=false;
 if("IntersectionObserver" in window&&more){
  new IntersectionObserver(function(entries){
   if(!entries[0].isIntersecting||ocupado||more.hidden)return;
   ocupado=true;carregando.classList.add("on");
   setTimeout(function(){
    if(!more.hidden&&typeof showMore==="function")showMore();
    carregando.classList.remove("on");ocupado=false;
   },reduz?0:220);
  },{rootMargin:"700px 0px"}).observe(sentinela);
 }
 // Estado vazio bonito com botão de limpar filtros
 var empty=document.getElementById("empty");
 function enfeitarVazio(){
  if(!empty||empty.hidden||empty.querySelector(".limpar-filtros"))return;
  var b=document.createElement("button");b.type="button";b.className="limpar-filtros";
  b.textContent="Limpar busca e filtros";
  b.addEventListener("click",function(){
   document.getElementById("q").value="";
   document.getElementById("store").value="";
   document.getElementById("price").value="0";
   document.getElementById("sort").value="";
   onlyFav=false;if(typeof setCat==="function")setCat("");
  });
  empty.appendChild(b);
 }
 if(empty&&"MutationObserver" in window)
  new MutationObserver(enfeitarVazio).observe(empty,{childList:true,attributes:true,attributeFilter:["hidden"]});
 // Voltar ao topo só aparece depois de rolar (não cobre botão à toa)
 var top=document.getElementById("top");
 function syncTop(){if(top)top.classList.toggle("mostrar",window.scrollY>700);}
 syncTop();window.addEventListener("scroll",syncTop,{passive:true});
})();
