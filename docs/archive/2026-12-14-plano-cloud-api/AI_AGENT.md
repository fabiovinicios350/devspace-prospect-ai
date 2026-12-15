# Agente de IA

> **Responsável por:** papel do agente, contexto que recebe, ferramentas, formato da saída, validação, versionamento de prompts, testes de interpretação e critério para liberar ações automáticas.
> **Não cobre:** as regras comerciais em si (BUSINESS_RULES.md é a fonte; o agente as lê), detalhes da Claude API (INTEGRATIONS.md).
>
> Última revisão: 14/12/2026. Marcas: **[APROVADO]**, **[PROPOSTA]**, **[PENDENTE]**.

## 1. Papel [APROVADO]

Um agente principal que, para cada mensagem recebida (ou grupo de mensagens seguidas), interpreta a conversa inteira e devolve uma **proposta**: o que o contato quis dizer, qual transição de estado sugere, qual ação sugere e, quando cabe, um rascunho de resposta. O agente nunca envia mensagens nem altera dados: o backend valida a proposta e decide.

## 2. Contexto enviado ao agente [PROPOSTA]

- Histórico da conversa (mensagens recebidas e enviadas, com horário).
- Dados do lead: empresa, segmento, cidade, estado atual, contatos conhecidos e qual é o comercial.
- Etapa atual do fluxo comercial e ações permitidas nela.
- Regras ativas (versão de `ai_rules`) e mensagem de apresentação de referência.
- Situação da janela de 24 h.

Nada de credenciais, dados de outros leads ou de outros tenants.

## 3. Ferramentas [PROPOSTA]

Somente leitura, executadas pelo backend com o tenant da conversa:

| Ferramenta | Retorna |
| --- | --- |
| obter_historico | Mensagens anteriores além das enviadas no contexto |
| obter_lead | Dados do lead e contatos |
| obter_regras | Regras ativas e matriz de autonomia |

Não existe ferramenta de envio, de escrita ou de consulta livre ao banco.

## 4. Saída estruturada [APROVADO: validação por schema]

Campos propostos (o schema final fica em `packages/validation`):

| Campo | Conteúdo |
| --- | --- |
| intencao | Categoria da última fala (ex.: saudação, indicou outro responsável, sem interesse, pediu retorno, pediu não contato, pergunta, interesse, outro) |
| confianca | Alta, média ou baixa |
| possivel_nao_contato | Sim ou não, avaliado sempre, independente da intenção principal |
| transicao_sugerida | Estado de destino ou nenhum |
| acao_sugerida | Ex.: responder, preparar apresentação, criar follow-up, registrar novo contato, encerrar, revisão humana |
| dados_extraidos | Ex.: nome e telefone de outro responsável, data sugerida para retorno |
| rascunho | Texto proposto, quando a ação envolve resposta |
| justificativa | Explicação curta para quem aprova |

Regras de validação no backend:
- Saída fora do schema, transição não permitida ou ação bloqueada → REVISAO_HUMANA, nada é enviado.
- `possivel_nao_contato = sim` → bloqueio imediato de envios e revisão humana, mesmo com outra intenção (proposta da BUSINESS_RULES.md, seção 5).
- Confiança baixa → REVISAO_HUMANA.
- Rascunho com valores, prazos, descontos ou compromissos → recusado (regras bloqueadas).

## 5. Modo de operação [APROVADO, D9]

Fase inicial: a IA aplica sozinha só classificação, atualização de estado e bloqueios de não contato. Todo rascunho vai para a fila de aprovação.

## 6. Prompts e regras versionados [APROVADO: entidades aprovadas]

- Cada versão de prompt e de regras é registrada com data de ativação.
- Cada execução guarda a versão usada, modelo, entrada, saída, tokens e custo.
- Mudança de prompt passa pelo conjunto de testes antes de ser ativada.

## 7. Conjunto de testes e liberação de automações [PROPOSTA]

- Montar um conjunto de conversas de exemplo, cobrindo todas as situações da BUSINESS_RULES.md e casos ambíguos, com a interpretação correta anotada pelo Fábio.
- Rodar o conjunto a cada mudança de prompt ou modelo e registrar o resultado.
- Medir também com conversas reais da fase inicial, comparando a proposta da IA com a decisão humana na aprovação.
- Uma ação automática de envio só é liberada por decisão do Fábio, registrada, depois de ver a taxa de acerto daquela ação.
- **[PENDENTE]** Taxa mínima de acerto para liberar cada ação. Não foi definida e não deve ser inventada.
- **[PENDENTE]** Origem das conversas de exemplo: escritas à mão, conversas reais anonimizadas, ou ambas.

## 8. Pendências

| Id | Pendência |
| --- | --- |
| D16 | Modelo da Claude e teto de custo mensal |
| — | Taxa mínima de acerto para liberar ações automáticas |
| — | Origem das conversas de teste |
| — | Aprovar contexto, ferramentas, campos de saída e processo de testes propostos |
