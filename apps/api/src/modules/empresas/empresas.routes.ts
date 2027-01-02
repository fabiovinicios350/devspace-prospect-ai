import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { AppError } from '../../shared/errors.js';
import type { Planilha } from '../sheets/planilha.js';
import { contatosAnteriores, historicoDaEmpresa, type DetalheEmpresa } from './detalhe.js';
import { montarEmpresas } from './empresas.service.js';
import { estrategiaDoSegmento } from './estrategia-segmentos.js';

export interface LeituraDeps {
  planilha: Planilha;
  agora: () => number;
}

const parametrosEmpresa = z.object({ id: z.coerce.number().int().positive() });

/** Leitura da planilha. Protegidas pelo guarda de sessão, como toda rota /api. */
export async function leituraRoutes(app: FastifyInstance, { planilha, agora }: LeituraDeps): Promise<void> {
  app.get('/api/empresas', async () => {
    const leitura = await planilha.lerBase();
    const empresas = montarEmpresas(leitura, agora());
    return { total: empresas.length, empresas, linhasIgnoradas: leitura.linhasIgnoradas };
  });

  app.get('/api/empresas/:id', async (request): Promise<DetalheEmpresa> => {
    const { id } = parametrosEmpresa.parse(request.params);
    const [leitura, registros, { estrategias, principios }] = await Promise.all([
      planilha.lerBase(),
      planilha.lerHistorico(),
      planilha.lerEstrategia(),
    ]);
    const empresa = montarEmpresas(leitura, agora()).find((e) => e.id === id);
    if (!empresa) throw new AppError('NAO_ENCONTRADO', 'Empresa não encontrada na planilha.');

    const historico = historicoDaEmpresa(registros, id);
    return {
      empresa,
      historico,
      contatosAnteriores: contatosAnteriores(historico, empresa.contatoAtual),
      estrategia: estrategiaDoSegmento(empresa.segmento, estrategias),
      principios,
    };
  });

  app.get('/api/historico', async () => {
    const registros = await planilha.lerHistorico();
    return { total: registros.length, registros };
  });
}
