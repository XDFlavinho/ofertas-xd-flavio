// Botão Compartilhar (Web Share API + fallback copiar link), toast e clique no card abrindo o produto.
(function(){
 "use strict";
 var toast=document.createElement("div");toast.className="toast";
 toast.setAttribute("role","status");document.body.appendChild(toast);
 var toastTimer;
 function avisar(msg){
  toast.textContent=msg;toast.classList.add("on");
  clearTimeout(toastTimer);toastTimer=setTimeout(function(){toast.classList.remove("on");},2600);
 }
 function dadosDoCard(card){
  var buy=card.querySelector("a.buy");if(!buy)return null;
  var titulo=card.querySelector("h3"),preco=card.querySelector(".price");
  return {url:buy.href,
   title:titulo?titulo.textContent.trim():"Achadinhos XD-Flavio",
   text:(titulo?titulo.textContent.trim():"Oferta")+
        (preco?" por "+preco.textContent.replace("Preço na loja","").trim():"")};
 }
 function compartilhar(card){
  var d=dadosDoCard(card);if(!d)return;
  if(navigator.share){
   navigator.share(d).catch(function(){/* usuário cancelou */});
  }else if(navigator.clipboard&&navigator.clipboard.writeText){
   navigator.clipboard.writeText(d.text+" "+d.url).then(
    function(){avisar("Link copiado! Cola onde quiser 📋");},
    function(){avisar("Não consegui copiar — abre a oferta e copia o link.");});
  }else{
   avisar("Abre a oferta pra copiar o link da loja.");
  }
 }
 function injetarBotoes(raiz){
  (raiz||document).querySelectorAll(".card .actions").forEach(function(actions){
   if(actions.querySelector(".share-btn"))return;
   var b=document.createElement("button");b.type="button";b.className="share-btn";
   b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 16.1c-.8 0-1.5.3-2 .8L8.9 12.7a3.3 3.3 0 0 0 0-1.4l7-4.1a2.9 2.9 0 1 0-.9-1.2l-7 4.1a2.9 2.9 0 1 0 0 3.8l7.1 4.2a2.9 2.9 0 1 0 5-2Z"/></svg>';b.title="Compartilhar";b.setAttribute("aria-label","Compartilhar esta oferta");
   actions.appendChild(b);
  });
 }
 injetarBotoes(document);
 if("MutationObserver" in window){
  new MutationObserver(function(){injetarBotoes(document);})
   .observe(document.getElementById("grid"),{childList:true});
  var special=document.getElementById("special");
  if(special)new MutationObserver(function(){injetarBotoes(document);})
   .observe(special,{childList:true});
 }
 document.addEventListener("click",function(e){
  var shareBtn=e.target.closest(".share-btn");
  if(shareBtn){compartilhar(shareBtn.closest(".card"));return;}
  // Clique no card abre o produto (nunca volta ao topo); botões/links seguem o fluxo deles
  if(e.target.closest("button,a,input,select,textarea,label"))return;
  var card=e.target.closest(".card");if(!card)return;
  var buy=card.querySelector("a.buy");
  if(buy)window.open(buy.href,"_blank","noopener");
 });
})();
