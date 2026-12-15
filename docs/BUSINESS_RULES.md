# Regras de negócio

> **Responsável por:** status, transições, ações por status, mensagens, envio, lote, não contatar, acompanhamento e LGPD.
> **Não cobre:** colunas da planilha (SPREADSHEET_SCHEMA.md), detalhes técnicos (ARCHITECTURE.md, INTEGRATIONS.md).
>
> Última revisão: 14/12/2026. Marcas: **[APROVADO]** (aprovações de 14/12/2026), **[PROPOSTA]** aguardando aprovação, **[PENDENTE]** sem definição. Versão anterior em `archive/2026-12-14-plano-cloud-api/`.

## 1. Princípios [APROVADO]

1. O WhatsApp é usado manualmente pelo Fábio. O painel só prepara a mensagem e abre a conversa pelo link oficial `wa.me`.
2. Nada é enviado automaticamente; o painel não lê mensagens do WhatsApp.
3. Toda ação e toda mudança de status gera uma linha no Histórico. O Histórico nunca é apagado nem editado.
4. A aba Base de leads mostra sempre a situação atual de cada empresa.
5. Não contatar tem prioridade sobre qualquer outra regra.
6. Ramificações do fluxo são ações e informações, nunca status novos.
7. Mensagens e regras comerciais não são inventadas: só se usam textos aprovados pelo Fábio.

## 2. Status

**[APROVADO]** Exatamente 8 status, com o mesmo nome na planilha e no painel. "Novo" e "não abordado" são a mesma etapa.

**[APROVADO]** Nomes descrevem a situação; o botão leva o nome da ação. Os nomes da primeira versão do pedido estão entre parênteses, só como referência.

| # | Status | Significa |
| --- | --- | --- |
| 1 | Não abordado (Não Abordado) | Ainda sem contato |
| 2 | Saudação enviada (Solicitar Responsável) | Mensagem 1 registrada; próximo passo é pedir o responsável |
| 3 | Aguardando responsável (Aguardando Identificação do Responsável) | Mensagem 2 registrada; esperando saber quem é o responsável |
| 4 | Em prospecção (Em Prospecção) | Responsável identificado e apresentação (Mensagem 3) registrada |
| 5 | Em negociação (Em Negociação) | Oportunidade comercial concreta, movida manualmente |
| 6 | Cliente conquistado (Cliente Aceito) | Aceitou a proposta. Final |
| 7 | Futuro cliente (Futuro Cliente) | Potencial, mas não agora; data do próximo contato obrigatória |
| 8 | Não interessado (Não Interessado) | Sem interesse, com justificativa. Alcançável de qualquer status |

Migração: as 115 empresas atuais estão como "Não contatado" e passam a "Não abordado". Os outros 7 valores antigos da lista suspensa não têm empresas hoje.

## 3. Transições e ações

| De | Ação no painel | Mensagem | Para | Marca |
| --- | --- | --- | --- | --- |
| Não abordado | Enviar saudação | 1 | Saudação enviada | APROVADO |
| Saudação enviada | Solicitar responsável | 2 | Aguardando responsável | APROVADO |
| Aguardando responsável | "É o responsável" + Enviar apresentação | 3 | Em prospecção | APROVADO |
| Aguardando responsável | "Não é o responsável" + nome e telefone do novo contato + Enviar saudação ao novo contato | 1 | Saudação enviada | APROVADO |
| Em prospecção | Registrar interação (nota + próxima data) | — | Em prospecção | APROVADO |
| Em prospecção | Iniciar negociação | — | Em negociação | APROVADO |
| Em negociação | Concluir como cliente | — | Cliente conquistado | APROVADO |
| Em negociação | Concluir como futuro cliente (observação + data) | — | Futuro cliente | APROVADO |
| Futuro cliente | Retomar contato | — | Em prospecção | APROVADO |
| Qualquer, exceto Não interessado | Marcar como não interessado (modal) | 4 (opcional) | Não interessado | APROVADO |
| Não interessado | Reabrir com motivo | — | Status anterior | APROVADO |

