import type { FastifyInstance } from 'fastify';
import type { Empresa, Planilha } from '../sheets/planilha.js';
import { calcularPrazo, type Prazo } from './prazo.js';

export interface LeituraDeps {
  planilha: Planilha;
  agora: () => number;
}

export type EmpresaResposta = Empresa & { prazo: Prazo | null };

/**
 * Leitura da planilha (F1). Protegidas pelo guarda de sessão, como toda rota /api.
 * Na F2 ganham filtros, detalhe e edição.
 */
export async function leituraRoutes(app: FastifyInstance, { planilha, agora }: LeituraDeps): Promise<void> {
  app.get('/api/empresas', async () => {
    const { empresas, linhasIgnoradas } = await planilha.lerBase();
    const momento = agora();
    const comPrazo: EmpresaResposta[] = empresas.map((empresa) => ({
      ...empresa,
      prazo: calcularPrazo(empresa.dataProximoContato, momento),
    }));
    return { total: comPrazo.length, empresas: comPrazo, linhasIgnoradas };
  });

  app.get('/api/historico', async () => {
    const registros = await planilha.lerHistorico();
    return { total: registros.length, registros };
  });
}
