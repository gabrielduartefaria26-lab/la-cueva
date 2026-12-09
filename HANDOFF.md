# La Cueva — Handoff do Projeto

Guia para continuar o projeto do zero em outra máquina / outro Claude. Leia isto primeiro.

## O que é

**La Cueva** (operado por Wein Martin Berg / WMBPro) é um negócio familiar de vinhos
bio premiados + eventos de degustação, na região de Munique (Alemanha). Donos: Ana
Elvira Martin-Meza (mexicana) e Mathias Berg (alemão); a filha Julia é enóloga.

Entregamos marca + **site e-commerce** (HTML/CSS/JS puro, sem framework) com:
loja, página de produto, eventos, blog, sobre, contato, carrinho, checkout e páginas
legais. Bilíngue **alemão/português** com seletor no header (o site nasce em alemão).

**No ar:** https://la-cueva-site.vercel.app

## Estrutura das pastas

```
la-cueva/
├── HANDOFF.md              ← este arquivo
├── la-cueva-site/          ← o site e-commerce (o que está no ar)
├── la-cueva-brand/         ← hub de marca (manual + pesquisa + plano), estático
└── dossie-marca/           ← estratégia: dossiê, pesquisa de mercado, manual,
                              plano, compliance alemã, playbook (md/html/pdf)
```

### Dentro de `la-cueva-site/`

| Arquivo | Função |
|---|---|
| `index.html` … `contato.html` | páginas do site (home, loja, produto, eventos, blog, sobre, contato, carrinho, sucesso) |
| `impressum/datenschutz/agb/widerruf.html` | páginas legais alemãs |
| `admin.html` | **painel de conteúdo** (editar vinhos/blog/eventos sem programar) |
| `styles.css` | todo o estilo (tema creme + vinho) |
| `content.json` | **fonte da verdade** do conteúdo (produtos, eventos, posts, empresa) |
| `build.js` | lê o `content.json` e gera o `data.js` |
| `data.js` | conteúdo embutido no site (gerado — não editar à mão) |
| `app.js` | lógica: age gate, carrinho, slider, i18n DE/PT, render, refresh do Blob |
| `api/create-checkout-session.js` | checkout Stripe (serverless) |
| `api/save-content.js` | salva o conteúdo do painel no Vercel Blob (serverless) |
| `vercel.json` | build: `node build.js`, saída `.` |
| `package.json` | deps: `@vercel/blob`, `stripe` |

## Como rodar local

```bash
cd la-cueva-site
npm install
node build.js            # gera data.js a partir do content.json
python3 -m http.server 4600
# abre http://localhost:4600
```

As funções em `api/` (Stripe, salvar conteúdo) só rodam na Vercel, não no server local.

## Como publicar (deploy)

Já existe um projeto Vercel chamado `la-cueva-site`. Para publicar:

```bash
cd la-cueva-site
vercel --prod --yes
```

Na primeira vez numa máquina nova: `vercel login` e `vercel link` (vincular ao projeto
existente `la-cueva-site`).

## Variáveis de ambiente (segredos)

**Não estão no repositório** (ficam fora por segurança). Veja `la-cueva-site/.env.example`.
Em produção moram em **Vercel → Project → Settings → Environment Variables**:

| Variável | Para quê | Status |
|---|---|---|
| `ADMIN_TOKEN` | senha do painel `/admin.html` | definida (pedir ao Gabriel) |
| `BLOB_READ_WRITE_TOKEN` | gravar conteúdo no Vercel Blob | injetada ao linkar o store |
| `STRIPE_SECRET_KEY` | ligar o pagamento | **falta** a chave da conta da Ana |

## Como o conteúdo funciona (importante)

Dois caminhos, por design:

1. **Base estática** (para SEO e primeiro carregamento): `content.json` → `build.js` →
   `data.js`, embutido no site no deploy.
2. **Edição ao vivo pelo painel** (`/admin.html`): a Ana edita vinho/blog/evento e clica
   **Publicar**. Isso chama `api/save-content.js`, que grava um `content.json` público no
   **Vercel Blob**. O `app.js` (`refreshFromBlob()`) lê esse Blob em runtime e re-renderiza.
   Resultado: o site reflete a mudança **na hora, sem novo deploy**. Custo zero.

Store do Blob: `la-cueva-content` (público em `uokym3yymxq9vfpy.public.blob.vercel-storage.com/content.json`).

## i18n (alemão / português)

Motor no fim do `app.js`: dicionário PT→DE + MutationObserver para conteúdo dinâmico.
Idioma padrão: **alemão**. Para traduzir texto novo, todo trecho traduzível precisa estar
em um nó de texto isolado ou `<span>` próprio, e entrar no dicionário em `app.js`.

## O que está pronto

- Site completo bilíngue, responsivo (mobile ok), favicon com o brasão real
- Loja com os vinhos reais (fotos extraídas do catálogo), página de produto única
- Painel de conteúdo próprio no ar (custo zero, sem CMS pago)
- Checkout Stripe codado (cartão + Klarna) — só falta a chave
- Ícones de silhueta (sem emojis), fotos reais do casal (fundadores) e vinhedos

## O que falta (backlog)

**Dev (dá pra fazer sem o cliente):** páginas legais Versand/Rückgabe/Jugendschutz/
Zahlungsmethoden + links no rodapé; banner de cookies; auto-hospedar as fontes
(Datenschutz); catálogo em HTML/SSR (para o analista do Stripe e o Google verem os
produtos). Detalhes em `dossie-marca/` (backlog de compliance).

**Depende da Ana / do cliente:** `STRIPE_SECRET_KEY`; dados do Impressum; decisão 16/18
anos; domínio próprio; contas DHL/LUCID; licenças; revisão jurídica dos textos;
tradução final completa para o alemão; restaurantes parceiros reais (datas/nomes).

## Contexto de marca

Tudo em `dossie-marca/`: dossiê de marca, pesquisa de mercado de Munique, manual de
marca, plano de crescimento, plano de pagamento/envio na Alemanha, playbook e o
backlog de compliance (regras alemãs de e-commerce de álcool).
