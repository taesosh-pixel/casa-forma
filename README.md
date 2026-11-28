# Casa & Forma — loja e gestão administrativa

Projeto Next.js 14, React, TypeScript e Prisma. Esta edição usa **PostgreSQL** e está preparada para deploy na Vercel.

- Para publicar na Vercel e configurar o Neon, siga [`README-VERCEL.md`](README-VERCEL.md).
- Abra no VS Code a pasta que contém `package.json`.
- Crie `.env` a partir de `.env.example` e preencha as URLs PostgreSQL.

## Comandos principais

```powershell
npm.cmd install
npx.cmd prisma db push
npm.cmd run db:seed
npm.cmd run dev
```

## Rotas
- `/` loja
- `/cadastro` cadastro de cliente
- `/login` login
- `/admin` painel administrativo
- `/conta/pedidos` pedidos do cliente

O projeto registra pedidos internamente, mas não processa pagamentos reais. Os produtos e dados iniciais são demonstrativos.
