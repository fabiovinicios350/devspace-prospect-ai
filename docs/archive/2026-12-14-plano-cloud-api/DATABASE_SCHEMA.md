# Modelo de dados

> **Responsável por:** entidades, campos principais, relações, unicidade, multi-tenant, RLS, auditoria e retenção.
> **Não cobre:** por que uma regra existe (BUSINESS_RULES.md), como os módulos usam as tabelas (ARCHITECTURE.md).
>
> Última revisão: 14/12/2026. Modelo conceitual: sem SQL nem migrations nesta etapa. Tipos e nomes finais serão fixados no schema Prisma na fase 1.

## 1. Convenções [PROPOSTA]

- Chave primária UUID em todas as tabelas.
- `tenant_id` em toda entidade de organização (todas, exceto `users`).
- `created_at` e `updated_at` em todas; `created_by` onde há ator humano.
- Telefones sempre em E.164 normalizado.
- Tabelas de histórico são somente inserção: `messages`, `message_versions`, `approvals`, `state_transitions`, `ai_executions`, `webhook_events`, `message_status_events`, `audit_logs`.

## 2. Entidades

Marcação: (I) prevista nas instruções; (N) nova, aprovada em 14/12/2026.

### Plataforma

| Entidade | Finalidade | Campos principais | Relações e unicidade |
| --- | --- | --- | --- |
| tenants (I) | Organização | nome, status | — |
| users (I) | Pessoa que entra no sistema (global) | e-mail, hash da senha, segredo 2FA cifrado | e-mail único |
| tenant_members (I) | Usuário dentro de uma organização | papel | (tenant_id, user_id) único |
| integrations (I) | Conexões externas | tipo (whatsapp, google, claude), status, credencial cifrada, última verificação | (tenant_id, tipo) |
| whatsapp_numbers (N) | Números conectados | id do número na Meta, id da conta (WABA), nome de exibição, modo (coexistência), qualidade | pertence a integrations |
| message_templates (N) | Templates na Meta | nome, idioma, categoria, conteúdo, status de aprovação | (tenant_id, nome, idioma) único |
| audit_logs (I) | Trilha de auditoria | tipo de ator (usuário, IA, sistema, webhook), id do ator, ação, entidade, antes, depois, id de correlação | — |

### Prospecção

| Entidade | Finalidade | Campos principais | Relações e unicidade |
| --- | --- | --- | --- |
| leads (I) | A empresa prospectada; **dono do estado** (D8) | empresa, segmento, cidade, estado atual, observações, origem, link da fonte, data de coleta, base legal | 1:N lead_contacts, conversations, state_transitions |
| lead_contacts (I) | Pessoa ou telefone da empresa | nome, telefone E.164, é contato comercial (sim/não), indicado por | (tenant_id, telefone) único |
| lead_imports (N) | Cada importação | planilha, aba, mapeamento de colunas, data, totais (importados, duplicados, recusados) | 1:N linhas importadas, ligadas ao lead criado ou atualizado |
| state_transitions (N) | Histórico de estados do lead | de, para, ator, motivo, ai_execution relacionada | N:1 leads |
| suppression_list (I) | Telefones que não podem ser contatados | telefone E.164 ou hash (após exclusão), motivo, mensagem de origem, data | (tenant_id, telefone) único |

### Mensageria

| Entidade | Finalidade | Campos principais | Relações e unicidade |
| --- | --- | --- | --- |
| conversations (I) | Troca com um contato por um número | fim da janela de 24 h, atendida por (IA ou humano), pausada até | (tenant_id, contato, número) único |
| messages (I) | Mensagem enviada ou recebida, imutável | direção, tipo, conteúdo, template usado, id da Meta, origem (plataforma, app do celular), versão de origem | (tenant_id, id da Meta) único |
| message_status_events (N) | Status vindos da Meta | status, código de erro, data | N:1 messages |
| webhook_events (N) | Evento bruto do webhook | id do evento, payload, processado em, erro | id do evento único |
| outbox (N) | Envios pendentes | mensagem a enviar, tentativas, próximo envio, status | gravado na mesma transação da decisão |

### Aprovação e IA

| Entidade | Finalidade | Campos principais | Relações e unicidade |
| --- | --- | --- | --- |
| message_versions (I) | Rascunhos de saída | conversa, número da versão, conteúdo, hash, autor (IA ou usuário), ai_execution | (conversa, número da versão) único |
| approvals (I) | Decisão sobre uma versão exata | versão, decisão, motivo, decidido por, data | N:1 message_versions |
| ai_executions (I) | Cada chamada à IA | conversa, modelo, versão do prompt, entrada, saída, validação ok/erro, tokens, custo | N:1 conversations |
| ai_rules / prompt_versions (N) | Regras e prompts ativos | versão, conteúdo, ativo desde | referenciada por ai_executions |

### Automação

| Entidade | Finalidade | Campos principais | Relações e unicidade |
| --- | --- | --- | --- |
| campaigns (I) | Campanha de abordagem | nome, critérios, template, horários, limite diário, status | 1:N campaign_leads |
| campaign_leads (N) | Participação de um lead | status na campanha, abordado em | (campanha, lead) único |
| follow_ups (I) | Retornos agendados | lead, conversa, data prevista, status, origem (IA ou usuário) | cancelados por NAO_CONTATAR |

## 3. Multi-tenant e RLS [APROVADO]

- RLS ativo desde a primeira migration em todas as tabelas com `tenant_id`.
- **[APROVADO, D7]** O Prisma acessa o banco por uma extensão que abre transação e define o tenant da sessão antes de cada operação. As políticas RLS ficam em migrations SQL escritas à mão.
- A aplicação usa um usuário de banco sem permissão para desligar RLS. Migrations rodam com outro usuário.
- **[PROPOSTA]** Chaves estrangeiras compostas com `tenant_id` entre tabelas do mesmo tenant.
- **[PENDENTE, D17]** Supressão por organização ou também global, quando houver SaaS.

## 4. Auditoria e histórico [APROVADO]

- Mensagens, versões, aprovações, transições e execuções de IA nunca são editadas nem apagadas pela aplicação.
- `audit_logs` registra toda ação de usuário, IA, sistema e webhook que altere dados.
- Nenhum segredo, token ou senha em logs.

## 5. Retenção e exclusão [APROVADO, D13]

- Leads sem negócio são anonimizados após um prazo. **[PENDENTE]** Prazo definido com o advogado.
- Exclusão a pedido do titular: dados pessoais apagados ou anonimizados em todas as tabelas; o telefone permanece apenas como hash na `suppression_list`.
- **[PROPOSTA]** A anonimização roda como job agendado do worker, com registro em auditoria.
