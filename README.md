# Bisaa

Lista privada compartilhada em português, com conclusão, fotos opcionais, filtros, progresso e sincronização via Supabase. Não exige instalação nem conta individual: o acesso é dado por um link com código secreto.

## Publicar no GitHub Pages
1. Acesse **Settings → Pages** no repositório.
2. Em **Build and deployment**, selecione **Deploy from a branch**.
3. Selecione a branch **main**, pasta **/(root)** e clique em **Save**.
4. Acesse https://lohanrosha02-gif.github.io/Issac-Help/ usando o link privado entregue separadamente.

## Banco de dados
A tabela dedicada `public.bisaa_tasks` foi configurada no projeto Supabase já conectado. A política RLS limita as operações ao código privado (validado por SHA-256). Não coloque o código privado no repositório nem compartilhe o link com terceiros. O frontend contém somente a chave pública anon do Supabase e o hash do código.

Fotos são redimensionadas para até 1280 px e comprimidas como JPEG. A lista consulta metadados; a foto completa só é solicitada quando o usuário abre **Ver foto**. A atualização usa mensagens de notificação Realtime sem conteúdo do item, com consulta periódica de reserva.
