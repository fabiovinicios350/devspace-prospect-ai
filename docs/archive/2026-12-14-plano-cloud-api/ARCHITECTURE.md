# Arquitetura

> **Responsável por:** stack, estrutura do repositório, processos, módulos e fronteiras, filas, Policy Gate, segurança e padrões de desenvolvimento.
> **Não cobre:** regras comerciais (BUSINESS_RULES.md), tabelas e campos (DATABASE_SCHEMA.md), detalhes das APIs externas (INTEGRATIONS.md), comportamento da IA (AI_AGENT.md).
>
> Última revisão: 14/12/2026. Marcas: **[APROVADO]**, **[PROPOSTA]**, **[PENDENTE]**.

## 1. Stack [APROVADO]

| Camada | Tecnologia | Observação |
| --- | --- | --- |
| Frontend | React + TypeScript + Tailwind CSS | **[PROPOSTA]** SPA com Vite; biblioteca de componentes acessíveis sobre Radix (ex.: shadcn/ui) |
| Backend | Node.js + TypeScript, API REST, **NestJS** (D7) | Módulos NestJS espelham os módulos de domínio |
| ORM e migrations | **Prisma** (D7) | Migrations versionadas; políticas RLS em migrations SQL escritas à mão |
| Banco | PostgreSQL | Fonte oficial dos dados |
| Filas | Redis + BullMQ | Envio, IA, importação, follow-ups, agendamentos |
| IA | Claude API | Saída estruturada validada por schema |
| Mensageria | WhatsApp Business Platform (Cloud API), número em coexistência via parceiro (D3) | Parceiro a definir (D20) |
| Importação | Google Sheets API | Modo de autenticação pendente (D18) |
| Orquestração complementar | n8n, no MVP (D11) | Só acessa a API do backend |
| Infraestrutura | Docker + Docker Compose | Hospedagem adiada para a fase 3 (D10) |

Trocar qualquer tecnologia exige justificativa e aprovação.

## 2. Estilo arquitetural [APROVADO]

Monólito modular: um repositório, um banco, um deploy. Sem microsserviços.

O mesmo código sobe em **dois processos**:

| Processo | Responsabilidade |
| --- | --- |
| API | HTTP do painel, webhook da Meta, endpoints usados pelo n8n. Responde rápido e enfileira o trabalho pesado |
| Worker | Consumidores BullMQ: envio de mensagens, chamadas à Claude, importação, follow-ups, agendamentos |

## 3. Estrutura do repositório [APROVADO, D6]

```
apps/
  web/                 # React
  api/                 # NestJS: entrypoints api e worker
    src/
      modules/
        identity/      # usuários, organizações, sessão, 2FA
        integrations/  # credenciais, números do WhatsApp, templates
        compliance/    # supressão, Policy Gate, base legal
        audit/         # trilha de auditoria
        prospecting/   # leads, contatos, estados (state machine)
        messaging/     # webhook, conversas, mensagens, envio
        ai/            # agente, prompts, execuções
        approvals/     # versões e aprovações
        automation/    # campanhas, follow-ups, agendamentos, notificações
        dashboard/     # consultas agregadas
      main.api.ts
      main.worker.ts
packages/
  shared/              # tipos compartilhados web/api
  validation/          # schemas (contratos da API e saídas da IA)
  config/              # configs de TypeScript, lint, formatação
infrastructure/        # Docker Compose, scripts
docs/
```

Nomes de pastas em inglês por convenção de código; documentação em português.

## 4. Módulos e fronteiras [APROVADO]

Agrupamento lógico dos quatro engines aprovados:

| Grupo | Módulos |
| --- | --- |
| Plataforma | identity, integrations, compliance, audit |
| Prospecção | prospecting |
| AI Engine | ai |
| Messaging Engine | messaging |
| Approval Engine | approvals |
| Automation Engine | automation |
| Transversal | dashboard (só leitura) |

