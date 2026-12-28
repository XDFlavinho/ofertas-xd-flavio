// Filtros: categorias (drawCats/setCat), limpeza de texto sem preço, selo de desconto (off).
function off(p) { return (p && p._off) || 0; }

function limpaDesc(d) {
  var s = String(d || '');
  s = s.replace(/:\s*de\s*R\$\s*[\d.,]+/gi, '');
  s = s.replace(/R\$\s*[\d.,]+/g, '');
  s = s.replace(/R\$/g, '');
  s = s.replace(/\s{2,}/g, ' ').replace(/\s+([.,;:!?])/g, '$1').trim();
  return s;
}
function limpaTitulo(t) {
  return String(t || '').replace(/R\$\s*[\d.,]+/g, '').replace(/R\$/g, '').replace(/\s{2,}/g, ' ').trim();
}

var CAT_TOTAL = {};
P.forEach(function (p) { CAT_TOTAL[p.cat] = (CAT_TOTAL[p.cat] || 0) + 1; });

function drawCats(porCat, totalGeral) {
  var box = document.getElementById('cats');
  if (!box) return;
  var counts = porCat || CAT_TOTAL;
  var tudo = typeof totalGeral === 'number' ? totalGeral : P.length;
  box.innerHTML = cats.map(function (c) {
    var on = (c === cat && !onlyFav);
    var n = c === '' ? tudo : (counts[c] || 0);
    var label = c || 'Tudo';
    return '<button type="button" class="chip' + (on ? ' on' : '') + '" data-cat="' + esc(c) + '" aria-pressed="' + (on ? 'true' : 'false') + '" aria-label="Filtrar por categoria: ' + esc(label) + ' (' + n.toLocaleString('pt-BR') + ' ofertas)">' +
      '<span>' + esc(label) + '</span><span class="c">' + n.toLocaleString('pt-BR') + '</span></button>';
  }).join('');
}

function setCat(c) {
  c = String(c == null ? '' : c);
  if (c !== '' && cats.indexOf(c) < 0) return;
  cat = c;
  onlyFav = false;
  if (typeof resetLista === 'function') resetLista();
  if (typeof render === 'function') render();
  if (typeof syncURL === 'function') syncURL('push');
}

document.addEventListener('click', function (e) {
  var chip = e.target.closest('#cats [data-cat]');
  if (!chip) return;
  e.preventDefault();
  setCat(chip.getAttribute('data-cat') || '');
});
