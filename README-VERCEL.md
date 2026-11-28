# Publicar Casa & Forma na Vercel (PostgreSQL)

Esta versão foi preparada para hospedagem na Vercel. O banco local SQLite foi substituído por PostgreSQL, pois o armazenamento local da Vercel não deve ser usado para persistir pedidos, usuários ou estoque. Recomendação: Neon PostgreSQL.

## 1. Criar o banco PostgreSQL no Neon

1. Acesse https://neon.tech/ e crie uma conta/projeto PostgreSQL.
2. No painel do projeto, copie a connection string **pooled** (com `-pooler` no host) e a connection string **direct** (sem `-pooler`).
3. Guarde as duas URLs. Não publique nem envie essas URLs em prints ou repositórios.

## 2. Preparar o projeto

1. Extraia o ZIP e abra no VS Code a pasta `casa-forma-admin-fix`, a mesma que contém `package.json`.
2. Copie `.env.example` para `.env`.
3. Preencha o arquivo `.env` com as duas URLs do Neon e os dados abaixo:

```env
DATABASE_URL="URL_POOLED_DO_NEON"
DIRECT_URL="URL_DIRETA_DO_NEON"
SESSION_SECRET="uma-chave-aleatoria-com-pelo-menos-32-caracteres"
ADMIN_EMAIL="admin@casaforma.com"
ADMIN_PASSWORD="SENHA_FORTE_E_UNICA"
```

Gere uma chave segura para `SESSION_SECRET` (por exemplo, com `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`). Use uma senha administrativa própria; não mantenha a senha demonstrativa.

## 3. Criar as tabelas e o administrador no Neon

No terminal, dentro da pasta que contém `package.json`, execute:

```powershell
npm.cmd install
npx.cmd prisma db push
npm.cmd run db:seed
npm.cmd run build
npm.cmd run dev
```

O `db:push` cria/atualiza as tabelas no PostgreSQL indicado pelo `.env`; o seed cria/atualiza o administrador e insere produtos demonstrativos. Teste localmente antes de publicar.

## 4. Enviar o código ao GitHub

1. Crie um repositório no GitHub.
2. Envie o conteúdo da pasta do projeto (incluindo `package.json`, `app`, `prisma` e `vercel.json`).
3. **Não envie o `.env`**. Ele contém credenciais e já está ignorado pelo `.gitignore`.

## 5. Publicar na Vercel

1. Entre em https://vercel.com/ e escolha **Add New → Project**.
2. Importe o repositório GitHub.
3. Framework Preset: **Next.js**. Root Directory: `./` se `package.json` estiver na raiz do repositório.
4. Em **Environment Variables**, cadastre estas cinco variáveis para Production (e Preview, se desejar):
   - `DATABASE_URL` = URL pooled do Neon
   - `DIRECT_URL` = URL direta do Neon
   - `SESSION_SECRET` = a mesma chave forte criada anteriormente
   - `ADMIN_EMAIL` = e-mail do administrador
   - `ADMIN_PASSWORD` = senha forte do administrador
5. Clique em **Deploy**. O build executa `prisma generate` e `next build`.

Se `package.json` estiver dentro de uma subpasta do repositório, configure essa pasta como **Root Directory** na Vercel.

## 6. Acessar o site

Após o deploy, a Vercel fornecerá um endereço `https://...vercel.app`. Acesse `/login` para entrar e `/admin` para abrir o painel.

## Atualizações futuras do banco

Quando o schema Prisma mudar, atualize o banco Neon usando as URLs de produção no `.env` local e execute `npx.cmd prisma db push`. Depois faça novo deploy. Faça backup do banco antes de alterações estruturais.

## Importante

- Não use `file:./dev.db` na Vercel. Esta versão exige PostgreSQL.
- Não coloque senhas/URLs do banco no GitHub.
- Pagamento online não está integrado; pedidos são registros internos.
- Antes de uso comercial, configure domínio, backups, política de privacidade, recuperação de senha, proteção contra abuso e gateway de pagamento.
- O seed deve ser executado uma vez apontando para o banco Neon desejado. Evite executar repetidamente com credenciais administrativas diferentes sem intenção de redefinir a senha.
