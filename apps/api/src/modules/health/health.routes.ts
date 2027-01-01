import type { FastifyInstance } from 'fastify';

/**
 * Verificação de saúde. Rota pública: não lê a planilha e não devolve nenhum dado,
 * só confirma que o serviço está de pé.
 */
export async function healthRoutes(app: FastifyInstance): Promise<void> {
  app.get('/health', async () => ({ status: 'ok' }));
}
