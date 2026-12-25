// Favoritos com localStorage (toggleFav/showFavs).
function toggleFav(i){favSet.has(i)?favSet.delete(i):favSet.add(i);favs=[...favSet];store.set('favs',JSON.stringify(favs));render();if(window.syncFavs)window.syncFavs()}
function showFavs(){onlyFav=true;cat='';lim=PAGE;render();document.getElementById('listTitle').scrollIntoView({behavior:'smooth'})}
