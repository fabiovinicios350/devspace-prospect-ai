import type { FastifyInstance } from 'fastify';
import type { Planilha } from '../sheets/planilha.js';
import { montarEmpresas } from './empresas.service.js';

export interface LeituraDeps {
  planilha: Planilha;
  agora: () => number;
}

/** Leitura da planilha. Protegidas pelo guarda de sessão, como toda rota /api. */
export async function leituraRoutes(app: FastifyInstance, { planilha, agora }: LeituraDeps): Promise<void> {
  app.get('/api/empresas', async () => {
    const leitura = await planilha.lerBase();
    const empresas = montarEmpresas(leitura, agora());
    return { total: empresas.length, empresas, linhasIgnoradas: leitura.linhasIgnoradas };
  });

  app.get('/api/historico', async () => {
    const registros = await planilha.lerHistorico();
    return { total: registros.length, registros };
  });
}
