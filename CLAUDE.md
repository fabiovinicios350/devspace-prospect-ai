# CLAUDE.md: DevSpace Prospect AI

Este arquivo é o ponto de partida do Claude Code neste repositório. Ele resume o projeto inteiro e diz onde está cada detalhe. Leia-o por completo antes de qualquer tarefa. Quando precisar do detalhe, a fonte é sempre o documento indicado em `docs/`.

Idioma: português do Brasil em textos da interface, mensagens de erro, commits e documentação. Nomes de variáveis, funções e arquivos podem ser em inglês.

---

## 1. O projeto em uma página

**O que é.** Um painel web de uso interno da DevSpace Web para organizar, executar e acompanhar a prospecção comercial. O painel fica sobre uma planilha Google Sheets que já existe e que é a **fonte oficial dos dados**. Não há banco de dados.

**Quem usa.** Uma única pessoa: o Fábio, dono da DevSpace Web. O login Google só aceita o e-mail dele.

**Problema que resolve.** A prospecção hoje é manual: lembrar quem já foi abordado, que mensagem mandar em seguida, quem indicou outro responsável, quem pediu retorno e quem não quer mais contato. A planilha já tem cerca de 115 empresas analisadas (pontuação, oportunidade, solução recomendada), mas não organiza a rotina de contatos nem guarda a evolução de cada empresa.

**Princípio central.** A ferramenta organiza, prepara e acompanha. O Fábio decide, envia as mensagens e conduz as negociações pelo WhatsApp. Nada é enviado automaticamente.

**Como funciona, em seis passos.**
1. O painel lê a aba Base de leads e mostra as empresas com filtros.
2. Para cada empresa, o painel mostra o botão da próxima ação do fluxo (por exemplo, "Enviar saudação").
3. O clique em "Registrar e abrir WhatsApp" grava a ação na planilha (Base + Histórico) e **só depois** abre o `wa.me` com a mensagem preenchida.
4. O Fábio revisa e envia no WhatsApp. Se desistir ou o número estiver errado, usa **Desfazer**.
5. As respostas chegam no WhatsApp; o Fábio registra o resultado no painel (é o responsável, indicou outra pessoa, não interessado etc.).
6. O painel atualiza status, próximo passo e prazo de retorno, e o Painel mostra os indicadores.

**Fora do escopo do MVP (não implemente nem sugira como "melhoria rápida").** IA generativa, envio automático, WhatsApp Business Cloud API, leitura de conversas, banco de dados próprio, filas, workers, Redis, n8n, microsserviços, CRM completo, gestão de propostas, campanhas de disparo, vários usuários, recursos de SaaS. A eventual evolução para SaaS **não** deve influenciar a arquitetura atual.

---

## 2. Documentação: a fonte da verdade

`docs/` manda sobre este arquivo. Leia o documento dono antes de mexer na parte correspondente.

| Documento | Leia antes de mexer em |
| --- | --- |
| `docs/PROJECT_OVERVIEW.md` | Qualquer coisa: visão, glossário, índice |
| `docs/BUSINESS_RULES.md` | Status, transições, ações por status, textos das mensagens, lote, lembrete, Não interessado, Não contatar, LGPD, duplicidade |
| `docs/SPREADSHEET_SCHEMA.md` | Leitura ou gravação na planilha: abas, colunas A a AS, aba Histórico, regras de gravação |
| `docs/ARCHITECTURE.md` | Stack, módulos do backend, fluxo técnico de uma ação, telas, segurança, identidade visual |
| `docs/INTEGRATIONS.md` | Sheets API (limites, falhas, nova tentativa), login Google, `wa.me`, Cloud Run |
| `docs/SETUP_GOOGLE_CLOUD.md` | Configuração do Google Cloud, conta de serviço, login e `.env` (para outra conta ou máquina) |
| `docs/MVP_ROADMAP.md` | Fases F0 a F5 e o critério para avançar em cada uma |
| `docs/DECISIONS.md` | Decisões vigentes (R0 a R25, D1, D4, D13) e pendências abertas (P3, P6) |

