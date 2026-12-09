---
slug: la-cueva
doc: plano-pagamento-envio-alemanha
gerado_em: 2026-07-25
metodo: deep-research (22 fontes, 91 claims, 23/25 confirmados em verificação 3 votos)
---

# Plano de Ação — Pagamento e Envio do E-commerce (Alemanha)
> La Cueva / Wein Martin Berg · loja de vinho online · Gröbenzell (München) · volume inicial baixo

> Aviso: não é aconselhamento jurídico. Os pontos legais (JuSchG, Verpackungsgesetz) devem passar por revisão de um advogado alemão antes do launch. Custos de frete/serviços marcados como "a confirmar" não foram validados na pesquisa e precisam de cotação real.

---

## Resumo executivo (as 3 decisões)

1. **Pagamento:** o Stripe que já montamos cobre a base (cartão, SEPA, Apple/Google Pay, Klarna), mas falta o método nº1 do país. **Adicionar PayPal** é a prioridade. Recomendação: **Mollie** como PSP principal (mais barato e cobre PayPal + Kauf auf Rechnung nativos) OU manter Stripe e **plugar PayPal (PPCP)** ao lado.
2. **Compliance (inegociável):** a verificação de idade para álcool é **obrigatória por lei NA ENTREGA física**, não basta o checkbox no site. Na prática, isso obriga usar o **DHL Ident-Check / Alterssichtprüfung**. Ignorar isso é ilegal (multa até 50.000 € + Abmahnung).
3. **Envio:** **DHL** com Ident-Check + **caixas de vinho certificadas PTZ** (para o seguro cobrir quebra). Começar com **envio próprio** (self-fulfillment) pela Ana no volume baixo.

---

## 1. Pagamento

### O cenário alemão (o que importa)
Quatro métodos concentram **~84%** do e-commerce alemão (EHI "Online-Payment 2025", base 2024, por participação de receita):

| Método | Participação | Observação |
|---|---|---|
| **PayPal** | **28,5%** | O "quase-padrão". Não oferecer dispara abandono de carrinho (até 82% desistem se falta o método preferido) |
| **Kauf auf Rechnung** (compra na fatura) | **25,8%** | Especialidade cultural alemã: recebe a mercadoria, paga em 14–30 dias. Operado por Klarna/Riverty, que assumem o risco de calote |
| **SEPA-Lastschrift** (débito) | 17,3% | |
| **Cartão** (Visa/Mastercard) | 12,3% | |

Leitura: **PayPal e Kauf auf Rechnung são as duas maiores lacunas** do stack atual (Stripe). PayPal é o mais urgente.

### O que o Stripe (já montado) cobre e o que falta
- **Cobre bem:** cartão, **SEPA-Lastschrift**, Apple Pay, Google Pay, **Klarna**, giropay.
- **Não cobre bem:** **PayPal** (Stripe não processa PayPal) e o **Kauf auf Rechnung** clássico (fatura pós-entrega). Klarna via Stripe cobre parte do "pagar depois", mas não é o mesmo que PayPal.
- Nota: a taxa do Stripe que apareceu na pesquisa foi **refutada** na verificação. Confirmar a taxa real no próprio painel do Stripe antes de decidir.

### Recomendação de stack (duas rotas)

**Rota A — Consolidar em Mollie (recomendada para simplicidade e custo):**
- **Sem mensalidade** (só paga por transação). Cartão UE **1,8% + 0,25€**; SEPA 0,35€; Klarna 2,99% + 0,35€.
- Cobre **nativamente PayPal, Klarna (Kauf auf Rechnung/Später), SEPA, Apple/Google Pay, cartão** num só provedor.
- Funciona com o site na Vercel via função serverless (troca simples pela que já existe do Stripe).

**Rota B — Manter Stripe + adicionar PayPal (PPCP):**
- PayPal Commerce Platform **2,49% + 0,35€** (padrão). Cobre PayPal, cartão, Lastschrift e "Später bezahlen" (parcelado/pós).
- Mantém o que já está pronto no Stripe e só acrescenta o botão PayPal.
- Dois provedores para conciliar (um pouco mais de gestão).

**Sugestão:** para um lojista pequeno começando, **Rota A (Mollie)** tende a ser mais limpa e barata. Se você quer aproveitar 100% do que já montamos, **Rota B** resolve a lacuna do PayPal rapidamente.

### Requisitos para habilitar
- **Gewerbe/registro comercial** ativo (da Ana / WMBPro) e dados bancários (IBAN).
- **KYC do PSP** (verificação de identidade e do negócio) — some dias úteis.
- Definir moeda EUR (já está) e faixa de países de envio (DE/AT).

---

## 2. Compliance — verificação de idade (o ponto MAIS crítico)

**A regra:** o § 9 do Jugendschutzgesetz (JuSchG) proíbe a *entrega* de álcool a menores. Juridicamente, a checagem de idade **tem que acontecer na ENTREGA física** (Versandebene), não só no pedido (Bestellebene). **Um aviso no site ("só vendemos a maiores") é insuficiente** — isso foi decidido em tribunal (LG Bochum, Az. 13 O 1/19: um gin entregue por DHL padrão, sem checagem, foi julgado ilegal).

**Risco de ignorar:** multa até **50.000 €** e Abmahnungen (notificações concorrenciais).

**Nuance importante para vinho:** para **vinho e cerveja o limite legal é 16 anos** (18 é só para destilados/Branntwein). O DHL Ident-Check permite escolher **16 ou 18**. Para vinho, pode-se usar **16** (público maior) ou manter **18** por conservadorismo. Decidir com a Ana. *(No site, o age gate atual está em 18 — seguro; podemos baixar para 16 se a oferta for só vinho.)*

