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
- `http://localhost:8080/auth/google` no navegador faz o login e termina em `/api/me` com o seu e-mail.

## Rotas

| Rota | Acesso | O que faz |
| --- | --- | --- |
| `GET /api/health` | Pública | Serviço de pé, sem dados |
| `GET /auth/google` | Pública | Início do login: redireciona ao Google com `state` e PKCE |
| `GET /auth/google/callback` | Pública | Retorno do Google: valida o ID token e o e-mail permitido, cria a sessão |
| `POST /auth/logout` | Origem do painel | Apaga a sessão |
| `GET /api/me` | Sessão | E-mail da sessão atual |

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
  modules/
    health/            GET /api/health (pública)
    auth/
      google-oidc.ts   login Google (google-auth-library) atrás de uma interface
      session.ts       cookies assinados: sessão de 7 dias e login pendente (state + PKCE)
      guards.ts        sessão obrigatória em /api e verificação de origem
      auth.routes.ts   /auth/google, /auth/google/callback, /auth/logout, /api/me
  test-support/        configuração fictícia e dublês (fora do build)
```

Os testes ficam ao lado do código (`*.test.ts`). O módulo `sheets` entra no próximo passo; `empresas`, `fluxo`, `mensagens` e `indicadores`, nas fases seguintes.

Referências: [ARCHITECTURE.md](../../docs/ARCHITECTURE.md), [SPREADSHEET_SCHEMA.md](../../docs/SPREADSHEET_SCHEMA.md) e [BUSINESS_RULES.md](../../docs/BUSINESS_RULES.md).