Regras:
- Se dois documentos divergirem, vale a decisão mais recente de `docs/DECISIONS.md`. Se ainda houver dúvida, pergunte ao Fábio; não escolha sozinho.
- `docs/archive/` guarda o plano antigo (Cloud API, IA, PostgreSQL, NestJS). É só histórico: **nunca** use como referência.
- Marcas nos documentos: **[APROVADO]** pode implementar; **[PROPOSTA]** precisa de OK do Fábio antes; **[PENDENTE]** sem definição, pergunte.

Outros lugares do repositório:

| Caminho | O que tem |
| --- | --- |
| `apps/web/` | Front-end (estrutura em `apps/web/README.md`) |
| `apps/api/` | Back-end (vazio até a F1) |
| `identidade-visual/tokens/tokens.css` | Tokens de interface (Tailwind v4), alinhados ao Figma |
| `identidade-visual/marca/` e `identidade-visual/favicon/` | Logo, símbolo e favicons finais (SVG/PNG) |
| `layout-propostas/proposta-e-revisao-2.html` | Protótipo navegável do layout aprovado (R22) |
| `docs/assets/telas/` | Capturas das telas aprovadas (dados fictícios) |
| `planejamento/jira/PADRAO_PRINT_FARM.md` | Mapa das tarefas do Jira |
| `README.md` | Vitrine pública de portfólio (veja a seção 10) |

---

## 3. Stack aprovada

Não troque nem acrescente peça relevante sem aprovação do Fábio.

| Peça | Escolha |
| --- | --- |
| Front-end (`apps/web`) | React + TypeScript + Tailwind CSS v4, com Vite |
| Back-end (`apps/api`) | Node.js + TypeScript, Fastify, API REST, validação com Zod |
| Testes | Vitest (regras e back-end); testes de componentes nas telas principais |
| Dados | Google Sheets API, via conta de serviço com permissão de editor só nesta planilha |
| Login | Google Sign-In (OpenID Connect), validado no back-end; só o e-mail permitido entra; sessão em cookie httpOnly, secure, SameSite=Lax, 7 dias |
| Hospedagem | Google Cloud Run, região `southamerica-east1`, um único serviço (a API também serve o build do front), um Dockerfile |
| Custo | Meta de custo zero: `--max-instances=1`, mínimo 0 (escala a zero), alerta de orçamento de R$ 1/mês |
| Ícones | Lucide (`lucide-react`) |
| Gráficos | Padrão Tremor **sem o pacote `@tremor/react`** (não suporta Tailwind v4): use os componentes copia-e-cola do site tremor.so, adaptados aos tokens |
| Modelos de mensagem | Arquivo de configuração versionado no repositório (R7) |

`packages/shared` (tipos, schemas Zod, status, transições, modelos de mensagem compartilhados entre web e api) é **PROPOSTA**: peça aprovação antes de criar. A estrutura interna de `apps/api` foi aprovada em 15/12/2026 (R26, detalhe em `apps/api/README.md`); a de `apps/web`, em 01/01/2027 (R33, detalhe em `apps/web/README.md`), com React Router para as rotas das telas.

Fuso horário: todas as datas e a saudação por horário usam **America/Sao_Paulo**, nunca o fuso do servidor (o Cloud Run roda em UTC).

---

## 4. Arquitetura em resumo

```
Navegador (React)  →  Back-end Fastify (Cloud Run)  →  Google Sheets API  →  Planilha
      └── "Registrar e abrir WhatsApp": o back-end grava; depois o navegador abre https://wa.me/...
```

