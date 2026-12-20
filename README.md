# Bisaa

Lista compartilhada em português, com conclusão, fotos opcionais, filtros e progresso. O mesmo código de acesso ou link privado funciona nos dois celulares.

## Arquitetura
- Interface estática no GitHub Pages (branch main, raiz).
- Banco exclusivo Bisaa no Neon (Lakebase Postgres).
- API autenticada no Neon Functions. O código de acesso é validado exclusivamente no servidor, com limite de tentativas. A credencial do banco e o código não estão no repositório.
- Os dispositivos consultam a lista automaticamente a cada 2,5 segundos enquanto a página está aberta e visível.
- Fotos opcionais JPEG, comprimidas no celular; a imagem completa é baixada somente ao abrir **Ver foto**.

Não publique o código ou o link privado em locais públicos.

## Código
- index.html: interface web.
- backend/index.mjs: API Neon Functions; exige BISAA_HASH, BISAA_CODE_HASH, BISAA_LINK_TOKEN e DATABASE_URL no ambiente do servidor.
- backend/schema.sql: schema da lista.
- backend/login-schema.sql: proteção de tentativas do código compartilhado.

Endereço público: https://lohanrosha02-gif.github.io/Issac-Help/
