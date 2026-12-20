# Bisaa

Lista compartilhada em português, com conclusão, fotos opcionais, filtros e progresso. O mesmo link privado funciona nos dois celulares.

## Arquitetura
- Interface estática no GitHub Pages (branch main, raiz).
- Banco exclusivo Bisaa no Neon (Lakebase Postgres).
- API autenticada no Neon Functions. A credencial do banco é injetada no servidor; o site não recebe o DATABASE_URL.
- Os dispositivos consultam a lista automaticamente a cada 2,5 segundos enquanto a página está aberta e visível, e ao voltar para ela. Após alterações, a própria tela atualiza imediatamente após a confirmação do servidor.
- Fotos opcionais JPEG, comprimidas no celular; a imagem completa é baixada somente ao abrir **Ver foto**.

Não publique o link privado em locais públicos. O código de acesso é verificado pelo hash, tanto na interface quanto na API.

## Código
- index.html: interface web.
- backend/index.mjs: API Neon Functions; exige BISAA_HASH e DATABASE_URL no ambiente do servidor.
- backend/schema.sql: schema da tabela.

Endereço público: https://lohanrosha02-gif.github.io/Issac-Help/ (acesso exige código privado, entregue separadamente).