- Nenhuma empresa avança para Em negociação automaticamente, nem por resposta nem por apresentação enviada.
- Transição fora desta tabela é recusada pelo painel.
- No fluxo "não é o responsável", o contato anterior fica no Histórico e o novo passa a ser o contato atual. O ciclo se repete até identificar o responsável.

### 3.1 Ações por status (botão principal e menu secundário)

| Status | Botão principal | Outras ações |
| --- | --- | --- |
| Não abordado | Enviar saudação | Editar, não interessado, não contatar |
| Saudação enviada | Solicitar responsável | Lembrete, registrar interação |
| Aguardando responsável | "É o responsável" ou "Indicou outra pessoa" | Lembrete, registrar interação |
| Em prospecção | Registrar interação | Iniciar negociação |
| Em negociação | Concluir: cliente ou futuro cliente | Registrar interação |
| Cliente conquistado | — | Ver histórico |
| Futuro cliente | Retomar contato (destaque quando a data chegar) | Reagendar |
| Não interessado | — | Ver justificativa, reabrir com motivo |

"Não interessado" e "Não contatar" ficam sempre no menu secundário, para evitar clique acidental.

## 4. Mensagens

| Mensagem | Uso | Texto | Marca |
| --- | --- | --- | --- |
| 1 · Saudação | Status 1 e novo contato | "Bom dia, tudo bem?", "Boa tarde, tudo bem?" ou "Boa noite, tudo bem?" conforme o horário | APROVADO (D4, P1) |
| 2 · Solicitar responsável | Status 2 | "Meu nome é Fábio e gostaria de tirar uma dúvida. Este é o melhor contato para conversar sobre parcerias e soluções para a empresa {Empresa} ou existe algum responsável pelo setor comercial com quem eu possa falar?" | APROVADO |
| 3 · Apresentação | Status 3, ao confirmar o responsável | Texto abaixo, com {Empresa} no lugar de [Nome do Negócio] | APROVADO |
| 4 · Agradecimento | Ao marcar Não interessado | "Agradeço pela atenção e pelo retorno! Fico à disposição caso precisem de site, landing page ou aplicativo no futuro. Desejo muito sucesso à {Empresa}!" | APROVADO |

Mensagem 3:

> Me chamo Fábio Vinicios, sou de Paulínia e trabalho com desenvolvimento de Landing Pages, sites profissionais e aplicativos para empresas que desejam fortalecer sua presença na internet e conquistar mais clientes.
>
> Conheci o {Empresa} recentemente e resolvi entrar em contato para me apresentar. Desenvolvo projetos totalmente personalizados, pensados de acordo com os objetivos, a identidade e as necessidades de cada empresa.
>
> Se fizer sentido para vocês, ficarei feliz em conversar sem qualquer compromisso para entender o momento da empresa e mostrar algumas ideias que podem agregar ao negócio.

- **[APROVADO 14/12/2026]** Saudação pelo horário de Brasília: antes das 12h "Bom dia", das 12h às 17h59 "Boa tarde", a partir das 18h "Boa noite".
- **[APROVADO]** Texto do lembrete para quem não responde: ver seção 7.
- **[PENDENTE]** Onde entra a opção de saída exigida pela base legal (seção 9).
- **[APROVADO]** A aba "Estratégia comercial" da planilha é apenas apoio, exibida no detalhe da empresa. Não substitui o fluxo acima.

## 5. Registro de envio [APROVADO]

- O clique em "Registrar e abrir WhatsApp" é a confirmação explícita do Fábio.
- O painel grava a ação (Histórico + Base) e **só depois** abre o `wa.me`. Se a gravação falhar, o WhatsApp não abre e o erro é mostrado.
- Um aviso com **Desfazer** fica na tela; a última ação também pode ser desfeita no detalhe da empresa. Desfazer volta o status anterior e grava uma linha "Ação desfeita" no Histórico, sem apagar a original.
- Ações sem mensagem (iniciar negociação, concluir, registrar interação) também gravam no Histórico.

## 6. Fila em lote [APROVADO]

