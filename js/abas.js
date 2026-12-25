// Abas (25/12/2026): Ofertas | Cupons | Minha lista | Conta | Apoie.
// Clicou, mostra só aquela seção. Hash na URL (#ofertas, #cupons,
// #minha-lista, #conta, #apoie) pra link direto. Dados intactos:
// ofertas/cupons/favoritos continuam nos mesmos arquivos e formato.
var ABAS=['ofertas','cupons','minha-lista','conta','apoie'];
function ativarAba(nome,empurrar){
  if(ABAS.indexOf(nome)<0)nome='ofertas';
  ABAS.forEach(function(a){
    var sec=document.getElementById('aba-'+a);
    if(sec)sec.hidden=(a!==nome);
    var btn=document.querySelector('.abas button[data-aba="'+a+'"]');
    if(btn){btn.classList.toggle('on',a===nome);btn.setAttribute('aria-selected',a===nome?'true':'false')}
  });
  // Minha lista usa o mesmo render, só filtrando favoritos.
  var querFav=(nome==='minha-lista');
  if(querFav!==onlyFav){onlyFav=querFav;if(querFav)cat='';lim=PAGE;render()}
  else if(nome==='ofertas'&&onlyFav){onlyFav=false;lim=PAGE;render()}
  if(nome==='cupons'&&typeof renderCupons==='function')renderCupons();
  if(empurrar!==false&&location.hash!=='#'+nome){
    try{history.pushState(null,'','#'+nome)}catch(e){location.hash=nome}
  }
  window.scrollTo({top:0,behavior:'auto'});
}
function abaDoHash(){
  var h=(location.hash||'').replace('#','');
  return ABAS.indexOf(h)>=0?h:'ofertas';
}
document.querySelectorAll('.abas button[data-aba]').forEach(function(btn){
  btn.addEventListener('click',function(){ativarAba(btn.getAttribute('data-aba'))});
});
window.addEventListener('hashchange',function(){ativarAba(abaDoHash(),false)});
ativarAba(abaDoHash(),false);
