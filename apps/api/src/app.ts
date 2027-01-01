import cookie from '@fastify/cookie';
import Fastify, { type FastifyInstance } from 'fastify';
import type { Config } from './config/env.js';
import { authRoutes } from './modules/auth/auth.routes.js';
import { criarGoogleOidc, type GoogleOidc } from './modules/auth/google-oidc.js';
import { registerGuards } from './modules/auth/guards.js';
import { leituraRoutes } from './modules/empresas/empresas.routes.js';
import { healthRoutes } from './modules/health/health.routes.js';
import { criarPlanilha } from './modules/sheets/planilha.js';
import type { OpcoesNovaTentativa } from './modules/sheets/retry.js';
import { criarSheetsGoogle, type SheetsGateway } from './modules/sheets/sheets.gateway.js';
import { registerErrorHandlers } from './shared/error-handler.js';
import { buildLoggerOptions } from './shared/logger.js';

export interface AppDeps {
  config: Config;
  /** Cliente do login Google. Os testes passam um dublê. */
  google?: GoogleOidc;
  /** Acesso à Sheets API. Os testes passam um dublê: nunca tocam a planilha real. */
  sheets?: SheetsGateway;
  /** Ajuste da nova tentativa (os testes usam espera zero). */
  novaTentativa?: OpcoesNovaTentativa;
  /** Relógio em milissegundos. Os testes passam um relógio fixo. */
  agora?: () => number;
}

/**
 * Monta a aplicação sem abrir a porta, para os testes usarem app.inject().
 * Dependências externas (Google, planilha) entram por aqui, para os testes
 * trocarem por dublês.
 */
export function buildApp({
  config,
  google,
  sheets,
  novaTentativa,
  agora = Date.now,
}: AppDeps): FastifyInstance {
  const app = Fastify({
    logger: buildLoggerOptions(config),
    bodyLimit: 100 * 1024,
  });

  registerErrorHandlers(app);
  app.register(cookie, { secret: config.SESSION_SECRET });
  registerGuards(app, config, agora);

  const planilha = criarPlanilha(sheets ?? criarSheetsGoogle(config), {
    log: app.log,
    agora,
    ...(novaTentativa ? { novaTentativa } : {}),
  });

  app.register(healthRoutes, { prefix: '/api' });
  app.register(authRoutes, {
    config,
    google: google ?? criarGoogleOidc(config),
    agora,
  });
  app.register(leituraRoutes, { planilha });

  return app;
}