- O Fábio filtra, seleciona empresas no mesmo status e inicia a fila de Mensagem 1 ou Mensagem 2.
- Cada "Próxima" registra aquela empresa e abre a conversa na mesma aba do WhatsApp, reaproveitada.
- Para Mensagem 2, entram só as empresas que o Fábio marcar como "respondeu".
- Empresas com Não contatar ou sem número de WhatsApp são retiradas da fila, com aviso.
- **[APROVADO 14/12/2026]** Até 20 empresas por lote e até 40 Mensagens 1 por dia, para reduzir o risco de bloqueio do número. Mensagens 2 em diante não contam no limite, porque só vão para quem respondeu. O painel avisa ao atingir o limite e não inicia novo lote de Mensagem 1 no mesmo dia. Recomendação (não obrigatória): começar com 20 por dia nas duas primeiras semanas. A Meta não publica limite para o app; rever com o uso.

## 7. Acompanhamento e sem resposta

- **[APROVADO]** Cada ação sugere "Próximo passo" e "Data do próximo contato"; o Fábio pode ajustar. Data vencida = "precisa de novo contato".
- **[APROVADO]** Sem resposta: um único lembrete após 5 a 7 dias (regra da aba Estratégia comercial). O prazo de retorno (coluna AQ) é +1 dia a cada avanço (R23): quando vence, a empresa aparece como atrasada para conferir se respondeu ou reagendar; o botão do lembrete só aparece a partir do 5º dia sem resposta.
- **[PROPOSTA]** Depois do lembrete, sem resposta, a empresa continua no status atual, sem data de próximo contato, e aparece no filtro "Sem resposta após lembrete". Não é criado status novo.
- **[APROVADO 14/12/2026]** Texto do lembrete, conforme a etapa:
  - Saudação enviada ou Aguardando responsável: "Olá, tudo bem? Estou tentando falar com o responsável pela {Empresa}. Este é o melhor contato? Obrigado!"
  - Em prospecção (apresentação sem resposta): "Olá, tudo bem? Só retomando a mensagem que enviei sobre sites e landing pages para a {Empresa}. Se fizer sentido, fico à disposição para conversar sem compromisso. Obrigado!"
  - O Fábio pediu para não incluir a frase de saída nos lembretes. A opção de saída exigida pela D1 continua pendente (P3) e deve ser validada com o advogado.

## 8. Não interessado [APROVADO]

1. Ao escolher "Marcar como não interessado", abre um modal com justificativa pré-preenchida "Cliente não interessado nos serviços.", editável.
2. Confirmar grava a justificativa no Histórico e muda o status para Não interessado.
3. Em seguida, "Enviar agradecimento" registra o envio e abre o WhatsApp com a Mensagem 4 (regra da seção 5).
4. Se o agradecimento não for enviado, status e justificativa continuam valendo.

## 9. Não contatar e LGPD

- **[APROVADO]** Pedido de não contato é respeitado imediatamente e bloqueia novas abordagens.
- **[APROVADO]** Representado pela coluna "Não contatar" (fora dos 8 status). Marcada por botão com confirmação; bloqueia todos os botões de mensagem da empresa e de qualquer outra linha com o mesmo número, em qualquer status; grava no Histórico; desmarcar exige motivo.
- **[APROVADO, D1]** Base legal: legítimo interesse documentado. Cada empresa tem fonte (coluna "Fonte das informações"). Usar o canal comercial público da empresa, não dados pessoais de funcionários. Validação jurídica antes da primeira abordagem real.
- **[APROVADO, D13 adaptada]** Pedido de exclusão: apagar os dados da empresa e do contato, mantendo apenas o número com "Não contatar" para o bloqueio continuar valendo. Prazo de retenção a definir com o advogado.
- Advocacia: respeitar o Código de Ética e o Provimento 205/2021 da OAB.

## 10. Data de prospecção [APROVADO]

- Indica quando a empresa entrou no processo comercial. Diferente de "Data da verificação", "Último contato" e "Data do próximo contato".
- Gravada uma única vez, no registro da primeira Mensagem 1. Nunca muda depois, nem com novo contato ou Desfazer de ações posteriores. Desfazer a própria primeira saudação apaga a data.
- O painel mostra "há X dias no processo".

## 11. Duplicidade

- **[APROVADO]** Mesmo número de WhatsApp em duas empresas: aviso na lista e no cadastro. Nome muito parecido: aviso. O painel nunca junta linhas sozinho.
