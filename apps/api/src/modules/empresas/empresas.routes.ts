import type { FastifyInstance } from 'fastify';
import type { Planilha } from '../sheets/planilha.js';

export interface LeituraDeps {
  planilha: Planilha;
}

/**
 * Leitura da planilha (F1). Protegidas pelo guarda de sessão, como toda rota /api.
 * Na F2 ganham filtros, detalhe e edição.
 */
export async function leituraRoutes(app: FastifyInstance, { planilha }: LeituraDeps): Promise<void> {
  app.get('/api/empresas', async () => {
    const { empresas, linhasIgnoradas } = await planilha.lerBase();
    return { total: empresas.length, empresas, linhasIgnoradas };
  });

  app.get('/api/historico', async () => {
    const registros = await planilha.lerHistorico();
    return { total: registros.length, registros };
  });
}
