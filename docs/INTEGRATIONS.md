# Integrações

> **Responsável por:** Google Sheets API, login Google, link wa.me e hospedagem: autenticação, limites, custos e falhas.
> **Não cobre:** quando cada ação acontece (BUSINESS_RULES.md), colunas (SPREADSHEET_SCHEMA.md).
>
> Última revisão: 14/12/2026. Integrações anteriores (WhatsApp Cloud API, parceiro Meta, Claude API, n8n) foram superadas; ver `archive/2026-12-14-plano-cloud-api/` e DECISIONS.md.

## 1. Google Sheets API [APROVADO]

- **Autenticação:** conta de serviço de um projeto Google Cloud do Fábio, com permissão de editor apenas nesta planilha e nenhum papel no projeto. Revogar = remover o compartilhamento. Sem arquivo de chave: no Cloud Run, identidade do serviço; localmente, personificação pelo gcloud (R28).
- **Uso:** leitura das abas Base de leads, Histórico de Prospecção e Estratégia comercial; gravação por `spreadsheets.batchUpdate` / `values.batchUpdate`.
- **Limites:** 300 leituras e 300 escritas por minuto por projeto, 60 por minuto por usuário; sem custo ([Google, consultado em 14/12/2026](https://developers.google.com/sheets/api/limits)). Uso esperado: dezenas de chamadas por hora.
- **Cache:** leitura mantida em memória por poucos segundos; toda gravação relê a linha antes.
- **Falhas:** erro 429 ou 5xx → nova tentativa com espera crescente (até 3); persistindo, o painel mostra a mensagem e a opção de repetir, e nada é dado como registrado. Erro 403 (acesso retirado) → aviso para conferir o compartilhamento.
- **Duplicidades:** verificadas pelo painel na leitura (mesmo número de WhatsApp, nome parecido).

## 2. Login Google [APROVADO]

- Google Sign-In (OpenID Connect) pelo fluxo de redirecionamento no servidor (R27): `/auth/google` leva ao Google, que volta em `/auth/google/callback` com o código; o backend troca o código, valida o ID token e só aceita o e-mail configurado (o do Fábio). A tela de login só precisa do botão "Entrar com Google".
- Tela de consentimento OAuth em modo "Em teste", com o e-mail do Fábio como único usuário de teste, e só os escopos `openid`, `email` e `profile`.
- 2FA vem da própria conta Google.
- Sessão em cookie httpOnly, secure, SameSite=Lax, expiração de 7 dias, assinado e sem estado no servidor (R31). O início do login guarda `state` e o verificador PKCE num cookie assinado de 10 minutos.
- Configuração passo a passo, para esta ou outra conta: `SETUP_GOOGLE_CLOUD.md`.

## 3. WhatsApp por link wa.me [APROVADO]

- Formato: `https://wa.me/<número só dígitos>?text=<mensagem codificada com encodeURIComponent>`.
- O número vem da coluna "Número WhatsApp" (AM), com 55 + DDD.
- No celular abre o app; no computador abre uma página intermediária e depois o WhatsApp Web ou desktop.
- O painel reaproveita uma única aba nomeada para o WhatsApp, porque o WhatsApp Web aceita uma sessão ativa por vez.
- Nada é enviado automaticamente; o painel não recebe status de entrega nem respostas.
- Risco: muitas mensagens iguais em sequência aumentam o risco de denúncia do número. Mitigação: limite de 20 por lote e 40 Mensagens 1 por dia (R19) e respeito a Não contatar.

## 4. Hospedagem [APROVADO]

- Google Cloud Run na região **southamerica-east1 (São Paulo)** (R24), escala a zero, cobrança por requisição.
- Por que São Paulo: o Fábio usa o painel da região de Campinas. Medição feita em 15/12/2026 a partir do computador dele: cerca de 20 ms até São Paulo contra 165 ms ou mais até us-central1 (Iowa), a cada clique.
- Preço: São Paulo é Tier 2, cerca de 40% mais cara que us-central1 (CPU ativa US$ 0,0000336 contra US$ 0,000024 por vCPU-segundo; memória US$ 0,0000035 contra US$ 0,0000025 por GiB-segundo) ([Google Cloud](https://cloud.google.com/run/pricing)).
- Camada gratuita mensal por conta de faturamento: 2 milhões de requisições, 180 mil vCPU-segundos e 360 mil GiB-segundos, aplicada como desconto em dólar com preço Tier 1. Em São Paulo esse desconto cobre cerca de 128 mil vCPU-segundos e 257 mil GiB-segundos. O uso previsto (um usuário, poucas centenas de requisições por dia) fica bem abaixo disso. Custo esperado: perto de R$ 0 nas duas regiões.
- Exige conta de faturamento com cartão no Google Cloud, mesmo dentro da camada gratuita.
- **Meta: custo zero com hospedagem** (R24). Para isso: no máximo **1 instância** (`--max-instances=1`), mínimo 0 (escala a zero), e **alerta de orçamento de R$ 1 por mês**, com avisos em 50%, 90% e 100%, para qualquer cobrança gerar aviso. O alerta é gratuito e só avisa por e-mail; ele não bloqueia gastos.
- Imagens no Artifact Registry na mesma região, com política de limpeza que mantém só as últimas versões (0,5 GB grátis).
- Domínio próprio é opcional; o endereço padrão do Cloud Run basta. O mapeamento de domínio nativo do Cloud Run não existe em southamerica-east1; se um domínio próprio for necessário, usar Firebase Hosting ou outra opção da documentação.

## 5. Pendências

- Nenhuma de hospedagem. Região e alerta de orçamento decididos em R24.
