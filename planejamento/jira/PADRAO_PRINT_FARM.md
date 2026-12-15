# Backlog do Prospect AI no padrão do Print Farm

Análise de 14/12/2026 do épico DSW-18 (🖨️ Print Farm — Automação de Produção 3D) e das suas 41 tarefas, com a proposta de reorganizar o épico DSW-425 no mesmo padrão.

## 1. Padrões encontrados no Print Farm

**Épico**
- Título: emoji + nome + " — " + subtítulo. Categoria "Projeto". Responsável Fábio, Team "Dev Lider", data de início e data limite preenchidas.
- Descrição curta em três blocos: "# Descrição", "## Objetivo", "## Análise de sucesso" (fluxo em uma linha + lista de indicadores).
- O detalhamento (visão, regras de negócio, status, stack, arquitetura) fica em **comentários do épico**, um tema por comentário, com títulos numerados e emoji.

**Tarefas (filhas do épico)**
- Uma tarefa por **tela** no Front-end: "Desenvolvimento Pagina Login", "Desenvolvimento Aba Dashboard de produção", "Desenvolvimento Aba Configuração".
- Uma tarefa por **domínio** no Back-end: "Desenvolvimento relacionado a Autenticação e usuários", "Desenvolvimento relacionado a Pedidos".
- Front-end e Back-end da mesma funcionalidade ficam em tarefas separadas.
- Tarefas de apoio: "Refinamento de Escopo" e "Melhorias Print Farm 2.0" (Planejamento), "Criação do diagrama de ER" e "Criação do banco de dados" (Banco-de-Dados), "Deploy do projeto" e configurações (Infra), "Desenvolvimento Layout Figma" (Front-end).
- **Uma única categoria**, a área: Planejamento, Front-end, Back-end, Banco-de-Dados ou Infra. Sem fase.
- Sem emoji no título da tarefa. Prioridade Medium. Sem responsável enquanto está no Backlog. Sem estimativa.
- Descrição de uma frase: "Separamos esse card para ...".
- Links "Blocks" só onde a dependência é real (ex.: layout aprovado bloqueia a página).

**Subtarefas**
- Título curto e no infinitivo: "Desenvolver ...", "Definição de ...", "Criação do ...".
- Sem categoria; descrição vazia ou de uma frase ("Separamos esse card para ...").
- Telas sempre começam por: "Desenvolver o layout da tela conforme o Figma", "Desenvolver o layout responsivo conforme o Figma", "Refinamento e aprovação layout".
- **Toda tarefa termina com a subtarefa "Validação"** (ou "Teste e validação do card").

## 2. Diferenças no backlog atual (DSW-425)

| Ponto | Print Farm | DSW-425 hoje |
| --- | --- | --- |
| Corte das tarefas | Por tela (Front) e por domínio (Back) | Por módulo, misturando Front e Back |
| Título da tarefa | "Desenvolvimento ..." sem emoji | Com emoji ("📱 WhatsApp por link...") |
| Categorias | Só a área | Área + Fase-N + Externo |
| Descrição | Uma frase | Objetivo, requisitos, critérios, dependências, estimativa, referências em toda subtarefa |
| Estimativa | Não usa | Em toda subtarefa |
| Fechamento | Subtarefa "Validação" em cada tarefa | Tarefa separada de testes (DSW-442) |
| Layout | Tarefa "Desenvolvimento Layout Figma" + aprovação por tela | Não existe |
| Detalhes do épico | Comentários temáticos | Só em docs/ |

## 3. Proposta de nova estrutura (16 tarefas)