- O navegador fala só com o back-end. Só o back-end fala com a Sheets API. O WhatsApp é aberto pelo navegador, sem passar pelo back-end.
- Módulos do back-end, dentro do mesmo serviço: `auth`, `sheets` (única camada que toca a Sheets API: leitura, `batchUpdate`, cache curto, nova tentativa), `empresas`, `fluxo` (status, transições, Desfazer, Não contatar), `mensagens` (modelos, saudação por horário, número, link), `indicadores`.
- As regras do fluxo ficam no back-end, como funções puras testáveis sem a planilha. O front só mostra as ações que o back-end informa como permitidas para aquela empresa.
- Fluxo de uma ação com mensagem: `POST /empresas/{id}/acoes` com o tipo de ação e o "Atualizado em" lido → o back-end valida sessão, transição, Não contatar e número → relê a linha pelo ID e compara "Atualizado em" → monta mensagem e link → grava Histórico + Base num único `batchUpdate` → responde com o link e o ID do registro → só então o front abre o `wa.me` numa aba nomeada e reaproveitada. Desfazer: `POST /historico/{idRegistro}/desfazer`.
- Falhas da Sheets API: 429 ou 5xx → até 3 novas tentativas com espera crescente; persistindo, a tela mostra o erro com opção de repetir e **nada** é dado como registrado. 403 → aviso para conferir o compartilhamento da planilha.

Detalhes: `docs/ARCHITECTURE.md` e `docs/INTEGRATIONS.md`.

---

## 5. Planilha em resumo

- **Base de leads**: uma linha por empresa. Cabeçalho na linha 4, dados a partir da linha 5. ID na coluna A, Status na C. Colunas A a AL são as originais (dados, análise, fórmulas de pontuação). Colunas AM a AS foram criadas para o painel: Número WhatsApp, Contato atual, Data de prospecção, Última ação, Data do próximo contato (= prazo de retorno), Não contatar, Atualizado em.
- **Histórico de Prospecção**: uma linha por ação, colunas A a O, **só inclusão**. Tipos de ação fechados (lista em `SPREADSHEET_SCHEMA.md` §3).
- **Estratégia comercial**: só leitura, mostrada como apoio no detalhe da empresa.
- Regras de gravação: localizar a linha sempre pelo ID; reler e comparar "Atualizado em" antes de gravar (se mudou, mostrar a diferença e não sobrescrever); nunca gravar colunas de fórmula (F, G, Y a AE); nunca ordenar, inserir no meio ou apagar linhas; empresa nova entra no fim com ID = maior ID + 1; telefones como texto; texto nunca vira fórmula (gravado como valor de texto, R37, o que substitui o prefixo `'`).
- O ID da planilha **nunca** aparece no código: vem de variável de ambiente.

Detalhes: `docs/SPREADSHEET_SCHEMA.md`.

---

## 6. Regras de negócio que não podem ser quebradas

1. **Registrar antes de abrir o WhatsApp.** O clique é a confirmação. Se a gravação falhar, o WhatsApp não abre. Não existe "confirmar ao voltar do WhatsApp".
2. **Desfazer** volta o status e os campos anteriores e grava uma linha "Ação desfeita" no Histórico. Nunca apaga a linha original.
3. **Exatamente 8 status**, com estes nomes, iguais na planilha e no painel: Não abordado, Saudação enviada, Aguardando responsável, Em prospecção, Em negociação, Cliente conquistado, Futuro cliente, Não interessado. Ramificações (indicou outra pessoa, pediu retorno, sem resposta) são **ações** no Histórico, nunca status novos.
4. **Transições** só as da tabela de `BUSINESS_RULES.md` §3; qualquer outra é recusada pelo back-end. Nada avança para Em negociação automaticamente.
5. **Não contatar** é uma coluna, não um status. Bloqueia todos os botões de mensagem da empresa **e de qualquer outra linha com o mesmo número**, em qualquer status. Tem prioridade sobre todas as regras. A checagem é no back-end. Desmarcar exige motivo.
6. **Nada é enviado automaticamente** e o painel não lê respostas do WhatsApp.
7. **Textos de mensagem só os aprovados**, copiados literalmente de `BUSINESS_RULES.md` §4 (Mensagens 1 a 4) e §7 (lembretes). Não reescreva, não "melhore", não invente. Variável disponível: `{Empresa}`.
8. **Saudação por horário de Brasília:** "Bom dia" antes das 12h, "Boa tarde" das 12h às 17h59, "Boa noite" a partir das 18h.
9. **Fila em lote:** sequencial, na mesma aba nomeada do WhatsApp; até 20 empresas por lote e até 40 Mensagens 1 por dia (Mensagens 2 em diante não contam). Meta de 10 saudações por dia no card de Em andamento; o limite de 40 é a trava. Empresas com Não contatar ou sem número saem da fila com aviso. Mensagem 2 em lote só para quem foi marcado como "respondeu".
10. **Prazo de retorno (coluna AQ):** +1 dia a cada avanço; Futuro cliente exige data; Cliente conquistado e Não interessado limpam a data. Prazo vencido = atrasada.
11. **Lembrete:** um único, só a partir do 5º dia sem resposta (janela de 5 a 7 dias), com o texto da etapa.
12. **Data de prospecção (AO):** gravada uma vez, na primeira Mensagem 1. Nunca muda depois. Desfazer a própria primeira saudação apaga a data.
13. **Não interessado:** modal com justificativa pré-preenchida "Cliente não interessado nos serviços." (editável); depois, opção de enviar o agradecimento (Mensagem 4). Pode ser reaberto com motivo, voltando ao status anterior.
14. **Duplicidade:** avisar quando o número ou o nome se repetirem; nunca juntar linhas sozinho.
15. **Indicadores só com dados reais da planilha.** Nunca mostre número fictício como real. Conversão = Clientes conquistados ÷ Contatadas (empresas com Data de prospecção), sempre com a fração ("2 de 53").

