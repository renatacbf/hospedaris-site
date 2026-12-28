# Hospedaris — site

Site de página única da Hospedaris (gestão profissional de hospedagem por temporada). HTML, CSS e JavaScript puros, sem build. Fontes (Instrument Serif e DM Sans) carregadas do Google Fonts.

## Arquivos
- `index.html`: conteúdo da página
- `site.css`: estilo
- `site.js`: régua do dia, serviços adicionais e formulário
- `compartilhar.jpg`: imagem que aparece ao compartilhar o link (1200×630)
- `cena.js`: cena 3D da primeira tela (WebGL, sem bibliotecas); sem WebGL, aparece um fundo em degradê
- `pedido/index.html`: lista de pedido da geladeira abastecida, para hóspedes. Fica fora do menu, do sitemap e dos buscadores (`noindex`)
- `favicon.svg`, `robots.txt`, `sitemap.xml`, `.nojekyll`

## Publicar no GitHub Pages
1. Crie um repositório (ex.: `hospedaris-site`) e envie estes arquivos na raiz.
2. Em **Settings > Pages**, escolha **Deploy from a branch**, branch `main`, pasta `/ (root)`. Salve.
3. O site abre em `https://SEU-USUARIO.github.io/hospedaris-site/`.

## Domínio hospedaris.com.br
1. Em **Settings > Pages > Custom domain**, informe `hospedaris.com.br` e salve (o GitHub cria o arquivo `CNAME`).
2. No DNS do domínio, crie quatro registros **A** para o domínio raiz (`@`): `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`.
3. Crie um registro **CNAME** para `www` apontando para `SEU-USUARIO.github.io`.
4. Aguarde a propagação, volte em Settings > Pages e marque **Enforce HTTPS**.

Se o domínio já tem e-mail configurado (contato@hospedaris.com.br), não apague os registros MX e TXT existentes.

## Formulário de avaliação
O `site.js` envia cada pedido direto para o Google Forms "Pedidos do site", na conta contato@hospedaris.com.br. As respostas vão para a planilha "Pedidos do site (respostas)", e o Google avisa por e-mail.
- O endereço e o código de cada pergunta ficam em `FORMULARIO` e `CAMPOS`, no início do `site.js`. Apagar e recriar uma pergunta muda o código dela.
- Nenhuma pergunta pode ser obrigatória no Google Forms: quem confere os campos é o site, e o Google recusaria o pedido sem avisar.
- Fora do domínio oficial, o formulário não envia nada.

## Pedido de geladeira abastecida
A página `pedido/` envia cada pedido para o Google Forms "Pedidos do concierge", na conta contato@hospedaris.com.br. Valem as mesmas regras do formulário de avaliação. Produtos e preços ficam em `DADOS`, no próprio arquivo.

## Antes de divulgar
- WhatsApp corporativo: ainda não aparece no site. Quando ativar, preencher `WHATSAPP` no início do `site.js`.
- Política de privacidade (LGPD) e termos: escrever e linkar no rodapé.
- Fotos reais: colocar os arquivos em `fotos/` e preencher `FOTOS` no início do `site.js`. Sem fotos, a área fica oculta.
- Valores e condições comerciais não aparecem no site, por decisão: são apresentados na avaliação.

## Fotos
As três fotos em `fotos/` são do Pexels, com licença gratuita. Só a primeira é de Itapema. As outras são ilustrativas e devem manter essa identificação até serem trocadas por fotos próprias.
- `itapema.jpg`: https://www.pexels.com/pt-br/foto/19826114/
- `quarto.jpg`: https://www.pexels.com/pt-br/foto/7746950/
- `preparo.jpg`: https://www.pexels.com/pt-br/foto/4153161/
