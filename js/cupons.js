// Cupons de desconto verificados (dados/cupons.js).
// Lista geral, faixa da home e cupom no card só quando a regra real publicada casa.
function cuponsValidos() {
  var d = window.CUPONS || { cupons: [] };
  var hoje = new Date();
  return (d.cupons || []).filter(function (c) {
    if (!c.validade || /sem validade/i.test(c.validade)) return true;
    var v = new Date(c.validade);
    return isNaN(v) || v >= hoje;
  });
}

function cuponsVerificadoTexto() {
  var d = window.CUPONS || {};
  if (!d.verificado_em) return '';
  var v = new Date(d.verificado_em);
  if (isNaN(v)) return '';
  try {
    return 'Verificado em ' + v.toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' }) + '.';
  } catch (e) {
    return 'Verificado em ' + v.toLocaleDateString('pt-BR') + '.';
  }
}

function avisarToast(msg) {
  if (typeof window.avisar === 'function') window.avisar(msg);
}

function copiarCupom(codigo, btn) {
  codigo = String(codigo == null ? '' : codigo);
  if (!codigo) return;
  function ok() {
    if (btn && btn.isConnected) {
      if (!btn.dataset.rotuloOriginal) btn.dataset.rotuloOriginal = btn.innerHTML;
      if (btn._tTimer) clearTimeout(btn._tTimer);
      btn.textContent = 'Copiado ✓';
      btn.classList.add('copiado');
      btn._tTimer = setTimeout(function () {
        if (!btn.isConnected) return;
        btn.innerHTML = btn.dataset.rotuloOriginal || 'Copiar';
        btn.classList.remove('copiado');
        btn._tTimer = null;
      }, 1600);
    }
    avisarToast('Cupom copiado');
  }
  function fallback() {
    var ta = document.createElement('textarea');
    ta.value = codigo;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    ta.remove();
    ok();
  }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(codigo).then(ok).catch(fallback);
  } else {
    fallback();
  }
}

// Objeto do cupom de card (cache por oferta; regra real: loja + no_card + mínimo + categoria + palavra-chave).
function cupomDe(p) {
  if (!p) return null;
  if (p._cupomObj !== undefined) return p._cupomObj;
  var titulo = (p.title || '').toLowerCase();
  var achados = cuponsValidos().filter(function (c) {
    if (!c.no_card) return false;
    if (c.loja !== p.store) return false;
    if (c.valor_minimo && (+precoNum(p) || 0) < c.valor_minimo) return false;
    if (c.categorias && c.categorias.length && c.categorias.indexOf(p.cat) < 0) return false;
    if (c.palavras && c.palavras.length && !c.palavras.some(function (w) { return titulo.indexOf(w) >= 0; })) return false;
    return true;
  });
  if (!achados.length) { p._cupomObj = null; return null; }
  achados.sort(function (a, b) { return (b.desconto_valor || 0) - (a.desconto_valor || 0); });
  p._cupomObj = achados[0];
  return p._cupomObj;
}

function cupomDoCard(p) {
  var c = cupomDe(p);
  if (!c) return '';
  return '<div class="cupom-card">' +
    '<div class="cupom-card-topo">' +
      '<span class="cupom-card-cod">' + IC.ticket + '<strong>' + esc(c.codigo) + '</strong></span>' +
      '<button type="button" class="cupom-copiar-mini" data-cupom="' + esc(c.codigo) + '" aria-label="Copiar cupom ' + esc(c.codigo) + '">Copiar</button>' +
    '</div>' +
    '<p class="cupom-card-cond">' + esc(c.condicao_resumo) + ' <span>(itens selecionados — confira no carrinho)</span></p>' +
  '</div>';
}

