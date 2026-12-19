// Busca com debounce de 180ms e listeners de loja/preço/ordenação.
let qTimer;document.getElementById('q').addEventListener('input',()=>{clearTimeout(qTimer);qTimer=setTimeout(()=>{lim=PAGE;render()},180)});
['store','price','sort'].forEach(id=>{document.getElementById(id).addEventListener('change',()=>{lim=PAGE;render()})});
