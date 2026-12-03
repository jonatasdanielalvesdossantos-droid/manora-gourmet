# MANORA GOURMET — Cardápio Virtual

Projeto React + TypeScript + Vite preparado para hospedagem estática na Vercel. O catálogo, o carrinho e a preparação do pedido no WhatsApp funcionam no navegador. O checkout abre uma mensagem preenchida para o cliente revisar e enviar pelo WhatsApp.

## Requisitos e comandos locais

Use Node.js 20.19 ou superior (ou 22.12 ou superior) e pnpm 10.18.0, versão fixada no projeto. Com Corepack:

```bash
corepack enable
corepack prepare pnpm@10.18.0 --activate
pnpm install --frozen-lockfile
```

Para executar o build de produção completo já existente e validar o projeto:

```bash
npm run build
```

Esse comando compila o site em `dist/public/` e também gera `dist/index.js`, o bundle do servidor Express de apoio do template. Para criar somente o artefato estático usado na Vercel:

```bash
npm run build:static
```

O diretório a publicar é `dist/public/`; não publique a pasta `dist/` inteira. O comando `pnpm dev:static` inicia o servidor de desenvolvimento do frontend. Os comandos `pnpm check` e `pnpm test` executam, respectivamente, a verificação TypeScript e os testes existentes.

## Publicar na Vercel

A configuração em `vercel.json` define os parâmetros necessários. Na importação do projeto, use a raiz do repositório e mantenha estes valores caso configure o projeto manualmente:

- Framework: **Vite**.
- Build Command: `npm run build:static`.
- Output Directory: `dist/public`.
- Install Command: deixe o padrão automático; o projeto inclui `pnpm-lock.yaml` e fixa `pnpm@10.18.0` em `package.json`.

O rewrite de `vercel.json` encaminha as rotas da aplicação de página única para `index.html`. O Vite já está configurado com o diretório de saída correto em `vite.config.ts`.

Há duas formas usuais de iniciar uma publicação quando você decidir fazê-la:

1. **Via Git:** envie este projeto para um repositório Git e importe-o pela Vercel. A Vercel usará as configurações acima.
2. **Via CLI:** na raiz do projeto, execute `npx vercel` e siga as instruções interativas. Quando quiser criar uma implantação de produção, execute `npx vercel --prod`.

Nenhuma implantação foi iniciada durante a preparação deste pacote.

## Variáveis de ambiente

**O cardápio estático não requer variáveis de ambiente na Vercel.** O catálogo e os dados comerciais estão no frontend, e o envio do pedido é feito pelo link do WhatsApp. Não é necessário configurar banco de dados, API, OAuth, Google Maps ou chaves de serviço para a versão incluída aqui.

O projeto contém arquivos de apoio do template Manus, inclusive código de servidor e configuração pública. Eles não são executados pela implantação estática configurada em `vercel.json`. O caminho do banner também foi tornado local em `client/public/images/manora-banner.jpg`, para que a página não dependa da rota de armazenamento do Manus.

## Atualizar produtos

Edite `client/src/data/catalog.ts`. Cada registro controla nome, descrição, categoria, disponibilidade, imagem, texto alternativo, tamanhos e preços em centavos. A página e os cálculos do carrinho são derivados desse catálogo. Para adicionar um sabor, inclua um registro com seus próprios dados e tamanhos; não altere preços ou disponibilidade sem confirmação comercial. Ao substituir uma fotografia, use uma imagem autorizada e ajuste `imageAlt` conforme necessário.

## Carrinho, checkout e WhatsApp

O carrinho é persistido no `localStorage` do navegador (`manora-gourmet-cart-v1`). O checkout prepara dinamicamente a mensagem e abre `https://wa.me/5521989314769`. O cliente ainda precisa revisar e enviar a mensagem no WhatsApp; o site não recebe uma confirmação do pedido. Não há pagamento online nesta versão.

O total exibido corresponde apenas aos produtos. A taxa de entrega varia e deve ser consultada pelo WhatsApp; não existe preço de frete presumido. A marca atende Santa Cruz, Rio de Janeiro, e o endereço da retirada não foi inventado. A edição do catálogo é feita neste arquivo-fonte.

## Referências oficiais

- [Vite na Vercel](https://vercel.com/docs/frameworks/frontend/vite) — detecção do Vite e fallback SPA.
- [Configuração `vercel.json`](https://vercel.com/docs/project-configuration/vercel-json) — build command, output directory e rewrites.
- [Deploy estático do Vite](https://vite.dev/guide/static-deploy) — build e publicação de arquivos estáticos.
