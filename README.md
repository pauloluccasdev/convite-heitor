# Convite do Heitor

Projeto Next.js com o convite, formulário de presença e área dos organizadores. As respostas ficam no Postgres e podem ser consultadas ou baixadas em CSV após a validação da senha no servidor.

## Rodar localmente

1. Crie um banco Neon Postgres e execute [sql/schema.sql](sql/schema.sql).
2. Copie `.env.example` para `.env.local`. Preencha `DATABASE_URL` com a conexão do banco e `ORGANIZER_PASSWORD` com uma senha nova. Você pode gerar uma senha com `openssl rand -hex 16`.
3. Execute `npm ci` e `npm run dev`. Abra `http://localhost:3000`.

## Publicar na Vercel

Importe este repositório privado como um projeto Next.js. Configure `DATABASE_URL` e `ORGANIZER_PASSWORD` nas variáveis de ambiente de produção. Use uma senha diferente em previews e compartilhe a senha de produção somente com a Emilly. Antes de enviar o convite, verifique o público do deployment, pois a página inclui o endereço da festa.

A página `/organizadores` solicita a senha para visualizar as respostas ou baixar o CSV.