function cupomBotaoHTML(c, rotulo) {
  if (c.tipo === 'ativar_na_conta') {
    var u = c.link_loja || c.fonte_url;
    if (u && /^https:\/\//i.test(u)) {
      return '<a class="btn btn-creme" href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">Abrir na loja</a>';
    }
    return '';
  }
  return '<button type="button" class="btn btn-creme cupom-copiar" data-cupom="' + esc(c.codigo) + '" aria-label="Copiar cupom ' + esc(c.codigo) + '">' + IC.copy + ' ' + esc(rotulo || 'Copiar código') + '</button>';
}

function cupomItemHTML(c, rotulo, tag) {
  tag = tag === 'li' ? 'li' : 'article';
  var sm = storeMeta(c.loja);
  var codigoHTML = c.codigo ? '<div class="cupom-codigo">' + esc(c.codigo) + '</div>' : '';
  return '<' + tag + ' class="cupom' + (tag === 'article' ? ' cupom-item' : '') + '"' + (tag === 'li' ? ' role="listitem"' : '') + '>' +
    '<div class="cupom-topo">' +
      '<span class="cupom-loja"><span class="dot" style="--sc:' + sm.color + '" aria-hidden="true"></span>' + esc(sm.name) + '</span>' +
      '<span class="cupom-beneficio">' + esc(c.beneficio || (c.codigo ? 'Cupom ' + c.codigo : 'Benefício')) + '</span>' +
    '</div>' +
    codigoHTML +
    '<p class="cupom-cond">' + esc(c.condicao_resumo || '') + ' <small>(itens selecionados — confira no carrinho)</small></p>' +
    cupomBotaoHTML(c, rotulo) +
  '</' + tag + '>';
}

function renderFaixaCupons() {
  var box = document.getElementById('cuponsFaixa');
  var sec = document.getElementById('faixaCupons');
  if (!box || !sec) return;
  var data = document.getElementById('cuponsData');
  var vtxt = cuponsVerificadoTexto();
  if (data) data.textContent = vtxt ? vtxt + ' ' : '';
  var lista = cuponsValidos();
  if (!lista.length) { sec.hidden = true; box.innerHTML = ''; box.removeAttribute('aria-busy'); return; }
  sec.hidden = false;
  box.innerHTML = lista.map(function (c) { return cupomItemHTML(c, 'Copiar código', 'li'); }).join('');
  box.removeAttribute('aria-busy');
}

function renderCupons() {
  var box = document.getElementById('cuponsBox');
  if (!box) return;
  var lista = cuponsValidos();
  var vtxt = cuponsVerificadoTexto();
  var html = '<div class="cupons-head">' +
    '<p class="sec-eyebrow">Cupons verificados</p>' +
    '<h2>Cupons de desconto</h2>' +
    '<p class="cupons-nota">' + (vtxt ? esc(vtxt) + ' ' : '') + 'Só cupom publicado pela loja e verificado. Vale para itens selecionados da loja — confere no carrinho antes de fechar.</p>' +
  '</div>';
  if (!lista.length) {
    html += '<p class="cupons-nota">Nenhum cupom verificado no momento.</p>';
  } else {
    var porLoja = {};
    var ordem = [];
    lista.forEach(function (c) {
      if (!porLoja[c.loja]) { porLoja[c.loja] = []; ordem.push(c.loja); }
      porLoja[c.loja].push(c);
    });
    ordem.forEach(function (loja) {
      var sm = storeMeta(loja);
      html += '<section class="cupons-grupo" aria-label="Cupons ' + esc(sm.name) + '">' +
        '<h3><span class="dot" style="--sc:' + sm.color + '" aria-hidden="true"></span>' + esc(sm.name) + '</h3>' +
        '<div class="cupons-lista">' + porLoja[loja].map(function (c) { return cupomItemHTML(c, 'Copiar código'); }).join('') + '</div>' +
      '</section>';
    });
  }
  html += '<p class="cupons-rodape">Cupons conferidos na fonte oficial. Preço e disponibilidade podem mudar na loja; o desconto é aplicado no carrinho.</p>';
  box.innerHTML = html;
}

function showCupons() {
  if (typeof ativarAba === 'function') { ativarAba('cupons'); return; }
  renderCupons();
}
