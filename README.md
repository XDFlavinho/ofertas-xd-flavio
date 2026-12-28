# Achadinhos XD-Flavio

Catálogo de ofertas de PC, games e tecnologia (KaBuM, Shopee, AliExpress e Mercado Livre) com links de afiliado, cupons verificados e favoritos. Site estático (HTML + CSS + JS), sem build.

## Prévia local (1 comando)

Precisa apenas do Node.js instalado (não precisa instalar pacotes):

```bash
node servir-local.js
```

Depois abra `http://127.0.0.1:5511/` no navegador. Para usar outra porta: `node servir-local.js 5520`.

> É necessário abrir por HTTP (não abra o `index.html` direto como `file://`): os arquivos de `dados/` carregam as partes seguintes com `document.write`, o que só funciona via servidor.

Alternativa sem Node: `python -m http.server 5511` na pasta do site (a versão com gzip é a do `servir-local.js`).

## Estrutura

- `index.html` — página do catálogo (abas Ofertas, Cupons, Minha lista, Conta, Apoie).
- `css/fontes.css` + `fonts/` — Inter e Sora hospedadas localmente (sem Google Fonts em runtime).
- `css/bancada.css` — tema visual "Bancada noturna · ficha de oferta".
- `js/` — estado, lojas, filtros, cupons, favoritos, renderização, busca, compartilhar, abas, app, movimento (GSAP + ScrollTrigger locais em `js/vendor/`), aviso de cookies e `conta-sync.js` (Firebase, módulo ES).
- `dados/` — ofertas e cupons (NÃO editar à mão; formato `__PARTES` + `montar.js`).
- `conta.html`, `apoie.html`, `termos.html`, `privacidade.html` — páginas internas (usam `css/capivara.css`).
- `servir-local.js` — servidor de prévia local com gzip.
- `PLANO.md` — plano do redesign, achados dos dados, testes e resultados do Lighthouse.
- `_headers`, `robots.txt`, `sitemap.xml`, `img/og-achadinhos-xd-flavio.png` — SEO/cabeçalhos.

## Dados e regras

- Contagens (calculadas dos dados, nunca fixas no HTML): 69.997 ofertas — KaBuM 36.169, Shopee 31.896, AliExpress 1.660, Mercado Livre 272.
- Links de afiliado são copiados dos dados sem alteração e abertos com `rel="sponsored nofollow noopener noreferrer"`.
- Preço/estoque podem mudar na loja; o site participa de programas de afiliados.
- Publicação (GitHub/Cloudflare/Netlify) não faz parte deste pacote: requer aprovação do Flavio.
