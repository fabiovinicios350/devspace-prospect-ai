import cookie from '@fastify/cookie';
import Fastify, { type FastifyInstance } from 'fastify';
import type { Config } from './config/env.js';
import { authRoutes } from './modules/auth/auth.routes.js';
import { criarGoogleOidc, type GoogleOidc } from './modules/auth/google-oidc.js';
import { registerGuards } from './modules/auth/guards.js';
import { healthRoutes } from './modules/health/health.routes.js';
import { registerErrorHandlers } from './shared/error-handler.js';
import { buildLoggerOptions } from './shared/logger.js';

export interface AppDeps {
  config: Config;
  /** Cliente do login Google. Os testes passam um dublê. */
  google?: GoogleOidc;
  /** Relógio em milissegundos. Os testes passam um relógio fixo. */
  agora?: () => number;
}

/**
 * Monta a aplicação sem abrir a porta, para os testes usarem app.inject().
 * Dependências externas (Google, planilha) entram por aqui, para os testes
 * trocarem por dublês.
 */
export function buildApp({ config, google, agora = Date.now }: AppDeps): FastifyInstance {
  const app = Fastify({
    logger: buildLoggerOptions(config),
    bodyLimit: 100 * 1024,
  });

  registerErrorHandlers(app);
  app.register(cookie, { secret: config.SESSION_SECRET });
  registerGuards(app, config, agora);

  app.register(healthRoutes, { prefix: '/api' });
  app.register(authRoutes, {
    config,
    google: google ?? criarGoogleOidc(config),
    agora,
  });

  return app;
}
