import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { FastifyBaseLogger } from 'fastify';
import { AppError } from '../../shared/errors.js';
import {
  cabecalhoBase,
  cabecalhoHistorico,
  erroHttp,
  linhaBase,
  linhaHistorico,
  SheetsFake,
} from '../../test-support/sheets-fake.js';
import { converterBase, converterHistorico, criarPlanilha, traduzirFalha } from './planilha.js';

function logFalso() {
  const log = {
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
    debug: vi.fn(),
    trace: vi.fn(),
    fatal: vi.fn(),
    silent: vi.fn(),
    level: 'info',
    child: () => log,
  };
  return log;
}

describe('converterBase', () => {
  it('mapeia as colunas A a AS e guarda o número da linha na planilha', () => {
    const { empresas, linhasIgnoradas } = converterBase([
      cabecalhoBase(),
      linhaBase({
        id: '1',
        empresa: 'Padaria Fictícia',
        status: 'Não abordado',
        pontuacao: '85',
        numeroWhatsapp: '5511900000000',
        naoContatar: 'Não',
        atualizadoEm: '01/01/2027 10:00:00',
      }),
      linhaBase({ id: '2', empresa: 'Oficina Exemplo', pontuacao: '72,5', naoContatar: 'Sim' }),
    ]);

    expect(linhasIgnoradas).toEqual([]);
    expect(empresas).toHaveLength(2);
    expect(empresas[0]).toMatchObject({
      linha: 5,
      id: 1,
      empresa: 'Padaria Fictícia',
      status: 'Não abordado',
      pontuacao: 85,
      numeroWhatsapp: '5511900000000',
      naoContatar: false,
      atualizadoEm: '01/01/2027 10:00:00',
    });
    expect(empresas[1]).toMatchObject({ linha: 6, id: 2, pontuacao: 72.5, naoContatar: true });
  });

  it('pula linhas vazias e lista as que têm conteúdo sem ID válido', () => {
    const { empresas, linhasIgnoradas } = converterBase([
      cabecalhoBase(),
      linhaBase({ id: '1', empresa: 'A' }),
      linhaBase({}),
      linhaBase({ id: 'abc', empresa: 'Sem ID' }),
      linhaBase({ empresa: 'Também sem ID' }),
      linhaBase({ id: '4', empresa: 'D' }),
    ]);
    expect(empresas.map((e) => e.id)).toEqual([1, 4]);
    expect(empresas.map((e) => e.linha)).toEqual([5, 9]);
    expect(linhasIgnoradas).toEqual([7, 8]);
  });

  it('aceita linhas mais curtas (a API omite células vazias no fim)', () => {
    const { empresas } = converterBase([cabecalhoBase(), ['3', 'Curta', 'Em prospecção']]);
    expect(empresas[0]).toMatchObject({ id: 3, status: 'Em prospecção', atualizadoEm: '', pontuacao: null });
  });

  it('interpreta pontuação em formato brasileiro', () => {
    const pontos = ['1.234,5', '85.5', '', 'x'].map(
      (p) => converterBase([cabecalhoBase(), linhaBase({ id: '1', pontuacao: p })]).empresas[0]?.pontuacao,
    );
    expect(pontos).toEqual([1234.5, 85.5, null, null]);
  });

  it('ignora espaços e quebras de linha extras no cabeçalho', () => {
    const cabecalho = cabecalhoBase().map((c) => (c === 'Número WhatsApp' ? ' Número\nWhatsApp ' : c));
    expect(() => converterBase([cabecalho])).not.toThrow();
  });

  it('para com erro claro quando uma coluna muda, dizendo qual', () => {
    const cabecalho = cabecalhoBase().map((c) => (c === 'Status' ? 'Situação' : c));
    try {
      converterBase([cabecalho]);
      expect.unreachable();
    } catch (erro) {
      expect(erro).toBeInstanceOf(AppError);
      expect((erro as AppError).codigo).toBe('PLANILHA_ESTRUTURA_INVALIDA');
      expect((erro as AppError).message).toContain('linha 4');
      expect((erro as AppError).message).toContain('C ("Status")');
    }
  });

  it('planilha vazia (sem cabeçalho) também é estrutura inválida', () => {
    expect(() => converterBase([])).toThrow(AppError);
  });
});

