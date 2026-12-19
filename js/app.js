// Inicialização: monta opções de loja, primeira renderização e remove o botão de tema.
storeOptions();render();
document.body.classList.remove("dark");document.querySelectorAll("header button").forEach(function(b){if(/Tema/.test(b.textContent))b.remove();});