| # | Tarefa | Categoria | Reaproveita | Subtarefas |
| --- | --- | --- | --- | --- |
| 1 | Refinamento de Escopo | Planejamento | DSW-426 | Definição das regras de negócio e documentação v2 (547); Validação jurídica antes do primeiro envio real (583); Teste e validação do card |
| 2 | Estruturação da planilha | Banco-de-Dados | nova | Ajustar a Base de leads (548 ✓); Criar a aba Histórico (549 ✓); Ajustar o Dashboard comercial (550 ✓); Número WhatsApp (551 ✓) |
| 3 | Desenvolvimento Layout Figma | Front-end | nova | Definição da identidade visual (P5); layout de cada tela; Refinamento e aprovação layout |
| 4 | Desenvolvimento Pagina Login | Front-end | DSW-428 | Layout conforme Figma; responsivo; aprovação; botão "Entrar com Google" e sessão; tela de acesso negado; Validação |
| 5 | Desenvolvimento Aba Prospecções | Front-end | DSW-430 | Layout; responsivo; aprovação; lista com busca, ordenação e paginação; filtros e visualizações prontas; estados de carregamento, erro e vazio; Validação |
| 6 | Desenvolvimento Detalhe da Empresa | Front-end | nova | Layout; responsivo; aprovação; dados, análise, estratégia e histórico; edição e cadastro; botões por status e "Registrar e abrir WhatsApp"; aviso com Desfazer; modal Não interessado; Validação |
| 7 | Desenvolvimento Fila de Envio em Lote | Front-end | DSW-546 | Layout; aprovação; seleção e "Iniciar lote"; Próxima, pausar e encerrar; aviso de limite; Validação |
| 8 | Desenvolvimento Aba Acompanhamento | Front-end | DSW-440 | Layout; responsivo; aprovação; agenda por data; lembrete; reagendar e retomar; Validação |
| 9 | Desenvolvimento Aba Dashboard | Front-end | DSW-441 | Layout; responsivo; aprovação; cartões e lista Hoje; funil e taxas; segmento, cidade e período; Validação |
| 10 | Desenvolvimento relacionado a Autenticação e usuários | Back-end | nova | API de login Google; restrição ao e-mail permitido; middleware de sessão; Validação |
| 11 | Desenvolvimento relacionado ao Google Sheets | Back-end | DSW-431 | Leitura das abas; gravação em lote com controle por ID e "Atualizado em"; nova tentativa e mensagens de falha; Validação |
| 12 | Desenvolvimento relacionado a Prospecção | Back-end | DSW-545 | Regras de status e transições; API de ações (Histórico + Base); Desfazer; Não interessado e Reabrir; Não contatar; duplicidade; Validação |
| 13 | Desenvolvimento relacionado a Mensagens | Back-end | nova | Modelos 1 a 4 e saudação por horário; normalização do número e link wa.me; limite por lote e por dia; regra do lembrete; Validação |
| 14 | Desenvolvimento relacionado ao Dashboard | Back-end | nova | Cálculo dos indicadores a partir da Base e do Histórico; Validação |
| 15 | Deploy do projeto | Infra | DSW-427 | Definição de estrutura do GitHub; CI; projeto Google Cloud e conta de serviço; publicação no Cloud Run; alerta de orçamento (P7); Validar processo |
| 16 | Melhorias Prospect AI 2.0 | Planejamento | DSW-442 | Ajustes após uma semana de uso real (584) |

Épico DSW-425: descrição nos três blocos do Print Farm; visão, status, regras de mensagens e stack viram comentários do épico.

## 4. Ponto de conflito

As instruções do Project pedem, em cada card, objetivo, requisitos, critérios de aceite, dependências e referência à documentação. O Print Farm usa cards enxutos. Proposta: esses blocos ficam **só na descrição da Tarefa**, depois da frase "Separamos esse card para ..."; as subtarefas ficam com uma frase, como no Print Farm.

## 5. Como aplicar

- Renomear e reaproveitar as tarefas e subtarefas existentes (mudando o pai quando preciso) e criar as que faltam.
- O conector não exclui cards. Os que sobrarem vão numa lista para o Fábio excluir pela interface.
- As subtarefas 548 a 551 continuam em Done.

---

## Aplicado em 14/12/2026 (estrutura final)

Épico DSW-425: 16 tarefas, 83 subtarefas (99 itens), todas Medium, 1 label de área por tarefa, subtarefas sem label.

| Tarefa | Área | Subtarefas |
| --- | --- | --- |
| DSW-426 Refinamento de Escopo | Planejamento | 547, 583, 626 |
| DSW-585 Estruturação da planilha | Banco-de-Dados | 548, 549, 550, 551 (Done) |
| DSW-586 Desenvolvimento Layout Figma | Front-end | 618-625 |
| DSW-427 Deploy do projeto | Infra | 552-555, 627 |
| DSW-588 Desenvolvimento relacionado a Autenticação e usuários | Back-end | 556, 628, 629 |
| DSW-428 Desenvolvimento Pagina Login | Front-end | 557, 591-595 |
| DSW-431 Desenvolvimento relacionado ao Google Sheets | Back-end | 558, 559, 560, 630 |
| DSW-430 Desenvolvimento Aba Empresas | Front-end | 561, 562, 566, 596-599 |
| DSW-587 Desenvolvimento Detalhe da Empresa | Front-end | 563, 564, 573, 600-605 |
| DSW-545 Desenvolvimento relacionado a Prospecção | Back-end | 565, 567-571, 582, 631 |
| DSW-589 Desenvolvimento relacionado a Mensagens | Back-end | 572, 575, 633, 634, 635 |
| DSW-546 Desenvolvimento Fila de Envio em Lote | Front-end | 574, 606-609 |
| DSW-440 Desenvolvimento Aba Em andamento | Front-end | 576, 577, 610-613 |
| DSW-590 Desenvolvimento relacionado ao Dashboard | Back-end | 578, 632 |
| DSW-441 Desenvolvimento Aba Painel | Front-end | 579, 580, 581, 614-617 |
| DSW-442 Melhorias Prospect AI 2.0 | Planejamento | 584 |

Observação: DSW-558 aparece como Done sem código existente (não foi alterado).

Atualização de 15/12/2026: as tarefas DSW-430, DSW-440 e DSW-441 foram renomeadas para Empresas, Em andamento e Painel, conforme a R22.