Regras de fronteira:
1. Cada módulo só escreve nas próprias tabelas.
2. Outros módulos usam apenas a interface pública exportada (serviços do módulo NestJS), nunca o acesso a dados interno.
3. Dependências em uma direção: Plataforma ← Prospecção ← engines. Nenhum módulo de base depende de um engine.
4. A IA não depende de aprovações nem de campanhas: produz uma proposta, e quem a consome decide o destino.
5. Só o módulo `prospecting` muda estado de lead, validando a transição contra BUSINESS_RULES.md.

## 5. Policy Gate [APROVADO]

Ponto único chamado imediatamente antes de todo envio, sem exceção. Recusa o envio se qualquer verificação falhar:

1. Telefone fora da lista de supressão e lead fora de NAO_CONTATAR.
2. Texto livre: janela de 24 h aberta. Fora dela: template aprovado na Meta.
3. Mensagem que exige aprovação: aprovação existente para a versão exata (hash do conteúdo idêntico).
4. Dentro do horário e do limite da campanha (valores em D14).
5. Conversa não assumida por humano, quando o envio vem da automação.
6. Lead com origem registrada (D1).

Toda recusa é registrada com motivo.

## 6. Fluxos técnicos

### 6.1 Mensagem recebida
1. Webhook valida a assinatura da Meta e grava o evento bruto com o id da Meta como chave única (idempotência).
2. Responde à Meta e enfileira o processamento.
3. Worker associa telefone → contato → lead, grava a mensagem e reabre a janela de 24 h.
4. Mensagem enviada pelo app do celular (coexistência) é gravada como intervenção humana.
5. **[PROPOSTA]** Mensagens seguidas do mesmo contato são agrupadas por alguns segundos antes de chamar a IA (intervalo ajustável).
6. IA devolve proposta estruturada; backend valida e aplica conforme BUSINESS_RULES.md.

### 6.2 Mensagem enviada
1. Uma decisão de envio (aprovação, campanha, follow-up) grava o envio pendente na tabela outbox, na mesma transação.
2. Worker lê o outbox, chama o Policy Gate e envia.
3. Status da Meta (enviada, entregue, lida, falhou) atualiza a mensagem. Falha gera alerta, não muda o estado do lead.

## 7. Segurança

- **[APROVADO, D12]** MVP com um usuário: e-mail e senha (hash forte) e 2FA por app autenticador. Papéis existem no banco, sem tela de gestão.
- **[APROVADO]** Credenciais fora do código: variáveis de ambiente para segredos de infraestrutura; tokens de integração cifrados no banco.
- **[APROVADO]** Isolamento por tenant com RLS desde a primeira migration (detalhe em DATABASE_SCHEMA.md). Todo job da fila carrega tenant_id.
- **[APROVADO]** Validação de entrada em todos os endpoints com os schemas de `packages/validation`.
- **[APROVADO, D11]** n8n usa credencial própria, com escopo limitado, e só chama a API do backend. Nunca acessa banco, Redis ou WhatsApp diretamente.
- **[PROPOSTA]** Webhook da Meta com verificação de assinatura; endpoints do painel com limite de requisições.
- Logs e auditoria nunca contêm segredos ou tokens.

## 8. Padrões de desenvolvimento [APROVADO]

- TypeScript estrito; `any` só com justificativa em comentário.
- Erros padronizados (código, mensagem, detalhes) em todas as respostas da API.
- Logs estruturados em JSON, com id de correlação por requisição e por job.
- Testes obrigatórios para: state machine, Policy Gate, supressão, versionamento de aprovações, validação das saídas da IA.
- API documentada (OpenAPI gerado pelo NestJS).
- Nunca afirmar que algo foi testado sem executar o teste.

## 9. Pendências

| Id | Pendência |
| --- | --- |
| D10 | Hospedagem, domínio e backups (fase 3) |
| D18 | Autenticação do Google Sheets |
| D20 | Parceiro da Meta e se ele expõe a Cloud API diretamente ou por camada própria (afeta o módulo messaging) |
| — | Aprovar as propostas marcadas: Vite + shadcn/ui, agrupamento de mensagens antes da IA, verificação de assinatura e limite de requisições |
