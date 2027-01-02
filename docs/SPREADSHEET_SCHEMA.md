# Estrutura da planilha

> **Responsável por:** abas, colunas, formatos, o que o painel lê e grava, regras de gravação e efeitos nas abas de fórmulas.
> **Não cobre:** quando cada ação acontece (BUSINESS_RULES.md), autenticação e limites da API (INTEGRATIONS.md).
>
> Última revisão: 14/12/2026. Substitui DATABASE_SCHEMA.md (arquivado): no MVP não há banco de dados; a planilha é a fonte oficial.

Planilha: "Prospecção DevSpace Web – Paulínia, Sumaré e região (dez/2026)". O ID da planilha fica em variável de ambiente, nunca no código.

## 1. Abas

| Aba | Papel | Painel |
| --- | --- | --- |
| Base de leads | Situação atual de cada empresa (uma linha por empresa) | Lê e grava |
| Histórico de Prospecção | Nova. Uma linha por ação, só inclusão | Lê e acrescenta |
| Dashboard comercial | Indicadores por fórmula | Não usa; fórmulas ajustadas aos novos status |
| Prioridade de prospecção | Empresas com pontuação ≥ 60 | Não usa; inspira a visualização "Começar por aqui" |
| Oportunidades por segmento | Contagens por segmento | Não usa |
| Estratégia comercial | Abordagem por segmento | Lê, para mostrar como apoio no detalhe |
| Metodologia e fontes | Documentação da análise | Não usa |

## 2. Base de leads

Cabeçalho na linha 4; dados a partir da linha 5. Linhas 1 e 2 são título e instruções. Em 14/12/2026: 115 empresas (linhas 5 a 119), todas "Não contatado".

### 2.1 Colunas existentes usadas pelo painel

| Col. | Nome | Painel | Observação |
| --- | --- | --- | --- |
| A | ID | Lê; gera o próximo número ao cadastrar | Identificador único, numérico. Nunca reutilizado |
| B | Empresa | Lê e grava | |
| C | Status | Lê e grava | Lista suspensa trocada para os 8 status (BUSINESS_RULES.md) |
| D | Último contato | Grava | Data da última ação |
| E | Próxima ação | Grava | Próximo passo |
| F, G | Pontuação, Classificação | Só leitura (fórmulas) | Prioridade e ordenação |
| H, I | Segmento, Grupo de segmento | Lê e grava | Filtros |
| J, K, L | Cidade, Bairro, Endereço | Lê e grava | Filtros |
| M | Telefone | Lê e grava | Exibição; cerca de 38 de 115 são fixos |
| N | WhatsApp | Só leitura | Texto livre da análise; não monta link |
| O a R | Site, Instagram, Facebook, Google Maps | Lê; Site, Instagram e Google Maps gravados no cadastro (R38) | Links no detalhe |
| S a X | Presença digital, Oportunidade, Solução, Solução recomendada, Justificativa, Benefício | Só leitura | Bloco "Análise" do detalhe |
| Y a AE | Critérios e pontos | Não usa | Base das fórmulas de pontuação |
| AF, AG, AH | Evidências, Nota Google, Nº avaliações | Só leitura | Detalhe |
| AI | Fonte das informações | Lê e grava | Base legal; obrigatória ao cadastrar |
| AJ | Data da verificação | Só leitura | Data da análise, não da prospecção |
| AK | Lote | Lê; gravado no cadastro (R38) | Filtro |
| AL | Anotações da prospecção | Lê e grava | Observações atuais |

### 2.2 Colunas novas (acrescentadas ao final, sem mover as existentes)

| Col. | Nome | Formato | Regra |
| --- | --- | --- | --- |
| AM | Número WhatsApp | Texto, só dígitos, 55 + DDD + número | Usado no link. Vazio = botões de mensagem desativados |
| AN | Contato atual | Texto | Pessoa com quem se fala; anteriores ficam no Histórico |
| AO | Data de prospecção | Data | Gravada uma vez, na primeira Mensagem 1 |
| AP | Última ação | Texto | Resumo da última linha do Histórico |
| AQ | Data do próximo contato | Data | Prazo de retorno (R23): preenchido com +1 dia a cada avanço; vencido = atrasada na aba Em andamento |
| AR | Não contatar | "Sim" ou vazio | Bloqueia mensagens em qualquer status |
| AS | Atualizado em | Data e hora | Técnica; controle de edição simultânea |

