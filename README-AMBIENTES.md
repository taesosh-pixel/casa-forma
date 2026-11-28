# Atualização: produtos por ambiente

Esta atualização faz com que os produtos cadastrados no painel administrativo apareçam no catálogo do ambiente correspondente.

## O que foi ajustado

- O campo de categoria no painel foi identificado como **Ambiente do produto**, com opções alinhadas aos ambientes da página inicial.
- Ao abrir um ambiente, a página consulta novamente `/api/products`, para incluir produtos cadastrados recentemente.
- A filtragem de categorias ignora diferenças de maiúsculas, acentos e alguns nomes equivalentes (por exemplo, `Escritório` e `Home office`).
- A rota `/api/products` foi marcada como dinâmica e sem revalidação para evitar que a Vercel entregue uma lista antiga em cache.

## Como atualizar no GitHub

1. Faça backup da pasta atual do projeto.
2. Extraia este ZIP.
3. Copie os arquivos da pasta `casa-forma-admin-fix` para a pasta do seu projeto, substituindo os arquivos correspondentes.
4. Preserve a pasta `.git` e o arquivo `.env` da sua cópia local.
5. No terminal, na pasta que contém `package.json`, execute:

```powershell
git add app/page.tsx app/admin/page.tsx app/api/products/route.ts README-AMBIENTES.md
git commit -m "Exibe produtos cadastrados nos ambientes"
git push
```

A Vercel iniciará uma nova implantação automaticamente.

## Como cadastrar os móveis

1. Entre no site com a conta administradora.
2. Abra o painel `/admin`.
3. Em **Cadastro de produtos**, selecione o **Ambiente do produto** correto:
   - Sala de estar
   - Quarto
   - Cozinha e jantar
   - Home office
4. Cadastre o produto e salve.
5. Abra o ambiente correspondente na página inicial. O catálogo será atualizado e mostrará o produto.
