// Render do catálogo: filtros reais, facetas, ordenação, janela de cards (teto no DOM)
// e estado na URL (query params). Nunca inventa preço, foto, selo ou link.
var listaAtual = [], mostrados = 0, janelaIni = 0;
var PRECO_OPCOES = ['0', '50', '100', '500', '1500', '999999'];
var ORDEM_OPCOES = ['', 'low', 'high', 'off'];
var ORDEM_ROTULO = { '': 'Relevância', 'low': 'Menor preço', 'high': 'Maior preço', 'off': 'Maior desconto' };
var CATS_TECH = ['Eletrônicos', 'Periféricos', 'Notebooks', 'Peças', 'Monitores', 'Games', 'Áudio', 'Celulares', 'Casa e TV'];

function resetLista() { mostrados = 0; janelaIni = 0; }
function el(id) { return document.getElementById(id); }

function estadoAtual() {
  var q = el('q') ? el('q').value.trim() : '';
  var sm = el('store') ? el('store').value : '';
  var pr = el('price') ? el('price').value : '0';
  var so = el('sort') ? el('sort').value : '';
  return {
    q: q, qn: norm(q),
    loja: (sm && LOJA_TOTAL[sm]) ? sm : '',
    cat: cat || '',
    preco: PRECO_OPCOES.indexOf(pr) >= 0 ? pr : '0',
    ordem: ORDEM_OPCOES.indexOf(so) >= 0 ? so : '',
    cupom: !!(el('fCupom') && el('fCupom').checked),
    desconto: !!(el('fDesconto') && el('fDesconto').checked)
  };
}
function temFiltroAtivo(st) {
  return !!(st.q || st.loja || st.cat || st.preco !== '0' || st.cupom || st.desconto);
}
function _precoOk(p, pr) {
  if (pr === '0') return true;
  var n = precoNum(p);
  if (pr === '999999') return n > 1500;
  return n <= +pr;
}
function aplicarOrdem(out, ordem) {
  if (ordem === 'low') out.sort(function (a, b) { return precoNum(P[a]) - precoNum(P[b]) || a - b; });
  else if (ordem === 'high') out.sort(function (a, b) { return precoNum(P[b]) - precoNum(P[a]) || a - b; });
  else if (ordem === 'off') out.sort(function (a, b) { return (P[b]._off || 0) - (P[a]._off || 0) || a - b; });
}

// Filtra e calcula contagens facetadas reais (loja e categoria) numa passada.
function calcular(st) {
  var out = [], countsLoja = {}, countsCat = {}, totalSemLoja = 0, totalSemCat = 0;
  var termos = st.qn ? st.qn.split(/\s+/).filter(Boolean) : null;
  var i, p;
  if (termos) idxTerminar();
  if (onlyFav) {
    out = favs.filter(function (k) { return k >= 0 && k < P.length; });
    aplicarOrdem(out, st.ordem);
    return { out: out, countsLoja: null, countsCat: null, totalSemLoja: out.length, totalSemCat: out.length, totalFiltrado: out.length };
  }
  for (i = 0; i < P.length; i++) {
    p = P[i];
    if (st.cupom && !cupomDe(p)) continue;
    if (st.desconto && !(p._off > 0)) continue;
    if (!_precoOk(p, st.preco)) continue;
    if (termos) {
      var s = _idx[i] || '', okT = true;
      for (var t = 0; t < termos.length; t++) { if (s.indexOf(termos[t]) < 0) { okT = false; break; } }
      if (!okT) continue;
    }
    var okLoja = !st.loja || p.store === st.loja;
    var okCat = !st.cat || p.cat === st.cat;
    if (okCat) { countsLoja[p.store] = (countsLoja[p.store] || 0) + 1; if (okLoja) totalSemLoja++; }
    if (okLoja) { countsCat[p.cat] = (countsCat[p.cat] || 0) + 1; if (okCat) totalSemCat++; }
    if (okLoja && okCat) out.push(i);
  }
  aplicarOrdem(out, st.ordem);
  return { out: out, countsLoja: countsLoja, countsCat: countsCat, totalSemLoja: totalSemLoja, totalSemCat: totalSemCat, totalFiltrado: out.length };
}

