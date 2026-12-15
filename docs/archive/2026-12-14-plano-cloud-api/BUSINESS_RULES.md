# Regras de negócio

> **Responsável por:** fluxo comercial, estados e transições, matriz de autonomia da IA, supressão, regras de leads, campanhas, aprovações, follow-ups e LGPD do ponto de vista do negócio.
> **Não cobre:** prompts e schemas da IA (AI_AGENT.md), detalhes de API (INTEGRATIONS.md), tabelas e campos (DATABASE_SCHEMA.md).
>
> Última revisão: 14/12/2026. Marcas: **[APROVADO]** decidido; **[PROPOSTA]** aguardando aprovação; **[PENDENTE]** sem definição.

## 1. Princípios

1. **[APROVADO]** O backend é a autoridade. A IA interpreta, classifica, recomenda e escreve rascunhos; só o backend valida e executa.
2. **[APROVADO]** Pedido de não contato tem prioridade máxima sobre qualquer outra regra.
3. **[APROVADO]** Nenhuma mensagem sai sem passar pelo Policy Gate (ARCHITECTURE.md).
4. **[APROVADO]** A IA interpreta o significado das respostas, não palavras exatas. Os exemplos deste documento não são lista fechada.
5. **[APROVADO]** Disparos indiscriminados são proibidos.

## 2. Fluxo comercial

| Etapa | O que acontece | Quem decide |
| --- | --- | --- |
| 1. Abordagem | Template aprovado pela Meta com saudação: "Bom dia/Boa tarde, tudo bem?" **[APROVADO, D4]** | Campanha agenda; Policy Gate libera |
| 2. Identificação | Pergunta se aquele é o contato comercial ou se há outro responsável. **[PROPOSTA]** Esta mensagem também identifica o remetente (Fábio, DevSpace Web) e oferece a opção de não receber mais mensagens, cumprindo a D1 | Rascunho da IA, aprovação humana |
| 3. Apresentação | Mensagem personalizada sobre os serviços, a partir da mensagem de referência (seção 2.1) | Rascunho da IA, aprovação humana obrigatória |
| 4. Continuidade | Identifica se o contato prefere ligação ou seguir pelo WhatsApp | Rascunho da IA, aprovação humana |
| 5. Encerramento | Agradece cordialmente e deixa os serviços à disposição | Rascunho da IA, aprovação humana |

Texto livre (etapas 2 a 5) só pode ser enviado dentro da janela de 24 horas aberta pela última mensagem do contato. Fora dela, só template.

### 2.1 Mensagem de apresentação de referência [APROVADO]

> Me chamo Fábio Vinicios, sou de Paulínia e trabalho com desenvolvimento de Landing Pages, sites profissionais e aplicativos para empresas que desejam fortalecer sua presença na internet e conquistar mais clientes.
>
> Conheci o [Nome do Negócio] recentemente e resolvi entrar em contato para me apresentar. Desenvolvo projetos totalmente personalizados, pensados de acordo com os objetivos, a identidade e as necessidades de cada empresa.
>
> Se fizer sentido para vocês, ficarei feliz em conversar sem qualquer compromisso para entender o momento da empresa e mostrar algumas ideias que podem agregar ao negócio.

A IA pode personalizar a partir desta base, mas não pode prometer prazos, valores, descontos ou condições.

## 3. Estados da prospecção

**[APROVADO, D8]** O estado mora no **lead (empresa)**. Conversas guardam apenas dados técnicos: janela de 24 h, quem está atendendo (IA ou humano), número usado. Toda transição é registrada com origem (IA, usuário, sistema), motivo e execução de IA relacionada.

### 3.1 Lista de estados

**[APROVADO]** Lista inicial das instruções do projeto, com FALHA_ENVIO removido: falha de envio é status da mensagem, não do lead, e aparece como alerta no painel.

| Estado | Significado |
| --- | --- |
| NOVO | Lead importado, ainda não incluído em abordagem |
| ABORDAGEM_INICIAL | Template de abordagem agendado ou em envio |
| AGUARDANDO_RESPOSTA | Template entregue, sem resposta ainda |
| IDENTIFICACAO_COMERCIAL | Contato respondeu; identificando o responsável comercial |
| APRESENTACAO_PENDENTE | Apresentação aguardando aprovação humana |
| APRESENTACAO_ENVIADA | Apresentação enviada, aguardando reação |
| CONVERSA_COMERCIAL | Conversa em andamento após a apresentação |
| INTERESSADO | Interesse claro: quer ligação ou continuar conversando |
| AGUARDANDO_RETORNO | Pediu para falar depois; follow-up agendado |
| REVISAO_HUMANA | A IA não tem segurança ou a situação não está prevista nas regras |
| ENCERRADO | Sem interesse ou fluxo concluído; encerrado cordialmente |
| NAO_CONTATAR | Pediu para não ser contatado. Terminal |

