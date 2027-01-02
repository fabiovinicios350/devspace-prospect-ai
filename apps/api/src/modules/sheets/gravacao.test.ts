import type { FastifyBaseLogger } from 'fastify';
import { describe, expect, it, vi } from 'vitest';
import { erroHttp, linhaBase, linhaHistorico, SheetsFake } from '../../test-support/sheets-fake.js';
import { AppError } from '../../shared/errors.js';
import { criarPlanilha, proximoIdRegistro } from './planilha.js';
import { paraCelula } from './sheets.gateway.js';

const log = { info: vi.fn(), warn: vi.fn(), error: vi.fn() } as unknown as FastifyBaseLogger;

function montar(sheets: SheetsFake) {
  return criarPlanilha(sheets, { log, novaTentativa: { dormir: async () => {} } });
}

describe('paraCelula', () => {
  it('texto vai sempre como texto: fórmula e telefone não são interpretados', () => {
    expect(paraCelula({ texto: '=IMPORTXML("x")' })).toEqual({ userEnteredValue: { stringValue: '=IMPORTXML("x")' } });
    expect(paraCelula({ texto: '5519999998888' })).toEqual({ userEnteredValue: { stringValue: '5519999998888' } });
  });

  it('texto vazio limpa a célula; data e número vão como número', () => {
    expect(paraCelula({ texto: '' })).toEqual({});
    expect(paraCelula({ data: 46389.5 })).toEqual({ userEnteredValue: { numberValue: 46389.5 } });
    expect(paraCelula({ numero: 7 })).toEqual({ userEnteredValue: { numberValue: 7 } });
  });
});

describe('proximoIdRegistro', () => {
  it('maior número + 1, com seis dígitos', () => {
    expect(proximoIdRegistro([])).toBe('H-000001');
    const registros = ['H-000007', 'H-000002', 'outro'].map((idRegistro, i) => ({
      idRegistro,
      linha: i + 2,
    })) as Parameters<typeof proximoIdRegistro>[0];
    expect(proximoIdRegistro(registros)).toBe('H-000008');
  });
});

describe('Planilha.registrar', () => {
  it('grava Base e Histórico numa única chamada, com a linha nova no fim do Histórico', async () => {
    const sheets = new SheetsFake();
    sheets.base.push(linhaBase({ id: '1', empresa: 'A' }));
    sheets.historico.push(linhaHistorico({ idRegistro: 'H-000004', idEmpresa: '1' }));
    const planilha = montar(sheets);

    const { idRegistro } = await planilha.registrar({
      base: { linha: 5, campos: { cidade: { texto: 'Cidade Nova' } } },
      historico: { tipoAcao: { texto: 'Dados editados' }, idEmpresa: { numero: 1 } },
    });

    expect(idRegistro).toBe('H-000005');
    expect(sheets.gravacoes).toHaveLength(1);
    const [cidade, historico] = sheets.gravacoes[0] ?? [];
    expect(cidade).toMatchObject({ aba: 'Base de leads', linha: 5, coluna: 9 });
    expect(historico).toMatchObject({ aba: 'Histórico de Prospecção', linha: 3, coluna: 0 });
    expect(historico?.valores).toHaveLength(15);
    expect(sheets.historico[2]?.[0]).toBe('H-000005');
  });

  it('nunca grava colunas de fórmula nem o ID', async () => {
    const sheets = new SheetsFake();
    const planilha = montar(sheets);
    for (const campos of [{ pontuacao: { texto: '99' } }, { classificacao: { texto: 'Alta' } }, { id: { numero: 9 } }]) {
      await expect(planilha.registrar({ base: { linha: 5, campos }, historico: {} })).rejects.toBeInstanceOf(AppError);
    }
    expect(sheets.gravacoes).toHaveLength(0);
  });

  it('falha temporária: tenta de novo; persistindo, avisa que nada foi registrado', async () => {
    const sheets = new SheetsFake();
    const planilha = montar(sheets);
    sheets.falhasGravacao.push(erroHttp(503));
    await planilha.registrar({ base: { linha: 5, campos: {} }, historico: {} });
    expect(sheets.gravacoes).toHaveLength(1);

    sheets.falhasGravacao.push(erroHttp(500), erroHttp(500), erroHttp(500), erroHttp(500));
    const erro = await planilha.registrar({ base: { linha: 5, campos: {} }, historico: {} }).catch((e: unknown) => e);
    expect(erro).toMatchObject({ codigo: 'SERVICO_INDISPONIVEL' });
    expect((erro as Error).message).toContain('nada foi registrado');
  });

  it('depois de gravar, a próxima leitura vem da planilha (sem cache)', async () => {
    const sheets = new SheetsFake();
    sheets.base.push(linhaBase({ id: '1', empresa: 'A' }));
    const planilha = montar(sheets);
    await planilha.lerBase();
    await planilha.registrar({ base: { linha: 5, campos: { empresa: { texto: 'B' } } }, historico: {} });
    const leitura = await planilha.lerBase();
    expect(leitura.empresas[0]?.empresa).toBe('B');
  });

  it('exclusivo: tarefas rodam uma de cada vez, mesmo se uma falhar', async () => {
    const planilha = montar(new SheetsFake());
    const ordem: string[] = [];
    const lenta = planilha.exclusivo(async () => {
      await new Promise((r) => setTimeout(r, 10));
      ordem.push('primeira');
      throw new Error('x');
    });
    const segunda = planilha.exclusivo(async () => ordem.push('segunda'));
    await expect(lenta).rejects.toThrow('x');
    await segunda;
    expect(ordem).toEqual(['primeira', 'segunda']);
  });
});