function semFotoHTML() {
  return '<span class="sem-foto-aviso">' + IC.photo + '<span>Sem foto disponível</span></span>';
}

function card(p, opts) {
  opts = opts || {};
  var sm = storeMeta(p.store);
  var temLink = linkValido(p);
  var rel = 'sponsored nofollow noopener noreferrer';
  var titulo = limpaTitulo(p.title) || 'Oferta';
  var desc = limpaDesc(p.desc);
  var temPreco = precoNum(p) > 0 && p.price;
  var i = p._i;
  var fav = favSet.has(i);
  var imgOk = imgValida(p);
  var lazy = opts.eager ? '' : ' loading="lazy"';
  var linkAttr = temLink ? ' href="' + esc(p.link) + '" target="_blank" rel="' + rel + '"' : '';
  var h = '<article class="card" data-i="' + i + '">';

  h += '<div class="thumb' + (imgOk ? '' : ' sem-foto') + '">';
  if (p.badge) h += '<span class="badge">' + esc(p.badge) + '</span>';
  if (sm.logo) h += '<span class="store-logo"><img loading="lazy" decoding="async" src="' + esc(sm.logo) + '" alt="" width="60" height="18"></span>';
  if (imgOk) {
    h += '<img class="product-img"' + lazy + ' decoding="async" referrerpolicy="no-referrer" src="' + esc(p.img) + '" alt="' + esc(titulo) + '" width="400" height="400">';
  } else {
    h += semFotoHTML();
  }
  if (temLink) h += '<a class="thumb-link"' + linkAttr + ' tabindex="-1" aria-label="Ver oferta: ' + esc(titulo) + '"></a>';
  h += '</div>';

  h += '<div class="meta">';
  if (p.cat) h += '<span class="cat-chip" title="' + esc(p.cat) + '">' + esc(p.cat) + '</span>';
  h += '<span class="store"><i class="dot" style="--sc:' + sm.color + '" aria-hidden="true"></i><span class="store-nome">' + esc(sm.name) + '</span></span>';
  h += '</div>';

  if (temLink) {
    h += '<h3 class="titulo"><a' + linkAttr + ' title="' + esc(titulo) + '">' + esc(titulo) + '</a></h3>';
  } else {
    h += '<h3 class="titulo" title="' + esc(titulo) + '">' + esc(titulo) + '</h3>';
  }
  if (desc) h += '<p class="desc">' + esc(desc) + '</p>';

  h += '<div class="preco-bloco"><span class="preco-rotulo">' + (temPreco ? 'Preço na loja' : 'Consulte na loja') + '</span>';
  h += '<strong class="preco">' + (temPreco ? esc(p.price) : 'Ver preço na loja') + '</strong></div>';

  if (typeof cupomDoCard === 'function') h += cupomDoCard(p);

  if (temLink) {
    h += '<a class="buy"' + linkAttr + '>Ver oferta na ' + esc(sm.name) + ' ' + IC.arrow + '</a>';
  } else {
    h += '<span class="buy buy-indisponivel" aria-disabled="true">Oferta indisponível</span>';
  }

  h += '<div class="acoes">';
  h += '<button type="button" class="acao acao-fav" data-fav="' + i + '" aria-pressed="' + (fav ? 'true' : 'false') + '" aria-label="' + (fav ? 'Remover dos favoritos' : 'Salvar nos favoritos') + '" title="' + (fav ? 'Remover dos favoritos' : 'Salvar nos favoritos') + '">' + IC.heart + '</button>';
  if (temLink) {
    h += '<a class="acao acao-whats" href="https://wa.me/?text=' + encodeURIComponent(titulo + ' — ' + p.link) + '" target="_blank" rel="noopener noreferrer" aria-label="Compartilhar no WhatsApp" title="Compartilhar no WhatsApp">' + IC.wa + '</a>';
    h += '<button type="button" class="acao acao-share" data-share="' + i + '" aria-label="Compartilhar oferta" title="Compartilhar oferta">' + IC.share + '</button>';
  } else {
    h += '<button type="button" class="acao acao-share" data-share="' + i + '" aria-label="Compartilhar oferta" title="Compartilhar oferta">' + IC.share + '</button>';
  }
  h += '</div></article>';
  return h;
}