---

## 7. Segurança e o que nunca sobe (repositório PÚBLICO)

Este repositório é público. **Nunca commite:**
- credenciais, chave da conta de serviço, tokens, arquivos `.env`;
- ID ou link da planilha;
- dados de leads (nomes, telefones, exportações da planilha) ou capturas com dados reais;
- e-mails pessoais (inclusive o e-mail permitido no login).

Esses valores ficam em variáveis de ambiente no desenvolvimento local e no Secret Manager no Cloud Run. Mantenha um `.env.example` só com os **nomes** das variáveis. Dados em testes, fixtures e telas de exemplo são sempre fictícios. O `.gitignore` já cobre `.env`, chaves e credenciais; confira `git status` antes de cada commit.

No código:
- Nenhuma credencial no front-end. Toda rota da API exige sessão; CSRF coberto por SameSite e verificação de origem.
- No Cloud Run, a identidade do serviço dispensa arquivo de chave. Localmente, usa-se personificação da conta de serviço pelo gcloud: nenhum arquivo de chave é criado (R28).
- Entradas validadas com Zod.
- Logs estruturados **sem** nome, telefone ou texto de mensagem: só ID da empresa e tipo de ação.

---

## 8. Design e interface

**Figma único do projeto:** https://www.figma.com/design/1qFtgP1lbotnjvByiJNGaE
- "🎨 Design System": variáveis de cor (modos Claro e Escuro), espaço e raio, 10 estilos de texto, 2 sombras, componentes Selo de status e Botão. É a fonte dos tokens.
- "🖥️ Telas desktop (claro e escuro)": telas construídas e editáveis.
- "📱 Telas mobile (claro e escuro)": proposta, **aguardando aprovação**.
- "⏳ Pendente de aprovação": o que ainda não tem layout.
- Nunca crie outro arquivo Figma para o projeto. Sem acesso ao Figma, use o protótipo `layout-propostas/proposta-e-revisao-2.html` e as capturas em `docs/assets/telas/`; propostas novas sem Figma vão como HTML em `layout-propostas/` (ex.: `nova-empresa-proposta.html`, aprovada na R38).

**Telas aprovadas (R22):** menu com **Painel** (resultado), **Em andamento** (o que fazer hoje, ordenado pelo prazo de retorno) e **Empresas** (base completa com filtros, seleção para lote). O **detalhe da empresa** abre em painel lateral por cima da tela atual, com próxima ação, mensagem preparada, dados, análise e histórico. Não existe tela de Histórico. Conteúdo de cada tela: `docs/ARCHITECTURE.md` §5.

**Telas sem layout aprovado:** Login, Fila de lote, modal Não interessado, Configurações e Ajuda, versão mobile e tema escuro. **Pare e peça o layout** antes de implementar qualquer uma delas.

