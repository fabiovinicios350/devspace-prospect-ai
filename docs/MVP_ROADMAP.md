# Roadmap do MVP

> **Responsável por:** escopo do MVP, fases, estimativas, critérios para avançar e status.
> **Não cobre:** especificações (cada fase aponta para o documento dono).
>
> Última revisão: 15/12/2026 (nomes das telas conforme R22; redefinição em 14/12/2026). O roadmap anterior (F0 a F7, cerca de 451 h) está em `archive/2026-12-14-plano-cloud-api/`.

## 1. Premissas

- Disponibilidade do Fábio: 2 a 3 horas por dia.
- Estimativa total: 62 a 82 horas, ou seja, 21 a 41 dias de trabalho. Sem histórico de velocidade: recalibrar ao fim da F1.
- Primeiro uso real ao fim da F3: abordar, registrar e acompanhar já funcionam.
- Validação jurídica (D1) antes da primeira abordagem real, em paralelo às fases.

## 2. Escopo

| Funcionalidade | Classificação |
| --- | --- |
| Login Google restrito ao e-mail do Fábio | MVP |
| Leitura e edição da Base de leads, cadastro com ID, duplicados | MVP |
| Tela Empresas com filtros e visualizações prontas | MVP |
| Ações por status, 8 status, transições, Desfazer | MVP |
| Mensagens 1 a 4 por link wa.me, registro no clique | MVP |
| Fila em lote para Mensagens 1 e 2 | MVP |
| Não interessado com modal e agradecimento; Não contatar | MVP |
| Histórico de Prospecção e linha do tempo no detalhe | MVP |
| Tela Em andamento por prazo de retorno, lembrete único após 5 a 7 dias | MVP |
| Tela Painel com indicadores reais e gráficos | MVP |
| Layout responsivo para uso no celular | MVP |
| Sugestão de texto por IA, só se justificar o custo | Próxima etapa, a avaliar |
| Exportação de relatórios | Próxima etapa |
| Envio automático, Cloud API, leitura de respostas, banco próprio, vários usuários, CRM, propostas, SaaS | Fora do MVP |

## 3. Fases

| Fase | Entrega | Estimativa | Critério para avançar | Status |
| --- | --- | --- | --- | --- |
| F0 · Replanejamento | Decisões, docs, instruções do Project, Jira, ajuste da planilha (colunas AM a AS, aba Histórico, status, fórmulas do Dashboard), preenchimento e conferência do Número WhatsApp | 4 a 6 h | Instruções, docs, Jira e planilha consistentes; Fábio aprova | Em andamento |
| F1 · Fundação | Repositório, Fastify + React, login Google restrito, conta de serviço, camada sheets com nova tentativa, publicação no Cloud Run, testes base | 10 a 14 h | Painel publicado lê a planilha só após login com o e-mail permitido | — |
| F2 · Empresas | Lista, busca, filtros, visualizações prontas, detalhe lateral com análise e estratégia, edição, cadastro, duplicados, controle de edição simultânea | 16 a 20 h | Edições feitas no painel aparecem corretas na planilha | — |
| F3 · Fluxo e WhatsApp | Ações por status, transições, mensagens 1 a 4, registro no clique, Desfazer, fila em lote, Não interessado, Não contatar, Histórico | 18 a 24 h | Primeiras abordagens reais registradas, após validação jurídica | — |
| F4 · Em andamento e Painel | Em andamento por prazo, lembrete, indicadores, funil e gráficos | 14 a 18 h | Uma semana de rotina usando só o painel | — |
| F5 · Ajustes | Correções do uso real | 4 a 6 h | MVP concluído | — |

## 4. Decisões que cada fase precisa

| Fase | Antes de começar |
| --- | --- |
| F0 | Autorização para alterar a estrutura da planilha |
| F1 | Região do Cloud Run: decidida em 15/12/2026 (R24, southamerica-east1); conta de faturamento criada pelo Fábio, com alerta de R$ 1 e no máximo 1 instância |
| F2 | D15 identidade visual: decidida em 14/12/2026 (R21) |
| F3 | Opção de saída (D1); validação jurídica antes do primeiro envio real |