**[PENDENTE]** Duas questões ficam abertas para a lista final:
- REVISAO_HUMANA e APRESENTACAO_PENDENTE se sobrepõem (as duas significam "esperando uma pessoa"). A alternativa analisada é uma marca "aguardando humano" independente do estado.
- O que fazer com a coluna "status" da planilha: virar estado inicial, campo livre ou ser ignorada.

### 3.2 Transições principais

| De | Para | Gatilho | Quem aplica |
| --- | --- | --- | --- |
| NOVO | ABORDAGEM_INICIAL | Lead incluído em campanha ativa e liberado pelo Policy Gate | Sistema |
| ABORDAGEM_INICIAL | AGUARDANDO_RESPOSTA | Template enviado com sucesso | Sistema |
| AGUARDANDO_RESPOSTA | IDENTIFICACAO_COMERCIAL | Contato respondeu | IA recomenda, backend aplica |
| IDENTIFICACAO_COMERCIAL | IDENTIFICACAO_COMERCIAL | Indicou outro responsável: novo contato registrado no mesmo lead, fluxo continua com ele | IA recomenda, backend aplica |
| IDENTIFICACAO_COMERCIAL | APRESENTACAO_PENDENTE | Contato comercial confirmado | IA recomenda, backend aplica |
| APRESENTACAO_PENDENTE | APRESENTACAO_ENVIADA | Versão aprovada e enviada | Sistema |
| APRESENTACAO_ENVIADA | CONVERSA_COMERCIAL | Respondeu à apresentação | IA recomenda, backend aplica |
| CONVERSA_COMERCIAL | INTERESSADO | Interesse claro | IA recomenda, backend aplica |
| Qualquer ativo | AGUARDANDO_RETORNO | Pediu retorno em outro momento | IA recomenda, backend aplica e cria follow-up |
| AGUARDANDO_RETORNO | Estado anterior | Contato voltou a falar ou follow-up executado | Sistema |
| Qualquer ativo | REVISAO_HUMANA | IA sem segurança, saída inválida ou situação não prevista | Backend |
| Qualquer ativo | ENCERRADO | Falta de interesse | IA recomenda, backend aplica |
| Qualquer | NAO_CONTATAR | Pedido de não contato | IA ou usuário; backend aplica na hora |
| NAO_CONTATAR | Outro | Só por ação do usuário, com motivo registrado | Usuário |

Transição não listada é recusada pelo backend. **[PENDENTE, D14]** O que acontece quando o contato não responde ao template (prazo e quantas tentativas).

## 4. Autonomia da IA

### 4.1 Matriz [APROVADO]

| Categoria | Ações |
| --- | --- |
| Automáticas, quando autorizadas | Interpretar e classificar mensagens; identificar interesse e desinteresse; atualizar informações e estados; responder saudações simples; conduzir etapas operacionais aprovadas; pedir indicação do contato comercial; registrar pedidos de não contato; identificar oportunidades de retorno |
| Exigem aprovação humana | Apresentações comerciais; propostas e negociações; alterações de condições comerciais; compromissos em nome da empresa; ações sensíveis ou não previstas |
| Bloqueadas | Negociar valores sem autorização; assumir compromissos sem aprovação; ignorar pedidos de não contato; enviar mensagens fora das regras; alterar regras comerciais por iniciativa própria |

### 4.2 Modo inicial [APROVADO, D9]

Enquanto os acertos da IA não forem medidos:
- A IA aplica sozinha apenas: classificação, atualização de estado, registro de NAO_CONTATAR e bloqueio de envios.
- **Toda** mensagem de saída, inclusive saudação e pedido de indicação, passa por aprovação humana.
- Ações automáticas de envio são liberadas depois, uma de cada vez, com decisão registrada. O critério de liberação fica em AI_AGENT.md.

## 5. Interpretação de respostas [APROVADO]

| Situação (exemplos, não lista fechada) | Comportamento |
| --- | --- |
| Indica outro responsável | Registrar novo contato no lead e continuar o fluxo |
| Falta de interesse | Encerrar cordialmente |
| Pede retorno depois | Preparar follow-up |
| Pergunta como estamos | Responder naturalmente |
| Pede para não receber mensagens | Bloquear imediatamente |