describe('converterHistorico', () => {
  it('mapeia A a O, pulando linhas sem ID do registro', () => {
    const registros = converterHistorico([
      cabecalhoHistorico(),
      linhaHistorico({
        idRegistro: 'R-1',
        idEmpresa: '7',
        tipoAcao: 'Saudação enviada',
        envioRegistrado: 'Sim',
      }),
      linhaHistorico({}),
      linhaHistorico({ idRegistro: 'R-2', idEmpresa: '' }),
    ]);
    expect(registros).toHaveLength(2);
    expect(registros[0]).toMatchObject({
      linha: 2,
      idRegistro: 'R-1',
      idEmpresa: 7,
      tipoAcao: 'Saudação enviada',
      envioRegistrado: true,
    });
    expect(registros[1]).toMatchObject({ linha: 4, idEmpresa: null, envioRegistrado: false });
  });
});

describe('traduzirFalha', () => {
  it('403 e 404: planilha sem acesso (conferir compartilhamento)', () => {
    for (const status of [403, 404]) {
      const falha = traduzirFalha(erroHttp(status));
      expect(falha.codigo).toBe('PLANILHA_SEM_ACESSO');
      expect(falha.message).toContain('compartilhada com a conta de serviço');
    }
  });

  it('429 e 5xx: serviço indisponível, com convite para tentar de novo', () => {
    for (const status of [429, 500, 503]) {
      expect(traduzirFalha(erroHttp(status)).codigo).toBe('SERVICO_INDISPONIVEL');
    }
  });

  it('outros erros viram erro interno; AppError passa como está', () => {
    expect(traduzirFalha(new Error('x')).codigo).toBe('ERRO_INTERNO');
    const propria = new AppError('PLANILHA_ESTRUTURA_INVALIDA', 'x');
    expect(traduzirFalha(propria)).toBe(propria);
  });
});

describe('criarPlanilha', () => {
  let sheets: SheetsFake;
  let agora: number;
  let log: ReturnType<typeof logFalso>;

  beforeEach(() => {
    sheets = new SheetsFake();
    sheets.base.push(linhaBase({ id: '1', empresa: 'A' }));
    agora = 0;
    log = logFalso();
  });

  function planilha() {
    return criarPlanilha(sheets, {
      log: log as unknown as FastifyBaseLogger,
      agora: () => agora,
      novaTentativa: { dormir: async () => {} },
    });
  }

  it('reaproveita a leitura por 5 segundos e relê depois', async () => {
    const p = planilha();
    await p.lerBase();
    agora = 4_999;
    await p.lerBase();
    expect(sheets.chamadas).toBe(1);
    agora = 5_000;
    await p.lerBase();
    expect(sheets.chamadas).toBe(2);
  });

  it('leituras simultâneas fazem uma chamada só', async () => {
    const p = planilha();
    await Promise.all([p.lerBase(), p.lerBase(), p.lerBase()]);
    expect(sheets.chamadas).toBe(1);
  });

  it('Base e Histórico têm cache separado', async () => {
    const p = planilha();
    await p.lerBase();
    await p.lerHistorico();
    expect(sheets.chamadas).toBe(2);
  });

  it('se recupera de falha temporária com nova tentativa', async () => {
    sheets.falhas.push(erroHttp(503), erroHttp(429));
    const { empresas } = await planilha().lerBase();
    expect(empresas).toHaveLength(1);
    expect(sheets.chamadas).toBe(3);
    expect(log.warn).toHaveBeenCalledTimes(2);
  });

  it('falha persistente vira SERVICO_INDISPONIVEL e não fica no cache', async () => {
    sheets.falhas.push(erroHttp(503), erroHttp(503), erroHttp(503), erroHttp(503));
    const p = planilha();
    await expect(p.lerBase()).rejects.toMatchObject({ codigo: 'SERVICO_INDISPONIVEL' });
    expect(sheets.chamadas).toBe(4);

    const { empresas } = await p.lerBase();
    expect(empresas).toHaveLength(1);
  });

  it('403 vira PLANILHA_SEM_ACESSO sem nova tentativa', async () => {
    sheets.falhas.push(erroHttp(403));
    await expect(planilha().lerBase()).rejects.toMatchObject({ codigo: 'PLANILHA_SEM_ACESSO' });
    expect(sheets.chamadas).toBe(1);
  });

  it('os logs não levam dados das empresas', async () => {
    sheets.base.push(linhaBase({ empresa: 'Nome Sigiloso', numeroWhatsapp: '5511988887777' }));
    await planilha().lerBase();
    const tudo = JSON.stringify([log.warn.mock.calls, log.error.mock.calls, log.info.mock.calls]);
    expect(tudo).toContain('"linhas":[6]');
    expect(tudo).not.toContain('Nome Sigiloso');
    expect(tudo).not.toContain('5511988887777');
  });
});
