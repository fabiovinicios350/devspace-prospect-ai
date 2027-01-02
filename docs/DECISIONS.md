# Registro de decisões

> **Responsável por:** decisões técnicas e de produto tomadas pelo Fábio, vigentes e superadas, e pendências.
> **Regra:** decisão substituída não é apagada; recebe a marca SUPERADA e o motivo. O detalhe de cada decisão vigente vive no documento dono.
>
> Última revisão: 15/12/2026.

## 1. Decisões vigentes

| Data | Id | Decisão | Documento dono |
| --- | --- | --- | --- |
| 14/12/2026 | R0 | Redefinição do produto: painel enxuto sobre a planilha Google Sheets, envio manual por wa.me, sem IA, sem Cloud API, sem banco próprio | PROJECT_OVERVIEW |
| 14/12/2026 | R1 | Cloud Run + login Google aceito só para o e-mail do Fábio + conta de serviço com acesso só à planilha | ARCHITECTURE, INTEGRATIONS |
| 14/12/2026 | R2 | Mensagem 1 só saudação; Mensagem 2 (solicitar responsável) separada | BUSINESS_RULES |
| 14/12/2026 | R3 | Fastify no backend (substitui NestJS + Prisma) | ARCHITECTURE |
| 14/12/2026 | R4 | Link wa.me gerado na hora pelo painel, não armazenado; a planilha guarda só o número | SPREADSHEET_SCHEMA |
| 14/12/2026 | R5 | Exatamente 8 status: Não abordado, Saudação enviada, Aguardando responsável, Em prospecção, Em negociação, Cliente conquistado, Futuro cliente, Não interessado. Ramificações são ações | BUSINESS_RULES |
| 14/12/2026 | R6 | Reaproveitar a aba Base de leads, acrescentando 7 colunas (AM a AS); nova aba Histórico de Prospecção só de inclusão | SPREADSHEET_SCHEMA |
| 14/12/2026 | R7 | Modelos de mensagem em arquivo versionado no repositório | ARCHITECTURE |
| 14/12/2026 | R9 | O clique em "Registrar e abrir WhatsApp" registra a ação antes de abrir o wa.me; Desfazer disponível. Confirmado de novo às 14h03 | BUSINESS_RULES |
| 14/12/2026 | R10 | Envio em lote como fila sequencial, uma aba de WhatsApp reaproveitada | BUSINESS_RULES |
| 14/12/2026 | R11 | Não contatar como coluna própria, fora dos 8 status, bloqueando em qualquer status e pelo número | BUSINESS_RULES |
| 14/12/2026 | R12 | Data de prospecção gravada uma vez, na primeira saudação | BUSINESS_RULES |
| 14/12/2026 | R13 | Transições extras: Futuro cliente → Em prospecção (retomar); Não interessado → status anterior (reabrir com motivo) | BUSINESS_RULES |
| 14/12/2026 | R14 | Mensagem 4 (agradecimento) aprovada | BUSINESS_RULES |
| 14/12/2026 | R15 | Fluxo aprovado prevalece; aba Estratégia comercial só como apoio no detalhe | BUSINESS_RULES |
| 14/12/2026 | R16 | Sem resposta: um único lembrete após 5 a 7 dias | BUSINESS_RULES |
| 14/12/2026 | D1 | Base legal: legítimo interesse documentado, fonte por empresa, saída fácil, validação jurídica antes da primeira abordagem real | BUSINESS_RULES |
| 14/12/2026 | D4 | Primeira mensagem só com saudação (mantida por R2, agora sem template da Meta) | BUSINESS_RULES |
| 14/12/2026 | D13 | Exclusão apaga os dados e mantém só o número com Não contatar (adaptada: sem banco) | BUSINESS_RULES |
| 14/12/2026 | — | Leads gerados pelo Claude só entram com fonte verificável (coluna Fonte das informações) | BUSINESS_RULES |
| 14/12/2026 | R17 | Saudação: Bom dia antes das 12h, Boa tarde das 12h às 17h59, Boa noite a partir das 18h (encerra P1) | BUSINESS_RULES |
| 14/12/2026 | R18 | Estrutura da planilha autorizada e aplicada: colunas AM a AS, 8 status, aba Histórico de Prospecção, fórmulas do Dashboard (encerra P8) | SPREADSHEET_SCHEMA |
| 14/12/2026 | R19 | Limite: até 20 empresas por lote e até 40 Mensagens 1 por dia (encerra P4) | BUSINESS_RULES |
| 14/12/2026 | R20 | Dois textos de lembrete, sem frase de saída (encerra P2; a saída da D1 segue em P3) | BUSINESS_RULES |
| 14/12/2026 | R21 | Identidade visual: conceito A “Grade” (grafite #16181D + tangerina #F26B1D, símbolo “P” de células com a célula ativa, IBM Plex Sans/Mono). Marca própria com assinatura “por DevSpace Web”; “AI” com peso menor na logo, nome mantido. Encerra P5 (D15) | ARCHITECTURE (seção 9) e /identidade-visual/ |
| 15/12/2026 | R22 | Layout do painel aprovado: Proposta E rev. 2. Menu Painel, Em andamento e Empresas; detalhe da empresa em painel lateral; aba Histórico fora do menu (histórico no painel lateral e na aba da planilha). Fonte da interface Plus Jakarta Sans (logo segue IBM Plex, R21). Botão principal laranja #C94F0E com texto branco; status em selo neutro com cor só no ícone; Painel sem comparação com período anterior; gráfico de linha no padrão LineChart do Tremor; conversão = Clientes conquistados ÷ Contatadas. Meta de 10 Saudações por dia (o limite de 40 da R19 continua) | Figma da marca e do painel (https://www.figma.com/design/1qFtgP1lbotnjvByiJNGaE); layout-propostas/proposta-e-revisao-2.html |
| 15/12/2026 | R23 | Prazo de retorno: a coluna AQ "Data do próximo contato" passa a ser o prazo de retorno e é preenchida com +1 dia a cada avanço (Futuro cliente: data obrigatória; Cliente conquistado e Não interessado: vazia). Prazo vencido = atrasada. O lembrete continua só após 5 a 7 dias sem resposta (BUSINESS_RULES §7) | SPREADSHEET_SCHEMA (AQ), BUSINESS_RULES |
| 15/12/2026 | R24 | Região do Cloud Run: southamerica-east1 (São Paulo). Latência medida do computador do Fábio: cerca de 20 ms contra 165 ms ou mais em us-central1. Preço 40% maior (Tier 2), mas o uso previsto fica dentro da camada gratuita nas duas regiões. Meta de custo zero com hospedagem (Fábio, 15/12): no máximo 1 instância, mínimo 0 (escala a zero) e alerta de orçamento de R$ 1 por mês, avisos em 50%, 90% e 100% (o alerta só avisa por e-mail, não bloqueia gastos). Ajustado em 15/12/2026; a proposta inicial era alerta de R$ 20. Sem mapeamento de domínio nativo nessa região; domínio próprio segue opcional. Escolha delegada pelo Fábio. Encerra P7 | INTEGRATIONS (seção 4) |
| 15/12/2026 | R25 | Repositório público no GitHub: fabiovinicios350/devspace-prospect-ai. Por ser público, nunca entram credenciais, chaves, ID ou link da planilha, dados de leads nem e-mails pessoais; esses valores ficam em variáveis de ambiente e no Secret Manager | README do repositório |
| 15/12/2026 | R26 | Estrutura do back-end: npm workspaces (sem pnpm ou turbo), Node 24 LTS, `apps/api` com `buildApp` testável, configuração validada com Zod, erros no formato `{ erro: { codigo, mensagem } }`, logs JSON no formato do Cloud Logging, testes ao lado do código, CI no GitHub Actions só com tipos, testes e build. Bibliotecas: fastify, zod, @fastify/cookie, google-auth-library, @googleapis/sheets. `packages/shared` adiado até o front precisar dos tipos | ARCHITECTURE (seção 7), apps/api/README |
| 15/12/2026 | R27 | Login Google pelo fluxo de redirecionamento no servidor (OpenID Connect, código de autorização com `state`): a futura tela de login só precisa de um botão "Entrar com Google" que leva a `/auth/google`. Login só com conta Google; todas as rotas da API, exceto `/api/health`, exigem sessão | INTEGRATIONS (seção 2) |
| 15/12/2026 | R28 | Credencial local da conta de serviço por personificação (`gcloud auth application-default login --impersonate-service-account`): nenhum arquivo de chave é criado. No Cloud Run, a identidade do serviço | ARCHITECTURE (seção 6), INTEGRATIONS (seção 1) |
| 15/12/2026 | R29 | F1 começa só pelo back-end (esqueleto, login e leitura da planilha). Front-end e deploy no Cloud Run ficam para depois, em data a definir pelo Fábio; o critério da F1 continua o mesmo | MVP_ROADMAP |
| 15/12/2026 | R30 | Planos sem divisão por horas diárias: retirada a premissa de "2 a 3 horas por dia" | MVP_ROADMAP, CLAUDE.md |
| 01/01/2027 | R31 | Sessão sem estado no servidor: cookie `sessao` assinado com HMAC (SESSION_SECRET), com e-mail e validade de 7 dias; resiste à escala a zero sem banco. Trocar o SESSION_SECRET derruba todas as sessões. Rotas `/api` negadas por padrão (lista curta de rotas públicas); POST e demais métodos que alteram dados exigem `Origin` do painel. Login com PKCE e `state` em cookie assinado de 10 minutos. Logs sem query string. Projeto Google Cloud criado sem faturamento (só será preciso no deploy) | INTEGRATIONS (seção 2), apps/api/README |
| 01/01/2027 | R32 | Leitura da planilha: valores como aparecem na planilha (`FORMATTED_VALUE`); antes de mapear, o back-end confere o cabeçalho esperado (Base linha 4, Histórico linha 1) e, se uma coluna mudar de nome ou lugar, para com erro dizendo qual coluna conferir, em vez de ler o campo errado. Colunas Y a AE (critérios das fórmulas) não são lidas. Linhas com conteúdo mas sem ID numérico ficam fora do painel e são informadas pelo número da linha. Cache de 5 s por aba, com leituras simultâneas compartilhando a mesma chamada; falha não fica no cache | SPREADSHEET_SCHEMA, apps/api/README |
| 01/01/2027 | R33 | Estrutura do front (`apps/web`): React + Vite + Tailwind v4 lendo `identidade-visual/tokens/tokens.css` direto (sem cópia), React Router para as rotas das telas (Painel, Em andamento, Empresas), Lucide, fontes servidas pelo próprio painel (@fontsource, sem Google Fonts), testes de componente com Testing Library + jsdom. Sem `packages/shared` por enquanto: o front tem só os tipos das respostas; regras (como a situação do prazo de retorno) são calculadas no back-end. A API serve o build do front com `@fastify/static` (um único serviço). Sem sessão, o painel vai direto para o login Google (a tela de Login ainda não tem layout). Na lista de Empresas, a coluna Oportunidade mostra a "Solução (categoria)" (coluna U), porque a "Oportunidade identificada" (coluna T) é texto longo: confirmar na F2 | apps/web/README, ARCHITECTURE (seção 7) |
| 01/01/2027 | R34 | Sem pull request: projeto de uma pessoa só. Cada card continua numa branch própria, com commits na chave do card; terminado e testado o passo, o Claude faz o merge na `main` com `--no-ff` e envia. O CI roda na `main`. O Fábio entra só nas decisões e na validação | CLAUDE.md (seção 9) |
| 01/01/2027 | R35 | Plano da F2 aprovado em 4 fatias (lista, detalhe só leitura, gravação e edição, Nova empresa). Tela Empresas: abas Todas, Começar por aqui, Não abordadas, Em andamento (Saudação enviada, Aguardando responsável, Em prospecção), Em negociação, Futuros clientes e Encerradas (Cliente conquistado e Não interessado), com a regra de grupo no back-end. "Começar por aqui" = Não abordado, pontuação ≥ 60 (como a aba Prioridade), com Número WhatsApp e sem Não contatar. Duplicidade: mesmo Número WhatsApp (só dígitos) ou nome igual depois de tirar acento, pontuação, maiúsculas e sufixos (Ltda, ME, EPP, Eireli, S/A). Sem paginação enquanto a base tiver poucas centenas de empresas. Coluna e filtro Oportunidade usam a Solução (categoria), coluna U (confirma R33). Edição pelo botão Editar na aba Dados do detalhe, com os tokens do layout aprovado. Layout de Nova empresa proposto no Figma antes de implementar | ARCHITECTURE (seção 5), apps/web/README |
| 02/01/2027 | R36 | Detalhe da empresa (fatia 2 da F2): painel lateral com URL própria (`/empresas/:id`, mantendo os filtros da lista), abas Dados, Análise e Histórico; a aba Próxima ação entra na F3 com o fluxo. A estratégia do segmento vem da aba Estratégia comercial por um arquivo versionado que liga os segmentos da Base às 10 linhas da Estratégia (`apps/api/src/modules/empresas/estrategia-segmentos.ts`, a conferir pelo Fábio); Imobiliária e Segurança eletrônica ficam sem estratégia específica e mostram só os Princípios da abordagem. Telefone mascarado no cabeçalho e completo na aba Dados. Links da planilha só viram link quando são http(s) | apps/api/README, apps/web/README |
| 02/01/2027 | R37 | Edição dos dados (fatia 3 da F2): botão Editar na aba Dados muda só Empresa, Contato atual, Número WhatsApp, Telefone, Segmento, Grupo de segmento, Endereço, Bairro, Cidade, Anotações e Fonte (status, Não contatar e datas do fluxo só pelas ações da F3). A tela manda o "Atualizado em" lido e, por campo, o valor que via e o novo; o back-end relê a linha pelo ID e recusa (409, mostrando a diferença) se o "Atualizado em" ou algum desses valores mudou, o que pega também edições feitas direto na planilha. Grava Base (campos mudados + Atualizado em) e a linha "Dados editados" do Histórico (Observações com "de → para"; Anotações só "alteradas") numa única chamada `spreadsheets.batchUpdate`. Texto é gravado como valor de texto (`stringValue`), que nunca vira fórmula nem número: cumpre a regra do prefixo `'` sem gravar o apóstrofo. Datas vão como número de série no horário de São Paulo, formatadas pela coluna. Número WhatsApp normalizado para 55 + DDD + número; Fonte pode ser corrigida, não apagada. Último contato (D) e Última ação (AP) não mudam numa edição de dados. IDs do Histórico: H-000001 em diante | SPREADSHEET_SCHEMA (seção 4), apps/api/README |
| 02/01/2027 | R38 | Nova empresa (fatia 4 da F2): layout aprovado pelo Fábio em HTML (`layout-propostas/nova-empresa-proposta.html`), porque o Figma atingiu o limite do plano. Painel lateral em `/empresas/nova`, aberto pelo botão Nova empresa da lista. Campos: os do Editar mais Site, Instagram, Google Maps e Lote (passam a ser gravados no cadastro; na edição continuam só leitura). Nome e Fonte obrigatórios. ID = maior ID + 1; linha no fim da Base com formato da linha anterior e fórmulas F e G copiadas dela; status Não abordado; Histórico "Empresa cadastrada"; tudo numa única `batchUpdate`. Aviso de duplicidade (número ou nome) no próprio campo, com link para a empresa existente, sem bloquear. Com os critérios Y a AE vazios, a pontuação sai baixa até a análise ser feita na planilha | ARCHITECTURE (seção 5), SPREADSHEET_SCHEMA (seção 2.1), apps/api/README |

## 2. Decisões superadas

| Data | Id | Decisão original | Motivo |
| --- | --- | --- | --- |
| 14/12/2026 | D3 | Número atual em coexistência via parceiro da Meta | Sem Cloud API (R0) |
| 14/12/2026 | D6 | Engines como módulos em apps/api; packages compartilhados | Engines descartadas; nova estrutura em ARCHITECTURE |
| 14/12/2026 | D7 | NestJS + Prisma, RLS | Sem banco; substituída por R3 |
| 14/12/2026 | D8 | Estado mora no lead; conversas com dados técnicos | Sem conversas no sistema; status é coluna da Base (R5) |
| 14/12/2026 | D9 | IA aplica bloqueios; toda saída aprovada | Sem IA (R0) |
| 14/12/2026 | D10 | Hospedagem adiada para a fase 3 | Decidida em R1 |
| 14/12/2026 | D11 | n8n no MVP | Nada para orquestrar (R0) |
| 14/12/2026 | D12 | E-mail, senha e 2FA | Substituída pelo login Google (R1) |
| 14/12/2026 | — | Processos API e worker, Policy Gate, nove entidades novas, RLS, 12 estados | Arquitetura descartada (R0) |
| 14/12/2026 | — | Importação do Sheets para PostgreSQL | Planilha é a fonte oficial (R0) |
| 14/12/2026 | R8 | Telas: Dashboard, Prospecções, Acompanhamento, Detalhe lateral | Substituída pela R22 em 15/12/2026: Painel, Em andamento e Empresas, com detalhe em painel lateral |

## 3. Pendências antigas encerradas

| Id | Pendência | Destino |
| --- | --- | --- |
| D2 | Critérios de elegibilidade | Encerrada: viram filtros e a visualização "Começar por aqui" |
| D5 | Volume esperado | Encerrada: virou o limite por lote e por dia (R19) |
| D14 | Horários, limites e follow-ups | Encerrada: saudação por horário (R17), lembrete único (R16 e R20), limite (R19) |
| D16 | Modelo da Claude e custo | Encerrada: sem IA no MVP |
| D17 | Supressão global no SaaS | Encerrada: SaaS fora do MVP |
| D18 | OAuth ou conta de serviço; importação | Encerrada por R1; não há importação |
| D19 | Fluxo de ligação | Encerrada: "Registrar interação" cobre; ligação é conduzida pelo Fábio |
| D20 | Parceiro da Meta | Encerrada: sem Cloud API |
| P5 | Identidade visual e tema (D15) | Encerrada por R21 |
| P7 | Região do Cloud Run e alerta de orçamento | Encerrada por R24 |

## 4. Pendências abertas

| Id | Pendência | Bloqueia |
| --- | --- | --- |
| P3 | Em qual mensagem entra a opção de saída (D1) | Primeira abordagem real |
| P6 | Prazo de retenção e validação jurídica (D1, D13) | Primeira abordagem real |
