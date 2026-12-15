# Roadmap do MVP

> **Responsável por:** escopo do MVP, ordem das fases, critérios de aceite, portais entre fases e status.
> **Não cobre:** especificações (cada fase aponta para o documento dono).
>
> Última revisão: 14/12/2026.

## 1. Premissas

- Dedicação de 2 a 3 horas por dia. Em dezembro de 2026 (férias), todos os dias, cerca de 17 h por semana; depois, incerta.
- Estimativa total: **12 a 18 semanas** no ritmo de férias; **17 a 25 semanas** em cerca de 12 h por semana. Estimativa sem histórico de velocidade: recalibrar ao fim da F1.
- Ordem pensada para ter uso real cedo: ao fim da F3 já é possível prospectar de verdade, ainda sem IA.
- Em paralelo desde a F0, fora do código: verificação da empresa no Meta Business Manager, escolha do parceiro (D20), submissão do template de abordagem e consulta jurídica (D1, D13).

## 2. Escopo

| Funcionalidade | Classificação |
| --- | --- |
| Login com 2FA, organização única, estrutura multi-tenant e RLS | MVP |
| Leads: cadastro, edição, busca, filtros, histórico | MVP |
| Importação do Sheets com mapeamento, prévia, duplicidades e fonte obrigatória para remessas do Claude | MVP |
| Supressão e Policy Gate | MVP |
| WhatsApp em coexistência: webhook, templates, janela de 24 h, status, histórico | MVP |
| Caixa de entrada com intervenção humana | MVP |
| Aprovações com versões e editor | MVP |
| IA: classificação, transição sugerida, rascunhos | MVP |
| Campanhas: critérios, horário, limite, pausa, cancelamento | MVP |
| Follow-ups e agenda | MVP |
| Painel com indicadores e alertas de falha | MVP |
| n8n no Docker Compose | MVP (D11) |
| Ajuste de texto pela IA dentro do editor | Próxima etapa |
| Ações automáticas de envio sem aprovação | Liberadas uma a uma após medição (D9) |
| Vários usuários e gestão de papéis | Próxima etapa (D12) |
| Relatórios por período e exportação | Próxima etapa |
| Cadastro de novas organizações, cobrança, planos, onboarding de WhatsApp de clientes | Evolução SaaS |
| App mobile, vários provedores de IA, vários agentes, outros CRMs, voz, white-label, marketplace | Fora do MVP |

## 3. Fases

| Fase | Entrega | Estimativa (férias / 12 h por semana) | Critério para avançar | Status |
| --- | --- | --- | --- | --- |
| F0 · Decisões e documentação | Decisões P1 e P2; documentos oficiais em docs/ | 1 / 1 a 2 semanas | Documentos aprovados pelo Fábio | Em andamento |
| F1 · Fundação | Repositório, Docker Compose (Postgres, Redis, n8n), NestJS com processos API e worker, Prisma, RLS, login com 2FA, auditoria base, CI básico | 1,5 a 2 / 2 a 3 semanas | Login funcionando; teste prova que um tenant não lê dados de outro | — |
| F2 · Leads e importação | Leads e contatos, importação do Sheets, duplicidades, fonte obrigatória, supressão, Policy Gate | 1,5 a 2 / 2 a 3 semanas | Importação da planilha real conferida | — |
| F3 · WhatsApp e caixa de entrada | Hospedagem (D10), conexão via parceiro, webhook, templates, janela de 24 h, status, ecos do app, resposta manual | 2 a 3 / 3 a 4 semanas | Primeira abordagem real enviada e respondida pela plataforma, após validação jurídica | — |
| F4 · Aprovações e versões | Fila de aprovação, editor, versões com hash, rejeição com motivo | 1,5 a 2 / 2 a 3 semanas | Teste prova que nada sai sem versão aprovada | — |
| F5 · IA de interpretação | Agente, schemas, state machine aplicada, conjunto de testes | 2 a 3 / 3 a 4 semanas | Acertos medidos no conjunto de testes | — |
| F6 · Campanhas e follow-ups | Critérios, horários, limites, pausa, agenda de retornos | 1,5 a 2 / 2 a 3 semanas | Campanha piloto pequena concluída | — |
| F7 · Painel e estabilização | Indicadores, alertas, ajustes do piloto | 1,5 a 2 / 2 a 3 semanas | MVP concluído | — |

## 4. Decisões que cada fase precisa

| Fase | Decisões necessárias antes de começar |
| --- | --- |
| F1 | Aprovação dos documentos; prazo de retenção pode vir depois, mas antes do job de anonimização |
| F2 | D2 (elegibilidade), D18 (Google), lista final de estados |
| F3 | D10 (hospedagem), D20 (parceiro), D5 (volume), verificação Meta concluída, template aprovado, validação jurídica antes do primeiro envio real |
| F5 | D16 (modelo e custo), origem das conversas de teste |
| F6 | D14 (horários, limites, follow-ups), D19 (ligação) |
| Telas | D15 (identidade visual), antes do desenho das telas na F1 |
