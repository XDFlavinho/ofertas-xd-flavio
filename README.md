<p align="center">
  <img src="icon-512.png" alt="Achadinhos XD-Flavio" width="180">
</p>

<h1 align="center">Achadinhos XD-Flavio</h1>

<p align="center">Ofertas de PC, games e tecnologia garimpadas, com cupons verificados e links diretos das lojas.</p>

<p align="center">
  <img src="https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white" alt="HTML5">
  <img src="https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white" alt="CSS3">
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" alt="JavaScript">
</p>

---

## Sobre o projeto

Ofertas de PC, games e tecnologia garimpadas, com cupons verificados e links diretos das lojas.

Este projeto foi criado por Flavio, do XD-Flavio e da InfoTec EF. A ideia é simples: resolver problema de verdade, de forma prática, rápida e sem complicação.

## Funcionalidades

- Catálogo enorme de ofertas de PC, games e tecnologia
- Busca, filtros por loja/categoria e favoritos
- Cupons verificados
- Conta do usuário e lista pessoal
- Links diretos de afiliado das lojas

## Tecnologias usadas

HTML, CSS e JavaScript puro, sem build. Hospedagem estática no Cloudflare Pages.

---

## Documentação do projeto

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

---

## Apoie o projeto

Se este projeto te ajudou e você quiser apoiar meu trabalho, qualquer valor ajuda demais. Obrigado!

<p>
  <a href="https://livepix.gg/xdflaviooo"><img src="https://img.shields.io/badge/LivePix-Doar-7C3AED?style=for-the-badge&logo=pix&logoColor=white" alt="Doar pelo LivePix"></a>
  <a href="https://www.paypal.com/donate/?business=VADDFNG6AF3D8&no_recurring=0&item_name=Obrigado+pela+sua+ajuda&currency_code=BRL"><img src="https://img.shields.io/badge/PayPal-Doar-00457C?style=for-the-badge&logo=paypal&logoColor=white" alt="Doar pelo PayPal"></a>
  <img src="https://img.shields.io/badge/Pix-Copia_e_Cola-32BCAD?style=for-the-badge&logo=pix&logoColor=white" alt="Pix Copia e Cola">
</p>

- **LivePix:** https://livepix.gg/xdflaviooo
- **PayPal:** https://www.paypal.com/donate/?business=VADDFNG6AF3D8&no_recurring=0&item_name=Obrigado+pela+sua+ajuda&currency_code=BRL
- **Pix Copia e Cola:** copie o código abaixo e cole no aplicativo do seu banco.

```text
00020126360014br.gov.bcb.pix0114+55169940941255204000053039865802BR5910F3D_STUDIO6009Sao Paulo610901227-20062240520daqr11985267866003686304367B
```

## Quem fez

Sou Flavio, criador do canal XD-Flavio e da InfoTec EF, de Patrocínio Paulista/SP. Trabalho com informática, manutenção de computadores e criação de ferramentas simples pro dia a dia. Meus projetos nascem da minha própria necessidade: fazer mais com pouco, sem gastar dinheiro à toa e sem enrolação. Se funciona pra mim, pode funcionar pra você também.

## Minhas redes

<p>
  <a href="https://www.youtube.com/@xd-flavio"><img src="https://img.shields.io/badge/YouTube-XD--Flavio-FF0000?style=for-the-badge&logo=youtube&logoColor=white" alt="YouTube XD-Flavio"></a>
  <a href="https://www.instagram.com/_xd_flavio_"><img src="https://img.shields.io/badge/Instagram-@_xd__flavio_-E4405F?style=for-the-badge&logo=instagram&logoColor=white" alt="Instagram"></a>
  <a href="https://www.tiktok.com/@xdflavio"><img src="https://img.shields.io/badge/TikTok-@xdflavio-000000?style=for-the-badge&logo=tiktok&logoColor=white" alt="TikTok"></a>
  <a href="https://www.facebook.com/infotecef"><img src="https://img.shields.io/badge/Facebook-InfoTec_EF-1877F2?style=for-the-badge&logo=facebook&logoColor=white" alt="Facebook InfoTec EF"></a>
  <a href="https://github.com/XDFlavinho"><img src="https://img.shields.io/badge/GitHub-XDFlavinho-181717?style=for-the-badge&logo=github&logoColor=white" alt="GitHub"></a>
</p>

- **Canal:** [XD-Flavio no YouTube](https://www.youtube.com/@xd-flavio)
- **Instagram:** [@_xd_flavio_](https://www.instagram.com/_xd_flavio_)
- **TikTok:** [@xdflavio](https://www.tiktok.com/@xdflavio)
- **Facebook:** [InfoTec EF](https://www.facebook.com/infotecef)
- **Site de ofertas:** [Achadinhos XD-Flavio](https://achadinhos-xdflavio.pages.dev/)
- **Site de serviços:** [InfoTec EF](https://infotec-ef.pages.dev/)

---

<p align="center">Feito por Flavio — XD-Flavio / InfoTec EF</p>
