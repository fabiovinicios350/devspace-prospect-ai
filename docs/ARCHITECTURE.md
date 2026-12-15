# Arquitetura

> **Responsável por:** stack, componentes, fluxos técnicos, segurança, telas e estrutura do repositório.
> **Não cobre:** regras de negócio (BUSINESS_RULES.md), colunas (SPREADSHEET_SCHEMA.md), detalhes de API externa (INTEGRATIONS.md).
>
> Última revisão: 14/12/2026. A arquitetura anterior (NestJS, PostgreSQL, Redis, BullMQ, quatro engines, n8n) foi superada e está em `archive/2026-12-14-plano-cloud-api/`.

## 1. Visão geral [APROVADO]

Um único serviço web. O navegador fala só com o backend; só o backend fala com a Google Sheets API. Nenhuma credencial chega ao frontend. O WhatsApp é aberto pelo navegador via `wa.me`, sem passar pelo backend.

```
Navegador (React)  →  Backend Node/TS (mesmo serviço, Cloud Run)  →  Google Sheets API  →  Planilha
        └── "Registrar e abrir WhatsApp": backend grava; depois o navegador abre https://wa.me/...
```

## 2. Stack

| Peça | Escolha | Marca |
| --- | --- | --- |
| Frontend | React + TypeScript + Tailwind CSS (Vite), servido pelo próprio backend | APROVADO |
| Backend | Node.js + TypeScript com Fastify, API REST, validação com Zod | APROVADO (R3; substitui NestJS + Prisma) |
| Dados | Google Sheets (SPREADSHEET_SCHEMA.md) | APROVADO |
| Acesso à planilha | Conta de serviço com permissão de editor só nesta planilha | APROVADO (R1) |
| Login | Google Sign-In; só o e-mail do Fábio é aceito; sessão em cookie httpOnly, secure, SameSite=Lax | APROVADO (R1) |
| Hospedagem | Google Cloud Run, escala a zero, um Dockerfile | APROVADO (R1) |
| Modelos de mensagem | Arquivo de configuração versionado no repositório | APROVADO (R7) |
| Testes | Vitest para regras; testes de componentes nas telas principais | APROVADO |

Não usados no MVP: PostgreSQL, Redis, BullMQ, filas, workers, n8n, Claude API, WhatsApp Cloud API, microsserviços.

## 3. Módulos do backend

Módulos lógicos dentro do mesmo serviço, sem serviços separados.

| Módulo | Responsabilidade |
| --- | --- |
| auth | Login Google, verificação do e-mail permitido, sessão |
| sheets | Única camada que fala com a Sheets API: leitura, `batchUpdate`, cache curto, nova tentativa |
| empresas | Lista, filtros, cadastro, edição, duplicados |
| fluxo | Status, transições permitidas, ações por status, próximo passo, Desfazer, Não contatar |
| mensagens | Modelos, variáveis, saudação por horário, normalização do número, link `wa.me` |
| indicadores | Cálculos do dashboard a partir da Base e do Histórico |

As regras do fluxo ficam no backend, puras e testáveis sem a planilha. O frontend só exibe as ações que o backend informa como permitidas.

## 4. Fluxo técnico de uma ação com mensagem

1. O frontend envia `POST /empresas/{id}/acoes` com o tipo de ação e o "Atualizado em" lido.
2. O backend valida sessão, transição, Não contatar e número; relê a linha pelo ID e compara "Atualizado em".
3. Monta a mensagem e o link; grava Histórico + Base num único `batchUpdate`.
4. Responde com o link e o ID do registro. Só então o frontend abre o `wa.me` (aba nomeada, reaproveitada).
5. Desfazer: `POST /historico/{idRegistro}/desfazer` grava "Ação desfeita" e restaura os campos anteriores.

Na fila em lote, cada "Próxima" repete os passos 1 a 4 para a empresa seguinte.

## 5. Telas [APROVADO como estrutura; visual a validar antes de implementar]

