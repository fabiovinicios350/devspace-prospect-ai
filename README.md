# DevSpace Prospect AI

Painel web da DevSpace Web para organizar, preparar e acompanhar a prospecção comercial. A planilha Google Sheets é a fonte oficial dos dados; o painel prepara a mensagem e abre o WhatsApp (`wa.me`) com o texto pronto. Nada é enviado automaticamente: o usuário revisa e envia.

> A ferramenta organiza, prepara e acompanha. O usuário decide, envia as mensagens e conduz as negociações.

## Estado atual

Fase de planejamento concluída; a implementação (F1 · Fundação) ainda não começou. Veja [docs/MVP_ROADMAP.md](docs/MVP_ROADMAP.md).

## Stack aprovada

- Frontend: React + TypeScript + Tailwind CSS (Vite)
- Backend: Node.js + TypeScript com Fastify, validação com Zod, testes com Vitest
- Dados: Google Sheets API, via conta de serviço com acesso só à planilha
- Hospedagem: Google Cloud Run, região `southamerica-east1` (R24)
- Login Google restrito a um único e-mail autorizado

## Estrutura

| Pasta | Conteúdo |
| --- | --- |
| [apps/web/](apps/web/) | Front-end (React + Vite), ainda vazio |
| [apps/api/](apps/api/) | Back-end (Fastify), ainda vazio |
| [docs/](docs/) | Fonte oficial da verdade: visão, arquitetura, regras de negócio, planilha, integrações, roadmap e decisões ([DECISIONS.md](docs/DECISIONS.md)) |
| [docs/archive/](docs/archive/) | Plano anterior (WhatsApp Cloud API + IA), superado em 14/12/2026 e mantido como histórico |
| [identidade-visual/](identidade-visual/) | Marca aprovada (R21): logos SVG, favicons, tokens CSS e os conceitos avaliados |
| [layout-propostas/](layout-propostas/) | Layout aprovado do painel (Proposta E, revisão 2, R22/R23). Os dados das telas são fictícios |
| [planejamento/jira/](planejamento/jira/) | Padrão de organização do backlog no Jira |

## Segurança (repositório público)

Nunca versionar: credenciais, chaves da conta de serviço, ID ou link da planilha, dados de leads ou contatos, e-mails pessoais. Esses valores entram por variáveis de ambiente (`.env` local, fora do Git) e, no Cloud Run, pelo Secret Manager e pela identidade do serviço.