**Quem faz a checagem na porta:**
| Transportadora | Faz checagem de idade? | Detalhe |
|---|---|---|
| **DHL** (Ident-Check / Alterssichtprüfung) | **Sim** | Distingue **16 e 18 anos** — ideal para vinho |
| **Hermes** (IdentService) | Sim, mas só **18** | Indício de exigir volume alto (~75 mil pacotes/ano) → provavelmente inviável para a La Cueva |
| DPD / GLS / UPS | **Não** (só identidade) | Não cumprem sozinhos a obrigação |

**Conclusão prática:** **DHL Ident-Check** é a via realista para volume baixo.

**Outras obrigações que entram aqui:**
- **Verpackungsgesetz + registro LUCID (ZSVR):** quem envia mercadoria embalada precisa se registrar no cadastro **LUCID** e licenciar as embalagens num "Duales System". *(Passos/custos exatos: a confirmar — não cobertos na pesquisa.)*
- **Páginas legais** (Impressum, Datenschutz, AGB, Widerruf): já deixamos estruturadas no site; precisam dos dados reais da Ana + revisão jurídica.
- **MwSt. 19%:** já contemplado nos preços.

---

## 3. Envio / Logística

- **Transportadora:** **DHL** (pela obrigatoriedade da checagem de idade). O add-on Ident-Check tem custo extra por envio — *a confirmar com a DHL.*
- **Embalagem:** usar **Weinversandkartons certificados PTZ** (DHL/UPS). Sem a caixa certificada, a transportadora pode **recusar indenização por quebra**. A certificação é específica por tamanho de garrafa (0,75l ≠ 1,0l). Custo baixo e passo operacional simples.
- **Modelo de fulfillment (recomendado por fase):**
  - **Fase 1 (agora, volume baixo): envio próprio** pela Ana, de Gröbenzell. Menor custo fixo, controle total, ideal para começar.
  - **Fase 2 (quando escalar): operador logístico (3PL/Fulfillment-Dienstleister)** que já integre DHL Ident-Check para álcool. *(Comparativo de custo 3PL vs próprio: a confirmar.)*
  - **Dropshipping do produtor:** possível em teoria, mas complica a checagem de idade e o controle de marca; não recomendado no início.

---

## 4. Checklist de execução

**Pagamento (dev + Ana):**
- [ ] Ana decide a rota: **Mollie** (consolidar) ou **Stripe + PayPal PPCP**.
- [ ] Ana abre/valida a conta do PSP (KYC, IBAN, Gewerbe).
- [ ] Dev integra o PSP na função serverless da Vercel (trocar/estender a atual do Stripe) e ativa PayPal + Kauf auf Rechnung.
- [ ] Testar um pedido real de ponta a ponta.

**Compliance (Ana + advogado):**
- [ ] Contratar **DHL Geschäftskunde** e ativar **Ident-Check / Alterssichtprüfung** (definir 16 ou 18).
- [ ] Registrar-se no **LUCID (ZSVR)** e licenciar embalagens (Duales System).
- [ ] Preencher **Impressum** real + revisão jurídica de Datenschutz/AGB/Widerruf.
- [ ] Ajustar o age gate do site (18 → 16 se for só vinho) conforme decisão.

**Envio (Ana):**
- [ ] Comprar **caixas PTZ** para 6 garrafas (0,75l).
- [ ] Definir tabela de frete e regiões (DE/AT) e refletir no checkout.

**O que precisamos da Ana:**
- Dados do Gewerbe + IBAN + dados do Impressum (razão, endereço, USt-IdNr., responsável).
- Decisão: rota de pagamento, idade (16/18), regiões de envio.
- Conta DHL comercial (ou autorização para abrirmos juntos).

---

## 5. Faixas de custo (confirmado × a confirmar)

**Confirmado (taxas públicas de PSP):**
- Mollie: sem mensalidade; cartão 1,8% + 0,25€; SEPA 0,35€; Klarna 2,99% + 0,35€.
- PayPal (PPCP): 2,49% + 0,35€ padrão.
- Kauf auf Rechnung (Klarna/Riverty): taxa ~1,5–3,5% por transação.

**A confirmar (não verificado — pedir cotação):**
- Frete DHL por pacote (caixa de 6 garrafas, nacional).
- Custo extra do DHL Ident-Check / Alterssichtprüfung por envio.
- Preço das caixas PTZ.
- Custos/prazos do registro LUCID + licença de embalagem.
- Comparativo 3PL vs envio próprio.

---

## 6. Lacunas a validar (próximo passo de pesquisa/cotação)
1. Custo real de frete DHL + add-on Ident-Check (cotar direto com a DHL).
2. Confirmar se Hermes IdentService exige volume mínimo (provável) — se sim, DHL fica como única via.
3. Passos e custos concretos do LUCID/Verpackungsgesetz.
4. Cotação de 1–2 operadores de fulfillment alemães que integrem checagem de idade para álcool.

---

## Fontes principais
- Pagamento: EHI "Online-Payment 2025" (via handelsdaten, easybill, marktundmittelstand, wix); páginas de preço de Mollie e PayPal.
- Compliance: § 9 JuSchG; sentença LG Bochum Az. 13 O 1/19; IT-Recht Kanzlei, SBS-Legal, internetrecht-rostock.
- Envio/embalagem: DHL Alterssichtprüfung Infoblatt (01/2025); fornecedores de Weinversandkartons PTZ (Verpackungsteam e outros).