**Preenchimento inicial de AM (uma vez, conferido pelo Fábio):** número escrito na coluna N, quando houver (cerca de 22 linhas); senão, coluna M quando for celular; senão, vazio. Número fixo também pode ter WhatsApp Business, então o Fábio pode preencher manualmente.

Último contato (D) e Última ação (AP) repetem o Histórico de propósito, para a planilha ser legível sozinha. O painel grava os três juntos.

## 3. Histórico de Prospecção (aba nova)

Cabeçalho na linha 1. Só inclusão: o painel nunca edita nem apaga linhas.

| Col. | Nome | Exemplo |
| --- | --- | --- |
| A | ID do registro | H-000318 |
| B | Data e hora | 14/12/2026 14:10 |
| C | ID da empresa | 42 |
| D | Empresa | Empresa Exemplo |
| E | Tipo de ação | ver lista abaixo |
| F | Mensagem utilizada | Texto exato registrado |
| G | Status anterior | Saudação enviada |
| H | Novo status | Aguardando responsável |
| I | Contato | Maria |
| J | Telefone utilizado | 5519999999999 |
| K | Observações ou justificativa | Cliente não interessado nos serviços. |
| L | Próxima etapa | Verificar se indicou o responsável |
| M | Data do próximo contato | 17/12/2026 |
| N | Envio registrado | Sim, ou vazio quando não há mensagem |
| O | Registro desfeito | ID do registro revertido, só em "Ação desfeita" |

Tipos de ação: Saudação enviada, Responsável solicitado, Responsável confirmado, Novo contato informado, Apresentação enviada, Lembrete enviado, Interação registrada, Negociação iniciada, Cliente conquistado, Futuro cliente, Contato retomado, Não interessado, Agradecimento enviado, Reaberto, Não contatar marcado, Não contatar removido, Dados editados, Empresa cadastrada, Ação desfeita.

## 4. Regras de gravação

1. O painel localiza a linha sempre pelo ID, nunca pela posição.
2. Antes de gravar, relê a linha e compara "Atualizado em". Se mudou desde a leitura, mostra a diferença e não sobrescreve.
3. Uma ação grava Histórico e Base na mesma chamada `batchUpdate`. Se falhar, nada é dado como registrado.
4. Colunas de fórmula (F, G e Y a AE) nunca são gravadas pelo painel.
5. O painel não ordena, não insere no meio e não apaga linhas. Empresa nova entra no fim, com ID = maior ID + 1, e as fórmulas F e G são copiadas da linha anterior.
6. Telefones são gravados como texto.
7. Todo texto é gravado como valor de texto (R37): nunca vira fórmula, mesmo começando com `=`, `+`, `-` ou `@`. Datas são gravadas como data no horário de São Paulo.
8. "Atualizado em" (AS) é gravado a cada gravação do painel. Edições feitas direto na planilha não o atualizam; por isso o painel também compara os valores dos campos que vai gravar.

## 5. Ajustes necessários nas abas de fórmulas

- **Dashboard comercial:** os COUNTIF usam os nomes de status antigos e o intervalo fixo C5:C119. Trocar para os 8 status novos e usar intervalo aberto (C5:C) para incluir empresas novas.
- **Prioridade de prospecção:** referencia linhas fixas da Base (C5, C6...). Funciona enquanto a Base não for reordenada; o painel não reordena. Recomendação: o Fábio também não ordenar a Base manualmente (usar filtro).
- **Status antigos → novos:** Não contatado → Não abordado. Os demais valores antigos não têm empresas hoje.

## 6. Pendências

- Nenhuma. Em 14/12/2026, com autorização do Fábio, foram aplicadas na planilha as seções 2.2, 3 e 5: colunas AM a AS com formatos e validação (Não contatar = "Sim"), lista suspensa com os 8 status e as 115 empresas migradas para "Não abordado", cores dos status atualizadas nas três abas, aba "Histórico de Prospecção" criada, fórmulas do Dashboard com os novos status e intervalos abertos (C5:C), filtro da Base estendido até AS.
- Número WhatsApp (AM) preenchido uma vez: 86 empresas com número, 29 vazias (só telefone fixo ou WhatsApp não confirmado). Conferido pelo Fábio em 14/12/2026.
