# Arquitetura

> **Responsável por:** stack, componentes, fluxos técnicos, segurança, telas e estrutura do repositório.
> **Não cobre:** regras de negócio (BUSINESS_RULES.md), colunas (SPREADSHEET_SCHEMA.md), detalhes de API externa (INTEGRATIONS.md).
>
> Última revisão: 15/12/2026 (telas e interface alinhadas à R22). A arquitetura anterior (NestJS, PostgreSQL, Redis, BullMQ, quatro engines, n8n) foi superada e está em `archive/2026-12-14-plano-cloud-api/`.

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

## 5. Telas [APROVADO, R22: Proposta E rev. 2]

Menu com três telas: **Painel**, **Em andamento** e **Empresas**. O detalhe da empresa abre em painel lateral, por cima da tela atual. Não há tela de Histórico: o histórico de cada empresa aparece no painel lateral e tudo continua registrado na aba Histórico de Prospecção. Referência visual: Figma do projeto (páginas "Design System" e "Telas desktop") e `layout-propostas/proposta-e-revisao-2.html`.

| Tela | Papel | Conteúdo |
| --- | --- | --- |
| Painel | Resultado | Filtros de período, cidade e segmento; cartões com o número e a parte da base (sem comparação com período anterior); gráfico de atividade no padrão LineChart do Tremor; funil da prospecção com a passagem entre etapas; taxa de conversão (Clientes conquistados ÷ Contatadas, sempre com a fração); oportunidades identificadas; empresas por cidade (mapa e tabela; clicar abre Empresas filtrada) |
| Em andamento | O que fazer | Prospecções ativas (Saudação enviada, Aguardando responsável, Em prospecção, Em negociação e Futuros clientes com data nos próximos 7 dias), ordenadas pelo prazo de retorno (atrasadas, vencem hoje, próximas). Cartões que filtram: Em andamento, Atrasadas, Vencem hoje, Aguardando resposta. Filtros: busca, etapa, prazo, cidade, segmento. "Saudações sugeridas" com a meta de 10 por dia. Ações na linha: botão da etapa, "Respondeu", reagendar, registrar interação, Não interessado |
| Empresas | Base completa | Lista com busca e filtros (status, cidade, bairro, grupo e segmento, pontuação, solução, presença digital, lote, tem número de WhatsApp, não contatar, prazo de retorno) com contagens nos próprios filtros; visualizações prontas; seleção múltipla para a fila em lote; nova empresa |
| Detalhe (painel lateral) | Uma empresa | Cabeçalho (status, dias no processo, pontuação, prazo de retorno); próxima ação com o botão da etapa e a mensagem preparada; contato atual e anteriores; análise da empresa (colunas S a AH); estratégia do segmento; linha do tempo do Histórico com Desfazer |

Nova empresa: painel lateral de cadastro (R38, `layout-propostas/nova-empresa-proposta.html`).

Ainda sem layout aprovado: Login, Fila de lote, modal Não interessado, Configurações e Ajuda, telas mobile e tema escuro (página "Pendente de aprovação" do Figma).

Requisitos de interface: responsivo (uso no celular), estados de carregamento, sucesso, erro e vazio, poucos cliques, acessibilidade, componentes reutilizáveis. Indicadores só com dados reais.

## 6. Segurança

- Credencial da conta de serviço: no Cloud Run, a identidade do serviço dispensa arquivo de chave. Em desenvolvimento local, personificação da conta de serviço pelo gcloud, sem arquivo de chave (R28).
- Login: verificação do token Google no backend e comparação com o e-mail permitido (variável de ambiente). Qualquer outro e-mail recebe 403.
- Todas as rotas da API exigem sessão; proteção CSRF por SameSite e verificação de origem.
- Logs estruturados sem nome, telefone ou mensagem de terceiros; registram ID da empresa e tipo de ação.
- Entradas validadas com Zod; textos gravados na planilha como valor de texto, que nunca vira fórmula (R37; substitui o prefixo `'`).
- Planilha compartilhada só com o Fábio e com a conta de serviço.

## 7. Estrutura do repositório [APROVADO apps/web e apps/api em 15/12/2026; packages/shared ainda PROPOSTA]

```
apps/web        React + Vite
apps/api        Fastify (módulos da seção 3)
packages/shared tipos, schemas Zod, status, transições, modelos de mensagem
docs/           documentação oficial (fonte da verdade)
Dockerfile
```

Repositório criado em 15/12/2026 (R25). Raiz com npm workspaces e Node 24 (R26). `apps/api` tem o esqueleto do back-end; a estrutura interna está em `apps/api/README.md`. `apps/web` tem a estrutura aprovada em R33 (detalhe em `apps/web/README.md`); a API serve o build do front no mesmo serviço. `packages/shared` continua adiado: o front tem só os tipos das respostas (R33); o `Dockerfile` entra com o deploy (R29).

## 8. Padrões

TypeScript estrito, sem `any` sem justificativa; erros padronizados; testes para regras de fluxo, número, link, datas e Desfazer; nada é declarado testado sem execução.

## 9. Identidade visual e interface [APROVADO, R21 e R22]

- Marca (R21): conceito “Grade”, símbolo “P” formado por cinco células com a célula ativa em tangerina. Wordmark “Prospect” em IBM Plex Sans SemiBold e “AI” em IBM Plex Mono. Assinatura “por DevSpace Web” no login, rodapé e materiais. Cores de marca: grafite #16181D, aço #3D4452, tangerina #F26B1D, areia #F0EFEC.
- Interface (R22): fonte Plus Jakarta Sans; IBM Plex Mono para IDs, datas e números tabulares; IBM Plex só na logo. Escala de laranja de seis tons com função fixa (50, 100, 300, 500, 600, 700); botão principal laranja 600 (#C94F0E) com texto branco; o resto é neutro.
- Status: selo neutro com a cor só no ícone; em listas densas, só ícone e nome. Cor forte só para Não contatar (vermelho sólido) e prazo atrasado (texto vermelho).
- Ícones só da Lucide. Gráficos no padrão Tremor, com componentes copiados (o pacote `@tremor/react` não suporta Tailwind v4).
- Tema claro aprovado; tema escuro e telas mobile estão no Figma aguardando aprovação.
- Fonte dos valores: página "Design System" do Figma. No código: `identidade-visual/tokens/tokens.css`. Marca: `identidade-visual/marca/` e `identidade-visual/favicon/`.
