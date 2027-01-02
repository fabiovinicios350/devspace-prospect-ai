# Back-end (apps/api)

Node.js 24 + TypeScript com Fastify, Zod e Vitest.

## Como rodar

Na raiz do repositório:

```bash
npm install
cp .env.example .env   # preencha localmente; o .env nunca é versionado
npm run dev            # sobe em http://127.0.0.1:8080, recarrega ao salvar
npm test               # testes Vitest
npm run typecheck      # checagem de tipos
npm run build          # compila para apps/api/dist
```

Antes do primeiro `npm run dev`, prepare o Google Cloud e o `.env` seguindo [docs/SETUP_GOOGLE_CLOUD.md](../../docs/SETUP_GOOGLE_CLOUD.md).

Verificação rápida:
- `GET http://localhost:8080/api/health` responde `{"status":"ok"}` (rota pública).
- `http://localhost:8080` no navegador leva ao login Google e, depois, à tela Empresas (com o build do front feito por `npm run build`).
- `GET /api/me` responde o e-mail da sessão.

## Rotas

| Rota | Acesso | O que faz |
| --- | --- | --- |
| `GET /api/health` | Pública | Serviço de pé, sem dados |
| `GET /auth/google` | Pública | Início do login: redireciona ao Google com `state` e PKCE |
| `GET /auth/google/callback` | Pública | Retorno do Google: valida o ID token e o e-mail permitido, cria a sessão |
| `POST /auth/logout` | Origem do painel | Apaga a sessão |
| `GET /api/me` | Sessão | E-mail da sessão atual |
| `GET /api/empresas` | Sessão | Empresas da Base de leads (`{ total, empresas, linhasIgnoradas }`); cada empresa traz `prazo` (atrasado, hoje ou futuro, calculado no fuso de São Paulo) |
| `GET /api/empresas/:id` | Sessão | Detalhe de uma empresa: dados, histórico (mais recente primeiro), contatos anteriores, estratégia do segmento e princípios da abordagem |
| `POST /api/empresas` | Sessão e origem | Cadastra uma empresa (R38): ID = maior + 1, fim da Base, fórmulas F e G copiadas, Histórico "Empresa cadastrada"; responde 201 `{ id, idRegistro }` |
| `GET /api/empresas/parecidas` | Sessão | `?nome=&numero=`: empresas com o mesmo número ou nome praticamente igual (aviso de duplicidade do cadastro) |
| `PATCH /api/empresas/:id` | Sessão e origem | Edita os dados da empresa (`{ atualizadoEm, alteracoes: { campo: { antes, depois } } }`); grava Base + Histórico "Dados editados" juntos; 409 `CONFLITO` com `detalhes.atual` se a linha mudou desde a leitura |
| `GET /api/historico` | Sessão | Registros do Histórico de Prospecção (`{ total, registros }`) |

Toda rota em `/api` exige sessão, exceto as listadas em `ROTAS_PUBLICAS` (`src/modules/auth/guards.ts`). Requisições que alteram dados (POST, PUT, PATCH, DELETE) só são aceitas com `Origin` igual a `APP_BASE_URL`.

## Estrutura

```
src/
  server.ts            ponto de entrada: lê a configuração e abre a porta
  app.ts               buildApp(deps): monta o Fastify sem abrir a porta (usado nos testes)
  config/env.ts        variáveis de ambiente validadas com Zod
  shared/
    errors.ts          AppError e códigos de erro padronizados
    error-handler.ts   respostas de erro no formato { erro: { codigo, mensagem } }
    logger.ts          logs JSON para o Cloud Logging, sem dados de leads
    datas.ts           datas no fuso de São Paulo
  modules/
    health/            GET /api/health (pública)
    auth/
      google-oidc.ts   login Google (google-auth-library) atrás de uma interface
      session.ts       cookies assinados: sessão de 7 dias e login pendente (state + PKCE)
      guards.ts        sessão obrigatória em /api e verificação de origem
      auth.routes.ts   /auth/google, /auth/google/callback, /auth/logout, /api/me
    sheets/            única camada que toca a Sheets API
      sheets.gateway.ts  chamada à API (conta de serviço), atrás de uma interface
      retry.ts         nova tentativa com espera crescente (429, 5xx, rede)
      colunas.ts       mapa das colunas (Base A a AS, Histórico A a O) e cabeçalho esperado
      planilha.ts      leitura com cache de 5 s, conferência do cabeçalho, gravação Base + Histórico e mensagens de falha
    empresas/          GET /api/empresas, /api/historico e PATCH /api/empresas/:id (edicao.ts); prazo.ts: situação do prazo de retorno
    mensagens/         numero.ts: normalização do Número WhatsApp (55 + DDD + número)
    web/               serve o build do front (apps/web/dist): assets com cache longo, páginas do app recebem o index.html
  test-support/        configuração fictícia e dublês (fora do build)
```

Os testes ficam ao lado do código (`*.test.ts`). Os testes nunca tocam a planilha real: usam o dublê `test-support/sheets-fake.ts`. Os módulos `fluxo` e `indicadores` e o restante de `mensagens` entram nas fases seguintes.

## Leitura da planilha

- Lê os valores como aparecem na planilha (`FORMATTED_VALUE`), pelo ID da linha; o número da linha vai junto para a gravação.
- Antes de mapear, confere o cabeçalho (Base na linha 4, Histórico na linha 1). Se uma coluna mudar de nome ou lugar, a leitura para com `PLANILHA_ESTRUTURA_INVALIDA` dizendo qual coluna conferir.
- Linhas com conteúdo mas sem ID numérico ficam fora do painel e aparecem em `linhasIgnoradas`.
- Falhas: 429, 5xx e quedas de rede têm até 3 novas tentativas (0,5 s, 1 s, 2 s); persistindo, `SERVICO_INDISPONIVEL` (503). 403/404 viram `PLANILHA_SEM_ACESSO` (502), com orientação para conferir o compartilhamento.

## Gravação na planilha

- Uma única chamada `spreadsheets.batchUpdate` por ação: a Base (só as células mudadas e o "Atualizado em") e a linha nova do Histórico entram juntas ou nada entra.
- A linha da Base vem de uma leitura nova (sem cache) feita pelo ID, dentro de uma trava que impede duas gravações cruzadas. A linha do Histórico vai logo depois da última com conteúdo, com ID H-000001 em diante.
- Texto vai como valor de texto (nunca vira fórmula nem número); datas vão como data, no horário de São Paulo. Colunas de fórmula (F, G, Y a AE) e o ID são recusados pela própria camada.
- 429, 5xx ou queda de rede: até 3 novas tentativas (regravar as mesmas células é seguro); persistindo, a resposta diz que nada foi registrado.

Referências: [ARCHITECTURE.md](../../docs/ARCHITECTURE.md), [SPREADSHEET_SCHEMA.md](../../docs/SPREADSHEET_SCHEMA.md) e [BUSINESS_RULES.md](../../docs/BUSINESS_RULES.md).
