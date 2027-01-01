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

Verificação rápida: `GET http://127.0.0.1:8080/api/health` responde `{"status":"ok"}`.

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
```

Os testes ficam ao lado do código (`*.test.ts`). Os módulos `auth` e `sheets` entram nos próximos passos; `empresas`, `fluxo`, `mensagens` e `indicadores`, nas fases seguintes.

Referências: [ARCHITECTURE.md](../../docs/ARCHITECTURE.md), [SPREADSHEET_SCHEMA.md](../../docs/SPREADSHEET_SCHEMA.md) e [BUSINESS_RULES.md](../../docs/BUSINESS_RULES.md).
