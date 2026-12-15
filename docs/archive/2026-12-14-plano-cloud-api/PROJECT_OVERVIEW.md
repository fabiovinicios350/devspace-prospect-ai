# DevSpace Prospect AI — Visão geral do projeto

> **Responsável por:** o porquê e o quê do produto, glossário, índice da documentação e registro das decisões.
> **Não cobre:** detalhes técnicos, regras de negócio detalhadas, prazos. Cada assunto tem um documento dono (ver Índice).
>
> Última revisão: 14/12/2026

## 1. Visão do produto

O DevSpace Prospect AI é uma plataforma de automação de prospecção comercial pelo WhatsApp oficial, com inteligência artificial (Claude API) para interpretar respostas, conduzir conversas e preparar mensagens. É de uso interno da DevSpace Web e tem arquitetura preparada para virar um SaaS no futuro, sem antecipar funcionalidades de SaaS no MVP.

Não é um disparador de mensagens. A plataforma entende o contexto de cada conversa e só executa o que as regras permitem. A IA recomenda e escreve; o backend decide e executa.

## 2. Problema

A prospecção da DevSpace Web é manual: encontrar o contato, enviar a abordagem, lembrar quem respondeu, adaptar a apresentação, identificar quem pediu retorno e respeitar quem pediu para não ser contatado. O trabalho repetitivo ocupa o tempo que deveria ir para as conversas com potencial real.

## 3. Objetivos

- Reduzir o trabalho operacional da prospecção.
- Garantir que nenhuma mensagem comercial saia sem aprovação humana.
- Respeitar imediatamente qualquer pedido de não contato.
- Manter histórico completo de conversas, versões, aprovações e decisões.
- Cumprir a LGPD e as políticas da Meta.

## 4. Usuários

- **MVP:** um único usuário, o Fábio (DevSpace Web), administrador.
- **Futuro (SaaS):** outras empresas, cada uma isolada como organização (tenant).

## 5. Funcionamento em uma frase por etapa

1. Leads entram por planilha do Google Sheets e passam a viver no PostgreSQL.
2. Campanhas selecionam leads elegíveis, respeitando a lista de supressão.
3. A primeira mensagem sai por template aprovado pela Meta.
4. Respostas chegam pelo webhook e a IA interpreta o contexto.
5. O backend valida a recomendação da IA e aplica só o permitido.
6. Mensagens de saída vão para aprovação humana, presas à versão exata do texto.
7. Follow-ups, encerramentos e pedidos de não contato são registrados e acompanhados.

## 6. Diferenciais

- Interpretação por contexto, não por palavra-chave.
- Autonomia da IA controlada pelo backend (Policy Gate antes de todo envio).
- Aprovação vinculada à versão do conteúdo.
- Supressão com prioridade máxima.
- Canal oficial da Meta.

## 7. Fora do escopo do MVP

Aplicativo mobile, múltiplos provedores de IA, vários agentes independentes, CRM financeiro, propostas complexas, integração com outros CRMs, voz, marketplace de agentes, white-label e cobrança SaaS.

## 8. Glossário

| Termo | Significado |
| --- | --- |
| Lead | A empresa prospectada. É onde mora o estado da prospecção. |
| Contato | Pessoa ou telefone de um lead. Um lead pode ter vários. |
| Conversa | Troca de mensagens com um contato por um número de WhatsApp. Guarda dados técnicos (janela de 24 h, quem está atendendo). |
| Campanha | Conjunto de leads abordados com os mesmos critérios, horário e limite. |
| Template | Mensagem pré-aprovada pela Meta, única forma de iniciar conversa. |
| Janela de 24 h | Período após a última mensagem do contato em que se pode enviar texto livre. |
| Policy Gate | Verificação única no backend antes de todo envio: supressão, janela, template, horário, limite e versão aprovada. |
| Supressão | Lista de telefones que nunca devem ser contatados. |
| Versão | Cada rascunho de uma mensagem de saída. Aprovação vale para uma versão exata. |
| Tenant | Organização. No MVP só existe a DevSpace Web. |
| Coexistência | Uso do mesmo número no app WhatsApp Business e na Cloud API ao mesmo tempo, via parceiro da Meta. |

## 9. Índice da documentação

