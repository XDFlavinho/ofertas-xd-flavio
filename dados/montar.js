// Remonta window.P (todas as ofertas) na ordem original a partir dos arquivos por loja.
(function(){var todas=[];var partes=window.__PARTES||{};Object.keys(partes).forEach(function(k){todas=todas.concat(partes[k]);});todas.sort(function(a,b){return a[0]-b[0];});window.P=todas.map(function(par){return par[1];});})();