| Tela | Conteúdo |
| --- | --- |
| Dashboard | Lista "Hoje" no topo; cartões de andamento; funil entre etapas com perdas; taxas de conversão com o número de base; ritmo de abordagens por semana; conversão e quantidade por grupo de segmento, cidade e solução recomendada; faixa "Base" (empresas, sem site, site com problemas, pontuação ≥ 60, pontuação média). Filtros de período e lote |
| Prospecções | Lista com busca e filtros (status, cidade, bairro, grupo e segmento, pontuação, solução, presença digital, lote, tem número de WhatsApp, não contatar, data do próximo contato); visualizações prontas: Começar por aqui (não abordadas com pontuação ≥ 60), Precisam de novo contato, Sem resposta após lembrete, Em negociação, Futuros clientes, Sem número de WhatsApp; seleção múltipla para a fila em lote |
| Acompanhamento | Agenda por data do próximo contato: atrasados, hoje, próximos 7 dias, depois |
| Detalhe (painel lateral) | Cabeçalho (status, dias no processo, pontuação, botão principal); contato atual e anteriores; análise da empresa (colunas S a AH); estratégia do segmento; linha do tempo do Histórico com Desfazer |

Requisitos de interface: responsivo (uso no celular), estados de carregamento, sucesso, erro e vazio, poucos cliques, acessibilidade, componentes reutilizáveis. Indicadores só com dados reais. Identidade visual e tema: **[APROVADO, R21]** ver seção 9.

## 6. Segurança

- Credencial da conta de serviço: no Cloud Run, a identidade do serviço dispensa arquivo de chave. Em desenvolvimento local, chave fora do repositório, em variável de ambiente.
- Login: verificação do token Google no backend e comparação com o e-mail permitido (variável de ambiente). Qualquer outro e-mail recebe 403.
- Todas as rotas da API exigem sessão; proteção CSRF por SameSite e verificação de origem.
- Logs estruturados sem nome, telefone ou mensagem de terceiros; registram ID da empresa e tipo de ação.
- Entradas validadas com Zod; textos gravados na planilha escapados para não virarem fórmula (prefixo `'` quando começam com `=`, `+`, `-`, `@`).
- Planilha compartilhada só com o Fábio e com a conta de serviço.

## 7. Estrutura do repositório [APROVADO apps/web e apps/api em 15/12/2026; packages/shared ainda PROPOSTA]

```
apps/web        React + Vite
apps/api        Fastify (módulos da seção 3)
packages/shared tipos, schemas Zod, status, transições, modelos de mensagem
docs/           documentação oficial (fonte da verdade)
Dockerfile
```

Repositório criado em 15/12/2026 (R25). As pastas `apps/web` (front-end) e `apps/api` (back-end) já existem, vazias; `packages/shared` e o `Dockerfile` entram na F1, quando houver código.

## 8. Padrões

TypeScript estrito, sem `any` sem justificativa; erros padronizados; testes para regras de fluxo, número, link, datas e Desfazer; nada é declarado testado sem execução.

## 9. Identidade visual [APROVADO, R21]

- Conceito “Grade”: símbolo “P” formado por cinco células; a célula ativa, em tangerina, é a próxima ação. Wordmark “Prospect” em IBM Plex Sans SemiBold e “AI” em IBM Plex Mono dentro de uma célula, com peso menor.
- Marca própria com assinatura “por DevSpace Web” no login, rodapé e materiais.
- Cores: grafite #16181D (primária), aço #3D4452 (secundária), tangerina #F26B1D (destaque, nunca texto sobre branco), tangerina texto #B9440B, areia #F0EFEC. Temas claro e escuro.
- Tipografia: IBM Plex Sans (interface e marca) e IBM Plex Mono (IDs, datas e números).
- Ícones só da Lucide; Tremor só no dashboard. Status com ícone + nome + cor; “Não contatar” com forma própria.
- Arquivos finais, tokens Tailwind e guia: pasta `identidade-visual/` do projeto (vai para o repositório quando ele existir).
