// Favoritos com localStorage (toggleFav/showFavs) — contrato mantido com conta-sync.js.
function toggleFav(i) {
  i = +i;
  if (!Number.isInteger(i) || i < 0 || i >= P.length) return;
  if (favSet.has(i)) favSet.delete(i);
  else {
    if (favSet.size >= 500) {
      if (typeof avisar === 'function') avisar('Limite de 500 ofertas salvas. Remova alguma pra salvar outra.');
      return;
    }
    favSet.add(i);
  }
  favs = [...favSet];
  store.set('favs', JSON.stringify(favs));
  render();
  if (window.syncFavs) window.syncFavs();
}
function showFavs() {
  if (typeof ativarAba === 'function') { ativarAba('minha-lista'); return; }
  onlyFav = true; cat = ''; resetLista(); render();
}
