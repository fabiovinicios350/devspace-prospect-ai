# DevSpace Prospect AI — Visão geral do projeto

> **Responsável por:** o porquê e o quê do produto, glossário e índice da documentação.
> **Não cobre:** detalhes técnicos, regras detalhadas, prazos, registro de decisões (DECISIONS.md).
>
> Última revisão: 14/12/2026 (redefinição do produto). A versão anterior, baseada em WhatsApp Cloud API e IA, está em `archive/2026-12-14-plano-cloud-api/`.

## 1. Visão do produto

O DevSpace Prospect AI é um painel web de apoio à prospecção comercial da DevSpace Web, integrado à planilha Google Sheets de prospecção do Fábio. A planilha é a fonte oficial dos dados; o painel lê e atualiza a planilha, prepara as mensagens e abre o WhatsApp com o texto preenchido. O envio é sempre feito manualmente pelo Fábio.

**Princípio:** a ferramenta organiza, prepara e acompanha a prospecção; o Fábio conduz as conversas e as negociações.

Prioridades: simplicidade, baixo custo, facilidade de manutenção, segurança e produtividade. Uma eventual evolução para SaaS não influencia o MVP.

## 2. Problema

A prospecção é manual: lembrar quem já foi abordado, qual mensagem mandar em seguida, quem indicou outro responsável, quem pediu retorno e quem não quer mais contato. A planilha já guarda a base de empresas analisadas (pontuação, oportunidade, solução recomendada), mas não organiza a rotina de contatos nem guarda a evolução de cada empresa.

## 3. Objetivos

- Começar a prospecção com poucos cliques: mensagem pronta, WhatsApp aberto.
- Registrar cada ação na planilha, com histórico que nunca é sobrescrito.
- Mostrar quem precisa de contato hoje e onde estão as oportunidades.
- Medir a prospecção com dados reais da planilha.
- Respeitar imediatamente pedidos de não contato e a LGPD.

## 4. Usuários

Um único usuário: o Fábio. O acesso ao painel é liberado apenas para o e-mail Google dele.

## 5. Funcionamento resumido

1. O painel lê a aba **Base de leads** e mostra a lista com filtros.
2. Para a empresa escolhida, o painel mostra o botão da próxima ação do fluxo (ex.: Enviar saudação).
3. O clique registra a ação na planilha (Base + Histórico) e só então abre o `wa.me` com a mensagem preenchida.
4. O Fábio revisa e envia no WhatsApp. Se desistir, usa **Desfazer**.
5. As respostas são tratadas por ele no WhatsApp; depois ele registra no painel o resultado (é o responsável, indicou outra pessoa, não interessado etc.).
6. O painel atualiza status, próximo passo e data do próximo contato, e o dashboard mostra o andamento.

## 6. Fora do escopo do MVP

IA generativa, envio automático, WhatsApp Cloud API ou leitura automática de mensagens, banco de dados próprio, filas, microsserviços, CRM completo, módulo de propostas ou negociação, campanhas de disparo, vários usuários, app mobile, recursos de SaaS.

## 7. Glossário

| Termo | Significado |
| --- | --- |
| Empresa | Uma linha da aba Base de leads, identificada pela coluna ID |
| Status | Situação atual da empresa no fluxo (8 valores, BUSINESS_RULES.md) |
| Ação | Algo que o Fábio faz no painel e que gera uma linha no Histórico |
| Histórico | Aba "Histórico de Prospecção", só de inclusão |
| Mensagem 1 a 4 | Modelos: saudação, solicitar responsável, apresentação, agradecimento |
| Link wa.me | `https://wa.me/<número>?text=<mensagem>`, gerado na hora pelo painel |
| Desfazer | Reverte a última ação registrada e grava a reversão no Histórico |
| Fila em lote | Sequência de empresas selecionadas; cada "Próxima" registra e abre a conversa seguinte |
| Não contatar | Marca que bloqueia mensagens para a empresa e para o telefone, em qualquer status |

## 8. Índice da documentação

| Documento | Responsável por |
| --- | --- |
| PROJECT_OVERVIEW.md | Visão, glossário, índice |
| BUSINESS_RULES.md | Status, transições, ações, mensagens, não contatar, LGPD |
| SPREADSHEET_SCHEMA.md | Abas, colunas, histórico, regras de gravação na planilha |
| ARCHITECTURE.md | Stack, componentes, segurança, telas, estrutura do repositório |
| INTEGRATIONS.md | Google Sheets API, login Google, link wa.me, hospedagem |
| SETUP_GOOGLE_CLOUD.md | Passo a passo para configurar o Google Cloud, a conta de serviço, o login e o `.env` em qualquer conta |
| MVP_ROADMAP.md | Escopo, fases, estimativas, critérios |
| DECISIONS.md | Registro de decisões, vigentes e superadas, e pendências |

`archive/` guarda versões superadas, apenas como histórico. AI_AGENT.md e DATABASE_SCHEMA.md existem só no arquivo.
