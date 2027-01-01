import Fastify, { type FastifyInstance } from 'fastify';
import type { Config } from './config/env.js';
import { registerErrorHandlers } from './shared/error-handler.js';
import { buildLoggerOptions } from './shared/logger.js';
import { healthRoutes } from './modules/health/health.routes.js';

export interface AppDeps {
  config: Config;
}

/**
 * Monta a aplicação sem abrir a porta, para os testes usarem app.inject().
 * Dependências externas (Google, planilha) entram por aqui nos próximos passos,
 * para que os testes possam trocá-las por dublês.
 */
export function buildApp({ config }: AppDeps): FastifyInstance {
  const app = Fastify({
    logger: buildLoggerOptions(config),
    bodyLimit: 100 * 1024,
  });

  registerErrorHandlers(app);
  app.register(healthRoutes, { prefix: '/api' });

  return app;
}
