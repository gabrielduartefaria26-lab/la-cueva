# La Cueva — Site + E-commerce

Site institucional + loja + reserva de eventos para La Cueva (Wein Martin Berg / WMBPro).
Conteúdo em **português para revisão**. Traduzir para **alemão** antes do launch (requisito do brief: "nur Deutsch").

## Páginas
- `index.html` — Home (slider, faixa de ícones, eventos, como funciona, história, produtos, empresas, localização, newsletter)
- `eventos.html` — Cronograma + formulário de reserva
- `loja.html` — Loja com filtros (23 vinhos reais do catálogo)
- `sobre.html` — Sobre Nós / história
- `blog.html` — Blog
- `contato.html` — Contato + corporativo + mapa
- `carrinho.html` — Carrinho + checkout
- `sucesso.html` — Confirmação de pedido
- Legais: `impressum.html`, `datenschutz.html`, `agb.html`, `widerruf.html` (PENDENTE: dados da Ana + revisão jurídica)

## E-commerce (checkout real)
- Carrinho via `localStorage` (produtos + reservas de evento).
- Checkout: `api/create-checkout-session.js` → **Stripe Checkout** (cartão + Klarna, EUR, locale de).

### Para o pagamento funcionar (conta da Ana)
1. Criar conta Stripe (da Ana) e habilitar Klarna.
2. Na Vercel, adicionar a variável de ambiente `STRIPE_SECRET_KEY` (chave secreta da conta dela).
3. Deploy. O checkout passa a redirecionar para o pagamento seguro.

## Deploy (Vercel)
```bash
cd ~/Projetos/Dominium/clientes/la-cueva/la-cueva-site
vercel        # primeiro deploy (define nome do projeto)
vercel --prod # produção
```
As funções em `/api` rodam como serverless na Vercel. `package.json` já inclui `stripe`.

## Pendências antes do launch
- Traduzir todo o conteúdo para o alemão.
- Impressum/Datenschutz/AGB/Widerruf: dados reais da Ana + revisão jurídica.
- Fotos reais (degustações e rótulos).
- Nomes/datas reais dos restaurantes parceiros em `data.js` (EVENTS).
- Configurar `STRIPE_SECRET_KEY` e testar um pagamento real.
- Confirmar quais vinhos têm certificação bio (evitar bio-Auslobung sem prova).