**[PROPOSTA]** Em caso de dúvida entre não contato e outra intenção, a IA trata como possível não contato: bloqueia envios e manda para revisão humana.

## 6. Não contato e supressão [APROVADO]

Ao identificar um pedido de não contato, o backend, na mesma operação:
1. Muda o lead para NAO_CONTATAR.
2. Inclui o telefone normalizado na lista de supressão, com motivo, data e mensagem de origem.
3. Cancela follow-ups e envios pendentes daquele telefone.
4. Remove o lead de campanhas ativas.

A supressão vale por **telefone**, não por lead: se o número voltar em outra importação, continua bloqueado. Remover alguém da supressão exige ação do usuário com motivo registrado.

## 7. Leads

- **[APROVADO, D1]** Base legal: legítimo interesse documentado. Cada lead registra origem (de onde veio) e data de entrada. O teste de balanceamento fica documentado fora do sistema. Validação jurídica é condição antes da primeira campanha real.
- **[APROVADO]** Origem atual: uma planilha do Google Sheets, importada uma vez para o PostgreSQL, que passa a ser a fonte oficial.
- **[APROVADO]** Remessas futuras geradas pelo Claude só são aceitas com **fonte verificável**: link público de onde vieram nome e telefone (site da empresa, perfil no Google Maps etc.). A importação recusa linhas sem fonte.
- **[APROVADO]** Campos iniciais: empresa, contato, telefone, segmento, cidade, status e observações; mais fonte e data de coleta.
- **[PROPOSTA]** Duplicidade: mesmo telefone normalizado no mesmo tenant é o mesmo contato. A prévia da importação mostra duplicados e deixa o usuário escolher entre ignorar ou atualizar.
- **[PENDENTE, D2]** Critérios para um lead ser elegível para contato (segmento, cidade, dados mínimos).

## 8. Campanhas e envios

- **[APROVADO]** Campanha define critérios de seleção, horários, limites, e pode ser pausada ou cancelada.
- **[APROVADO]** Leads suprimidos ou em NAO_CONTATAR nunca entram em campanha.
- **[PENDENTE, D14]** Horários e dias permitidos, intervalo entre envios e limite diário padrão.
- **[PENDENTE, D5]** Volume esperado.

## 9. Aprovações [APROVADO]

- Cada rascunho é uma versão, com autor (IA ou usuário).
- A aprovação vale para a versão exata. Qualquer edição cria nova versão e invalida a aprovação anterior.
- Rejeição exige motivo. A IA pode receber o motivo para gerar uma nova versão.
- O Policy Gate confere que o conteúdo enviado é idêntico ao aprovado.

## 10. Intervenção humana

- **[PROPOSTA]** Ao assumir uma conversa, o usuário pausa a IA naquela conversa até devolvê-la.
- **[APROVADO, D3]** O número funciona em coexistência com o app. **[PROPOSTA]** Mensagem enviada pelo app no celular conta como intervenção humana e pausa a IA na conversa.

## 11. Follow-ups

- **[APROVADO]** Pedido de retorno gera follow-up agendado. Follow-ups são cancelados por NAO_CONTATAR ou encerramento.
- **[PENDENTE, D14]** Quantos follow-ups, após quanto tempo, e se fora da janela de 24 h usam template.
- **[PENDENTE, D19]** Quando o contato prefere ligação: quem liga, como agenda e se a plataforma registra o resultado.

## 12. Retenção e exclusão (LGPD) [APROVADO, D13]

- Leads sem negócio são anonimizados após um prazo. **[PENDENTE]** O prazo será definido com o advogado.
- Pedido de exclusão apaga os dados do titular e mantém apenas o telefone em hash na supressão, para que o bloqueio continue valendo.

## 13. Pendências deste documento

| Id | Pendência |
| --- | --- |
| — | Lista final de estados (sobreposição REVISAO_HUMANA / APRESENTACAO_PENDENTE) e uso da coluna "status" |
| — | Aprovar as quatro propostas marcadas: identificação com opção de saída na etapa 2, dúvida tratada como não contato, regra de duplicidade, pausa da IA por intervenção humana (incluindo mensagens do app) |
| D2 | Critérios de elegibilidade |
| D5 | Volume esperado |
| D14 | Horários, limites, ausência de resposta e follow-ups |
| D19 | Fluxo de ligação |
| — | Prazo de retenção, com o advogado |