| Documento | Responsável por |
| --- | --- |
| PROJECT_OVERVIEW.md | Visão, glossário, índice e registro de decisões |
| BUSINESS_RULES.md | Fluxo comercial, estados, autonomia da IA, supressão, LGPD do ponto de vista do negócio |
| ARCHITECTURE.md | Stack, módulos, processos, Policy Gate, segurança, estrutura do repositório |
| DATABASE_SCHEMA.md | Entidades, relações, multi-tenant, RLS, retenção |
| INTEGRATIONS.md | WhatsApp, Google Sheets, Claude API, n8n |
| AI_AGENT.md | Comportamento, ferramentas, schemas e testes da IA |
| MVP_ROADMAP.md | Escopo, fases, portais e status |

Ordem de leitura sugerida: este documento, BUSINESS_RULES, ARCHITECTURE, depois os demais conforme o assunto.

## 10. Registro de decisões

Decisões tomadas pelo Fábio. O detalhe de cada uma vive no documento dono indicado.

| Data | Id | Decisão | Documento dono |
| --- | --- | --- | --- |
| 14/12/2026 | D8 | O estado da prospecção mora no lead (empresa); conversas guardam só dados técnicos | BUSINESS_RULES |
| 14/12/2026 | D9 | No início a IA só aplica bloqueios e atualiza estados sozinha; toda mensagem de saída passa por aprovação até medir os acertos | BUSINESS_RULES, AI_AGENT |
| 14/12/2026 | D1 | Base legal: legítimo interesse documentado, origem por lead, saída fácil, validação jurídica antes da primeira campanha real | BUSINESS_RULES |
| 14/12/2026 | D4 | Template da primeira mensagem só com saudação ("Bom dia/Boa tarde, tudo bem?") | INTEGRATIONS, BUSINESS_RULES |
| 14/12/2026 | D6 | Engines como módulos dentro de apps/api; packages/ só para o que é compartilhado | ARCHITECTURE |
| 14/12/2026 | D3 | Número atual da DevSpace, em coexistência (app e API) via parceiro da Meta | INTEGRATIONS |
| 14/12/2026 | D7 | NestJS + Prisma; RLS por extensão do Prisma e políticas em migrations SQL | ARCHITECTURE, DATABASE_SCHEMA |
| 14/12/2026 | D12 | Só o Fábio no MVP; e-mail e senha com 2FA | ARCHITECTURE |
| 14/12/2026 | D10 | Hospedagem adiada para a fase 3; desenvolvimento local com Docker Compose | MVP_ROADMAP |
| 14/12/2026 | D11 | n8n no MVP, acessando apenas a API do backend | ARCHITECTURE, INTEGRATIONS |
| 14/12/2026 | D13 | Anonimização de leads sem negócio após prazo a definir com advogado; exclusão mantém só o telefone em hash na supressão | DATABASE_SCHEMA, BUSINESS_RULES |
| 14/12/2026 | — | Leads gerados pelo Claude só entram com fonte verificável (link público de onde vieram nome e telefone); a importação recusa linhas sem fonte | BUSINESS_RULES |
| 14/12/2026 | — | Aprovadas: processos API e worker, módulo Prospecção, Policy Gate único, FALHA_ENVIO como status de mensagem, nove entidades novas, RLS desde a primeira migration | ARCHITECTURE, DATABASE_SCHEMA |

## 11. Pendências abertas

| Id | Pendência | Bloqueia |
| --- | --- | --- |
| D2 | Critérios de elegibilidade de lead para contato | Fase 2 |
| D5 | Volume esperado de leads e abordagens | Fase 3 |
| D14 | Horários, limites e regras de follow-up | Fase 6 |
| D15 | Identidade visual, tema escuro, uso no celular | Desenho das telas |
| D16 | Modelo da Claude e teto de custo | Fase 5 |
| D17 | Supressão global no SaaS | Evolução SaaS |
| D18 | Google: OAuth ou conta de serviço; importação única ou recorrente | Fase 2 |
| D19 | Fluxo quando o contato prefere ligação | Fase 6 |
| D20 | Parceiro da Meta para a coexistência | Fase 3 |
| — | Lista final de estados e uso da coluna "status" da planilha | BUSINESS_RULES |
| — | Prazo de retenção (com advogado) | Fase 1 |
