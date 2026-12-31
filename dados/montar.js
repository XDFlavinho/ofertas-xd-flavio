// Remonta window.P (todas as ofertas) na ordem original a partir dos arquivos por loja.
// Guarda o índice original em _orig pra fusão progressiva das partes restantes
// (js/catalogo-completo.js) manter a mesma ordem.
(function(){var todas=[];var partes=window.__PARTES||{};Object.keys(partes).forEach(function(k){todas=todas.concat(partes[k]);});todas.sort(function(a,b){return a[0]-b[0];});window.P=todas.map(function(par){par[1]._orig=par[0];return par[1];});})();