**Regras visuais:**
- Tokens: `identidade-visual/tokens/tokens.css` (Tailwind v4, `@theme`). Componentes usam só nomes semânticos (`bg-surface`, `text-muted`, `bg-primary`, `text-st-saudacao`...), **nunca HEX direto**. Se faltar um token, proponha a inclusão em vez de escrever a cor.
- Fonte da interface: Plus Jakarta Sans. IBM Plex Mono para IDs, datas e números tabulares. IBM Plex Sans só na logo.
- Laranja com função fixa: 500 (#F26B1D) é a marca, nunca com texto branco; 600 (#C94F0E) é o botão principal com texto branco; 700 é hover e links. O resto da interface é neutro.
- Status: selo neutro (fundo `badge`) com a cor só no ícone Lucide; em listas densas, só ícone e nome. Cor forte só para Não contatar (vermelho sólido) e prazo atrasado (texto vermelho).
- "Não interessado" e "Não contatar" ficam sempre no menu secundário, para evitar clique acidental.
- Todo estado previsto: carregando, sucesso, erro (com ação de repetir), vazio. Acessibilidade AA, foco visível, poucos cliques.
- Tema claro é o aprovado. Os valores escuros já estão nos tokens, mas o tema escuro **não** é entregue sem aprovação.

**Marca (R21):** logo e símbolo em `identidade-visual/marca/` (use os SVGs prontos, não redesenhe), favicons em `identidade-visual/favicon/`. Assinatura "por DevSpace Web" no login e no rodapé.

---

## 9. Como trabalhar neste projeto

Trabalhe como parceiro técnico: pense criticamente, questione o que gerar custo ou complexidade sem necessidade e prefira a solução mais simples que resolve.

**Antes de implementar:**
1. Leia este arquivo e os documentos donos da tarefa.
2. Identifique o card do Jira e a fase do roadmap.
3. Apresente a proposta: o que vai fazer, arquivos, rotas, componentes, dependências novas e riscos. Espere o OK do Fábio.
4. Exigem aprovação explícita: mudança de arquitetura ou tecnologia, alteração do escopo do MVP, funcionalidade nova, aumento de custo, mudança em regra de negócio, mudança em UX aprovada, dependência nova relevante.
5. Pequenos ajustes técnicos dentro do escopo autorizado podem ser feitos direto, desde que relatados.

**Durante:**
- Passos pequenos, cada um numa branch do card e com validação. Não divida o plano por horas diárias (R30).
- Sem PR (R34): terminado e testado o passo, o Claude faz o merge da branch na `main` (`git merge --no-ff`) e envia; o CI roda na `main`. Nunca commit direto na `main` nem merge sem os testes passando.
- Fatias verticais: cada funcionalidade com back-end, front-end e testes juntos, para o Fábio ver funcionando.
- TypeScript estrito, sem `any` sem justificativa. Erros padronizados. Sem duplicar lógica: regra de negócio mora em um lugar só (back-end).
- Testes Vitest obrigatórios para: transições de status, Não contatar (inclusive pelo número), normalização do número, montagem do link `wa.me` (com `encodeURIComponent`), saudação por horário (fuso de São Paulo), prazo de retorno, data de prospecção, limite do lote e Desfazer.
- Não acesse a planilha real em testes automatizados: use um dublê da camada `sheets`.
- Nunca use o WhatsApp de verdade em testes: nada de abrir `wa.me` automaticamente.

**Ao terminar (definição de pronto):**
- Testes executados de verdade, com a saída. **Nunca diga que algo foi testado ou validado sem ter executado.** Se não conseguiu rodar, diga isso.
- Relatório curto: o que foi feito, arquivos alterados, decisões tomadas, testes executados e resultado, pendências.
- `docs/` atualizado na mesma branch quando algo mudar. Decisão nova entra em `docs/DECISIONS.md`; decisão substituída é marcada SUPERADA com o motivo, nunca apagada.
- Commits e merges com a chave do card (ex.: `DSW-588: login Google restrito ao e-mail permitido`).

**Primeiro uso real:** só depois da validação jurídica (pendências P3 e P6). Elas **não** bloqueiam o desenvolvimento, só o primeiro envio real.

---

## 10. README

O `README.md` é a vitrine pública de portfólio do projeto. Não coloque nele pendências, códigos de decisão (R, P, D), notas internas, dados reais ou o link da planilha. Ao mudar o README, mantenha o tom de apresentação.

---

## 11. Jira

- Jira do Fábio, projeto DSW. Épico **DSW-425** ("🤖 DevSpace Prospect AI — Painel de Prospecção sobre Google Sheets").
- Padrão (o mesmo do épico Print Farm, DSW-18): uma tarefa por tela no Front-end ("Desenvolvimento Aba X") e uma por domínio no Back-end ("Desenvolvimento relacionado a X"); cada tarefa termina com a subtarefa "Validação". Objetivo, requisitos, critérios de aceite, dependências e referências ficam na descrição da tarefa.
- Mapa das tarefas: `planejamento/jira/PADRAO_PRINT_FARM.md`. Tarefas principais: DSW-427 Deploy, DSW-588 Autenticação, DSW-431 Google Sheets, DSW-545 Prospecção (fluxo), DSW-589 Mensagens, DSW-590 Indicadores, e as telas DSW-428 Login, DSW-430 Empresas, DSW-587 Detalhe, DSW-546 Fila de lote, DSW-440 Em andamento, DSW-441 Painel.
- Fluxo de status do card: Backlog → 📋 Do → 👨🏻‍💻 In Process → 🥊 Testing → 🎉 Done. Não pule etapas. **Nunca mova para Done sem execução e validação reais.**
- **Atenção:** a subtarefa **DSW-558** ("Desenvolver leitura das abas da planilha", sob DSW-431) aparece como Done por engano. Quando essa leitura for de fato implementada e testada, avise o Fábio para conferir o card.

---

## 12. Ordem de desenvolvimento recomendada

Segue `docs/MVP_ROADMAP.md`. Comece pela base técnica do back-end, que é o maior risco, e depois avance tela a tela em fatias verticais.

| Fase | Entrega | Critério para avançar |
| --- | --- | --- |
| F1 · Fundação | Estrutura de `apps/web` e `apps/api` (proposta antes), Fastify + React servidos juntos, login Google restrito, conta de serviço, camada `sheets` com nova tentativa, Dockerfile, publicação no Cloud Run, testes base | Painel publicado lê a planilha só após login com o e-mail permitido |
| F2 · Empresas | Tela Empresas, filtros, visualizações prontas, detalhe lateral, edição, cadastro, duplicados, controle de edição simultânea | Edições feitas no painel aparecem corretas na planilha |
| F3 · Fluxo e WhatsApp | Ações por status, transições, Mensagens 1 a 4, registro no clique, Desfazer, fila em lote, Não interessado, Não contatar, Histórico | Primeiras abordagens reais registradas, após validação jurídica |
| F4 · Em andamento e Painel | Em andamento por prazo, lembrete, indicadores, funil, gráficos | Uma semana de rotina usando só o painel |
| F5 · Ajustes | Correções do uso real | MVP concluído |

Sugestão de fatias da F1: (1) proposta da estrutura e esqueleto Fastify + Vite com health check e testes rodando; (2) login Google com e-mail permitido e sessão; (3) camada `sheets` lendo a Base de leads com a conta de serviço (DSW-558); (4) Dockerfile e publicação no Cloud Run com `max-instances=1`; (5) tela mínima que lista as empresas lidas, já com os tokens.

---

## 13. Pendências que você deve conhecer

| Id | Pendência | Bloqueia |
| --- | --- | --- |
| P3 | Em qual mensagem entra a opção de saída exigida pela base legal | Primeiro envio real |
| P6 | Prazo de retenção de dados e validação jurídica | Primeiro envio real |
| — | Layouts de Login, Fila de lote, modal Não interessado, Configurações, mobile e tema escuro | A implementação dessas telas |
| — | `packages/shared` (adiado: o front tem só os tipos das respostas, em `apps/web/src/api/tipos.ts`) | Reavaliar na F3 |