// Destaques reais: maior % de selo por loja em categorias de tecnologia, foto https
// e preço entre 60 e 3.500 reais. Desempate: título mais curto e depois menor índice.
function acharDestaques() {
  var melhor = {};
  for (var i = 0; i < P.length; i++) {
    var p = P[i];
    if (CATS_TECH.indexOf(p.cat) < 0) continue;
    if (typeof p.img !== 'string' || !/^https:\/\//i.test(p.img)) continue;
    if (!linkValido(p)) continue;
    var n = precoNum(p);
    if (n < 60 || n > 3500) continue;
    if (!(p._off > 0)) continue;
    var cur = melhor[p.store];
    if (!cur) { melhor[p.store] = p; continue; }
    if (p._off > cur._off) melhor[p.store] = p;
    else if (p._off === cur._off) {
      var tp = String(p.title || '').length, tc = String(cur.title || '').length;
      if (tp < tc) melhor[p.store] = p;
    }
  }
  return LOJAS.map(function (st) { return melhor[st]; }).filter(Boolean);
}

function renderDestaques() {
  var box = el('destaquesGrid');
  if (!box) return;
  var ds = acharDestaques();
  box.innerHTML = ds.map(function (p) { return card(p); }).join('');
  try {
    var ld = {
      '@context': 'https://schema.org', '@type': 'ItemList',
      name: 'Destaques de hoje — Achadinhos XD-Flavio',
      itemListElement: ds.map(function (p, idx) {
        var item = {
          '@type': 'Product', name: limpaTitulo(p.title),
          offers: { '@type': 'Offer', price: precoNum(p).toFixed(2), priceCurrency: 'BRL', url: p.link }
        };
        if (/^https:\/\//i.test(p.img)) item.image = p.img;
        return { '@type': 'ListItem', position: idx + 1, item: item };
      })
    };
    var s = el('ldDestaques');
    if (!s) { s = document.createElement('script'); s.type = 'application/ld+json'; s.id = 'ldDestaques'; document.head.appendChild(s); }
    s.textContent = JSON.stringify(ld);
  } catch (e) {}
}

function labelFiltrosAtivos(st) {
  var out = [];
  if (st.loja) out.push('Loja: ' + storeMeta(st.loja).name);
  if (st.cat) out.push('Categoria: ' + st.cat);
  if (st.preco !== '0') {
    out.push(st.preco === '999999' ? 'Acima de R$ 1.500' : 'Até R$ ' + (+st.preco).toLocaleString('pt-BR'));
  }
  if (st.cupom) out.push('Com cupom verificado');
  if (st.desconto) out.push('Com desconto (selo %)');
  return out;
}

function atualizarControles(st, totalFiltrado, ativo) {
  var ativos = labelFiltrosAtivos(st);
  var badge = el('filtrosBadge');
  if (badge) {
    badge.hidden = ativos.length === 0;
    badge.textContent = String(ativos.length);
  }
  var resumo = el('filtrosResumo');
  if (resumo) {
    if (ativos.length) {
      resumo.innerHTML = 'Filtros ativos: <strong>' + esc(ativos.join(' · ')) + '</strong>';
    } else {
      resumo.textContent = 'Nenhum filtro ativo — mostrando o catálogo completo.';
    }
  }
  var ver = el('verOfertas');
  if (ver) {
    ver.textContent = 'Ver ' + totalFiltrado.toLocaleString('pt-BR') + (totalFiltrado === 1 ? ' oferta' : ' ofertas');
  }
  var ord = el('abrirOrdemTxt');
  if (ord) {
    var rot = ORDEM_ROTULO[st.ordem] || 'Relevância';
    ord.textContent = rot;
    var ordBtn = el('abrirOrdem');
    if (ordBtn) ordBtn.setAttribute('aria-label', 'Ordenar por: ' + rot + '. Clique para alternar.');
  }
  var limpar = el('limparTudo');
  if (limpar) limpar.disabled = !(ativo || ativos.length);
  atualizarLimpar();
}

function atualizarLimpar() {
  var q = el('q');
  var btn = el('limparBusca');
  if (btn) btn.hidden = !(q && q.value.trim());
}

function render() {
  var st = estadoAtual();
  var res = calcular(st);
  listaAtual = res.out;
  var totalF = res.totalFiltrado;
  var listaMode = onlyFav;
  var grid = el(listaMode ? 'listaGrid' : 'grid');
  var empty = el(listaMode ? 'listaEmpty' : 'empty');
  var more = el(listaMode ? 'listaMore' : 'more');
  var count = el(listaMode ? 'listaCount' : 'count');
  if (!grid) return;

  if (mostrados <= 0) { janelaIni = 0; mostrados = Math.min(PAGE, totalF); }
  if (janelaIni > 0 && janelaIni >= totalF) { janelaIni = 0; mostrados = Math.min(CAP, totalF); }
  if (mostrados > CAP) mostrados = CAP;
  var fim = Math.min(totalF, janelaIni + mostrados);
  var slice = listaAtual.slice(janelaIni, fim);

  var html = [];
  for (var k = 0; k < slice.length; k++) {
    html.push(card(P[slice[k]], { eager: !listaMode && k < 4 }));
  }
  grid.innerHTML = html.join('');
  grid.hidden = slice.length === 0;

  if (slice.length === 0) {
    if (empty) empty.hidden = false;
    if (!listaMode && empty) {
      var msg = el('emptyTexto'), ac = el('emptyAcoes');
      if (msg) {
        if (st.q) msg.innerHTML = 'Não achei nada para <strong>“' + esc(st.q) + '”</strong>' + (temFiltroAtivo(st) && res.totalFiltrado === 0 && (st.loja || st.cat || st.preco !== '0' || st.cupom || st.desconto) ? ' com os filtros atuais' : '') + '. Tenta uma palavra mais curta, sem acento, ou limpa os filtros.';
        else msg.innerHTML = 'Nenhuma oferta bate com esses filtros. Tenta afrouxar a faixa de preço ou limpar os filtros.';
      }
      if (ac) {
        var b = '<button type="button" class="btn btn-creme" data-limpar-tudo>Limpar busca e filtros</button>';
        if (st.q) {
          b += '<span class="empty-rotulo">Tentar:</span>';
          ['placa de vídeo', 'monitor', 'ssd', 'mouse gamer', 'fone bluetooth'].forEach(function (s) {
            b += '<button type="button" class="btn btn-ghost sug-btn" data-sug="' + esc(s) + '">' + esc(s) + '</button>';
          });
        }
        ac.innerHTML = b;
      }
    }
  } else {
    if (empty) empty.hidden = true;
  }

  if (count) {
    if (listaMode) {
      count.innerHTML = totalF
        ? 'Você salvou <strong>' + totalF.toLocaleString('pt-BR') + '</strong> ' + (totalF === 1 ? 'oferta' : 'ofertas') + '. A lista fica guardada neste aparelho — com conta, sincroniza.'
        : '';
    } else if (totalF === 0) {
      count.textContent = 'Nenhuma oferta encontrada com esses filtros.';
    } else if (slice.length < totalF) {
      count.innerHTML = 'Mostrando <strong>' + slice.length.toLocaleString('pt-BR') + '</strong> de <strong>' + totalF.toLocaleString('pt-BR') + '</strong> ofertas';
    } else {
      count.innerHTML = '<strong>' + totalF.toLocaleString('pt-BR') + '</strong> ' + (totalF === 1 ? 'oferta encontrada' : 'ofertas encontradas');
    }
  }
  if (more) {
    more.hidden = slice.length === 0 || (janelaIni + slice.length >= totalF);
    more.textContent = 'Mostrar mais ofertas';
  }

  var fc = el('favCount');
  if (fc) fc.textContent = String(favSet.size);

  if (!listaMode) {
    drawStores(res.countsLoja, res.totalSemLoja);
    drawCats(res.countsCat, res.totalSemCat);
    var lt = el('listTitle');
    if (lt) {
      if (st.q) lt.textContent = 'Resultados para “' + st.q + '”';
      else if (st.cat) lt.textContent = st.cat;
      else if (st.loja) lt.textContent = 'Ofertas na ' + storeMeta(st.loja).name;
      else lt.textContent = 'Todas as ofertas';
    }
    var ativo = temFiltroAtivo(st);
    var sp = el('special'); if (sp) sp.hidden = ativo;
    var fx = el('faixaCupons');
    if (fx) fx.hidden = ativo || !(typeof cuponsValidos === 'function' && cuponsValidos().length);
  }
  atualizarControles(st, totalF, temFiltroAtivo(st));
}

function showMore() {
  var len = listaAtual.length;
  if (!len) return;
  if (janelaIni + mostrados >= len) return;
  var gridId = onlyFav ? 'listaGrid' : 'grid';
  if (mostrados < CAP) {
    mostrados = Math.min(CAP, mostrados + PAGE, len - janelaIni);
    render();
    return;
  }
  // Janela cheia (CAP): desliza mantendo o card-âncora na mesma posição da tela.
  var grid = el(gridId);
  var anchor = grid ? grid.querySelector('.card:nth-child(' + (PAGE + 1) + ')') : null;
  var antes = anchor ? anchor.getBoundingClientRect().top : null;
  var novoIni = janelaIni + PAGE;
  if (novoIni >= len) return;
  janelaIni = novoIni;
  mostrados = Math.min(CAP, len - janelaIni);
  render();
  var novoPrimeiro = grid ? grid.querySelector('.card') : null;
  if (antes != null && novoPrimeiro) {
    var depois = novoPrimeiro.getBoundingClientRect().top;
    if (Math.abs(depois - antes) > 1) window.scrollBy(0, depois - antes);
  }
}

// ---------- URL (query params) ----------
function lerURL() {
  var sp;
  try { sp = new URLSearchParams(location.search); } catch (e) { return; }
  var q = (sp.get('q') || '').slice(0, 120);
  if (el('q')) el('q').value = q;
  if (el('qBarra')) el('qBarra').value = q;
  var loja = sp.get('loja') || '';
  if (el('store')) el('store').value = (loja && LOJA_TOTAL[loja]) ? loja : '';
  var c = sp.get('cat') || '';
  cat = (c === '' || cats.indexOf(c) >= 0) ? c : '';
  var pr = sp.get('preco') || '0';
  if (el('price')) el('price').value = PRECO_OPCOES.indexOf(pr) >= 0 ? pr : '0';
  var o = sp.get('ordem') || '';
  if (el('sort')) el('sort').value = ORDEM_OPCOES.indexOf(o) >= 0 ? o : '';
  if (el('fCupom')) el('fCupom').checked = sp.get('cupom') === '1';
  if (el('fDesconto')) el('fDesconto').checked = sp.get('desconto') === '1';
  atualizarLimpar();
}

function syncURL(modo) {
  var st = estadoAtual();
  var sp = new URLSearchParams();
  if (st.q) sp.set('q', st.q);
  if (st.loja) sp.set('loja', st.loja);
  if (st.cat) sp.set('cat', st.cat);
  if (st.preco !== '0') sp.set('preco', st.preco);
  if (st.ordem) sp.set('ordem', st.ordem);
  if (st.cupom) sp.set('cupom', '1');
  if (st.desconto) sp.set('desconto', '1');
  var qs = sp.toString();
  var url = location.pathname + (qs ? '?' + qs : '') + location.hash;
  if (url === location.pathname + location.search + location.hash) return;
  try {
    if (modo === 'push') history.pushState(null, '', url);
    else history.replaceState(null, '', url);
  } catch (e) {}
}
