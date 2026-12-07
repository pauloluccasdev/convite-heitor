# Convite do Heitor

Projeto Next.js com formulário de presença e área dos organizadores. Cada envio vira um arquivo privado. A consulta e o download em CSV exigem a senha dos organizadores.

## Rodar localmente

1. Copie `.env.example` para `.env.local` e preencha `ORGANIZER_PASSWORD`.
2. Execute `npm ci` e `npm run dev`. Abra `http://localhost:3000`.
3. Os registros locais ficam em `.respostas/`, uma pasta ignorada pelo Git.

## Publicar na Vercel

1. Importe este repositório privado como um projeto Next.js.
2. Crie um [Vercel Blob privado](https://vercel.com/docs/vercel-blob/private-storage) e conecte-o ao projeto. Use as credenciais fornecidas pela integração do Blob.
3. Configure `ORGANIZER_PASSWORD` nas variáveis do projeto. Gere a senha de produção com `openssl rand -hex 16` e entregue-a apenas à Emilly.
4. Defina quem pode abrir o convite, pois a página inclui o endereço da festa. Depois do deploy, a área protegida fica em `/organizadores`.
