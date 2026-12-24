// Cupons de desconto verificados (dados/cupons.js). Lista geral + cupom no card
// só quando loja + categoria + valor mínimo + palavra-chave do título casam.
function cuponsValidos(){
  var d=window.CUPONS||{cupons:[]};
  var hoje=new Date();
  return (d.cupons||[]).filter(function(c){
    if(!c.validade||/sem validade/i.test(c.validade))return true;
    var v=new Date(c.validade);return isNaN(v)||v>=hoje;
  });
}
function copiarCupom(codigo,btn){
  function ok(){if(btn){var t=btn.textContent;btn.textContent='Copiado ✓';setTimeout(function(){btn.textContent=t},1600)}}
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(codigo).then(ok).catch(function(){fallback()})}else fallback();
  function fallback(){var ta=document.createElement('textarea');ta.value=codigo;document.body.appendChild(ta);ta.select();try{document.execCommand('copy')}catch(e){}ta.remove();ok()}
}
function cupomDoCard(p){
  var titulo=(p.title||'').toLowerCase();
  var achados=cuponsValidos().filter(function(c){
    if(!c.no_card)return false;
    if(c.loja!==p.store)return false;
    if(c.valor_minimo&&(+p.num||0)<c.valor_minimo)return false;
    if(c.categorias&&c.categorias.length&&c.categorias.indexOf(p.cat)<0)return false;
    if(c.palavras&&c.palavras.length&&!c.palavras.some(function(w){return titulo.indexOf(w)>=0}))return false;
    return true;
  });
  if(!achados.length)return '';
  achados.sort(function(a,b){return (b.desconto_valor||0)-(a.desconto_valor||0)});
  var c=achados[0];
  return '<div class="cupom-card"><span>🎟️ <strong>'+esc(c.codigo)+'</strong> · '+esc(c.condicao_resumo)+' <small>(itens selecionados, confere no carrinho)</small></span>'
    +'<button type="button" onclick="copiarCupom(\''+esc(c.codigo)+'\',this)">Copiar</button></div>';
}
function showCupons(){
  var box=document.getElementById('cuponsBox');
  if(!box)return;
  if(!box.hidden){box.hidden=true;return}
  var lista=cuponsValidos();
  var porLoja={};
  lista.forEach(function(c){(porLoja[c.loja]=porLoja[c.loja]||[]).push(c)});
  var html='<div class="cupons-head"><h2>🎟️ Cupons de desconto</h2><button type="button" onclick="showCupons()" aria-label="Fechar cupons">✕</button></div>'
    +'<p class="cupons-nota">Só cupom publicado pela loja e verificado. Vale para itens selecionados da loja — confere no carrinho antes de fechar.</p>';
  Object.keys(porLoja).forEach(function(loja){
    html+='<h3>'+esc(loja)+'</h3><div class="cupons-lista">';
    porLoja[loja].forEach(function(c){
      if(c.tipo==='ativar_na_conta'){
        html+='<div class="cupom-item"><div><strong>'+esc(c.beneficio||c.codigo)+'</strong><span>'+esc(c.condicao_resumo)+'</span></div>'
          +'<a class="cupom-abrir" href="'+esc(c.link_loja||c.fonte_url)+'" target="_blank" rel="noopener">Abrir na loja</a></div>';
      }else{
        html+='<div class="cupom-item"><div><strong>'+esc(c.codigo)+'</strong><span>'+esc(c.condicao_resumo)+'</span></div>'
          +'<button type="button" onclick="copiarCupom(\''+esc(c.codigo)+'\',this)">Copiar código</button></div>';
      }
    });
    html+='</div>';
  });
  if(!lista.length)html+='<p>Nenhum cupom verificado no momento.</p>';
  box.innerHTML=html;
  box.hidden=false;
  box.scrollIntoView({behavior:'smooth',block:'start'});
}
