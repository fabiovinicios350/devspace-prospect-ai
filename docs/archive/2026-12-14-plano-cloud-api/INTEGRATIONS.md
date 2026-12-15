# Integrações

> **Responsável por:** WhatsApp Business Platform, Google Sheets API, Claude API e n8n: autenticação, limites, custos, políticas e tratamento de falhas.
> **Não cobre:** quando enviar ou não (BUSINESS_RULES.md), estrutura interna dos módulos (ARCHITECTURE.md).
>
> Última revisão: 14/12/2026. Regras e preços da Meta mudam: revisar este documento a cada trimestre.

## 1. WhatsApp Business Platform

### 1.1 Conta e número [APROVADO, D3]

- Número atual da DevSpace Web, em **coexistência**: o mesmo número continua no app WhatsApp Business do celular e passa a funcionar na Cloud API.
- A coexistência só é feita por um parceiro da Meta (Solution Partner ou Tech Provider) pelo Embedded Signup, com o app na versão 2.24.17 ou superior ([Meta](https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/onboarding-business-app-users)).
- **[PENDENTE, D20]** Escolha do parceiro: custo, e se ele expõe a Cloud API diretamente ou por camada própria.
- **[PENDENTE]** Verificação da empresa no Meta Business Manager (ação do Fábio, pode levar dias).

Efeitos da coexistência, segundo a Meta:
- Vazão fixa de 20 mensagens por segundo no número.
- Deixam de funcionar no app: listas de transmissão (ficam somente leitura), catálogo, respostas rápidas, etiquetas, mensagens de saudação e ausência, WhatsApp para Windows e outros aparelhos conectados.
- Histórico dos últimos 180 dias pode ser sincronizado se aprovado no cadastro; o parceiro tem 24 horas para fazer a sincronização.
- Mensagens enviadas pelo app chegam à plataforma como eventos de eco. Mensagens do app são gratuitas e não afetam a janela de atendimento da API. **[PROPOSTA]** Contam como intervenção humana (BUSINESS_RULES.md, seção 10).

### 1.2 Regras de envio

- Conversa iniciada pela empresa: só por **template** aprovado.
- Janela de atendimento de 24 h: abre a cada mensagem do contato. Dentro dela, texto livre; fora dela, só template ([Meta, preços](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing)).
- **[APROVADO, D4]** Template de abordagem: só saudação ("Bom dia/Boa tarde, tudo bem?"). Risco aceito: a Meta pode recusar ou reclassificar a categoria. Se recusar, a decisão volta para revisão.
- **[PENDENTE]** Categoria a submeter (marketing ou utilidade); a Meta decide a classificação final.

### 1.3 Custos (referência, conferir antes de cada campanha)

Segundo a página de preços da Meta:
- Cobrança por mensagem entregue, conforme categoria e país, desde 1º/07/2025.
- Categorias de template: marketing, utilidade e autenticação. Respostas dentro da janela são da categoria serviço.
- A partir de 1º/10/2026, cada número tem 1.000 mensagens de serviço grátis por mês; a partir da 1.001ª há cobrança. Mensagens de utilidade dentro da janela voltaram a ser cobradas na mesma data.
- A Meta só muda preços no primeiro dia de cada trimestre, com aviso prévio.
- Valores por país não estão copiados aqui de propósito: consultar a tabela oficial na hora de planejar o volume (D5).

### 1.4 Política de IA

A Meta proíbe desde 15/01/2026 provedores de IA de uso geral no WhatsApp Business Platform, mas permite IA que apoia o negócio da própria empresa, como vendas e qualificação de leads ([TechCrunch](https://techcrunch.com/2025/10/18/whatssapp-changes-its-terms-to-bar-general-purpose-chatbots-from-its-platform), [respond.io](https://respond.io/blog/whatsapp-chatbot-policy-2026)). O uso interno se enquadra no permitido. Reavaliar contra o texto oficial antes de qualquer oferta como SaaS.

### 1.5 Webhook e falhas

- Validar a assinatura de cada chamada; gravar o evento bruto antes de processar; responder rápido.
- Eventos repetidos são ignorados pelo id único. Eventos fora de ordem são ordenados pelo horário da mensagem.
- Erro de envio: gravar código da Meta, alertar no painel. Reenvio automático só para erros temporários. **[PENDENTE]** Lista de códigos tratados, montada na fase 3 a partir da documentação vigente.
- Qualidade do número: monitorar e alertar quando cair.

## 2. Google Sheets API

- **[APROVADO]** Conectar, escolher planilha e aba, mapear colunas, pré-visualizar, identificar duplicidades e importar.
- **[APROVADO]** Depois da importação, o PostgreSQL é a fonte oficial. Sem sincronização de volta para a planilha.
- **[APROVADO]** Remessas geradas pelo Claude precisam da coluna de fonte (link público); linhas sem fonte são recusadas.
- **[PENDENTE, D18]** Autenticação: login do usuário (OAuth) ou conta de serviço; importação única ou recorrente.

## 3. Claude API

- **[APROVADO]** Um agente principal, chamado só pelo worker, com saída estruturada validada por schema (AI_AGENT.md).
- **[PROPOSTA]** Cache de prompt para regras e instruções fixas, reduzindo custo por chamada.
- Toda chamada registra modelo, versão do prompt, tokens e custo.
- Falha ou tempo esgotado: nova tentativa com espera crescente; persistindo, a conversa vai para REVISAO_HUMANA.
- **[PENDENTE, D16]** Modelo e teto de custo mensal.

## 4. n8n [APROVADO, D11]

- Roda no Docker Compose, no MVP, para notificações e automações auxiliares.
- Só chama endpoints da API do backend, com credencial própria de escopo limitado.
- Não acessa banco, Redis, WhatsApp ou Claude diretamente, e não decide envios.
- **[PENDENTE]** Quais automações o n8n terá no MVP (ex.: aviso de aprovações pendentes). Nenhuma está definida ainda.
