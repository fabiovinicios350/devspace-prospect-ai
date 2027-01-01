import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { buildApp } from '../../app.js';
import { configDeTeste } from '../../test-support/config.js';
import { GoogleFake } from '../../test-support/google-fake.js';
import { entrar } from '../../test-support/sessao.js';
import { erroHttp, linhaBase, linhaHistorico, SheetsFake } from '../../test-support/sheets-fake.js';

let app: FastifyInstance;
let sheets: SheetsFake;

beforeEach(() => {
  sheets = new SheetsFake();
  app = buildApp({
    config: configDeTeste(),
    google: new GoogleFake(),
    sheets,
    novaTentativa: { dormir: async () => {} },
  });
});

afterEach(async () => {
  await app.close();
});

describe('GET /api/empresas', () => {
  it('sem sessão: 401 e a planilha nem é lida', async () => {
    const resposta = await app.inject({ method: 'GET', url: '/api/empresas' });
    expect(resposta.statusCode).toBe(401);
    expect(sheets.chamadas).toBe(0);
  });

  it('com sessão: devolve as empresas lidas da Base', async () => {
    sheets.base.push(
      linhaBase({ id: '1', empresa: 'Empresa Fictícia', status: 'Não abordado' }),
      linhaBase({ empresa: 'Sem ID' }),
    );
    const cookie = await entrar(app);
    const resposta = await app.inject({ method: 'GET', url: '/api/empresas', headers: { cookie } });

    expect(resposta.statusCode).toBe(200);
    const corpo = resposta.json();
    expect(corpo.total).toBe(1);
    expect(corpo.empresas[0]).toMatchObject({ id: 1, linha: 5, empresa: 'Empresa Fictícia' });
    expect(corpo.linhasIgnoradas).toEqual([6]);
  });

  it('planilha sem compartilhamento: 502 com orientação', async () => {
    sheets.falhas.push(erroHttp(403));
    const cookie = await entrar(app);
    const resposta = await app.inject({ method: 'GET', url: '/api/empresas', headers: { cookie } });
    expect(resposta.statusCode).toBe(502);
    expect(resposta.json().erro.codigo).toBe('PLANILHA_SEM_ACESSO');
  });

  it('Sheets fora do ar depois das novas tentativas: 503', async () => {
    sheets.falhas.push(erroHttp(500), erroHttp(500), erroHttp(500), erroHttp(500));
    const cookie = await entrar(app);
    const resposta = await app.inject({ method: 'GET', url: '/api/empresas', headers: { cookie } });
    expect(resposta.statusCode).toBe(503);
    expect(resposta.json().erro).toEqual({
      codigo: 'SERVICO_INDISPONIVEL',
      mensagem: 'A planilha não respondeu. Tente de novo em instantes.',
    });
  });

  it('cabeçalho alterado: 502 de estrutura inválida', async () => {
    sheets.base = [['ID', 'Nome']];
    const cookie = await entrar(app);
    const resposta = await app.inject({ method: 'GET', url: '/api/empresas', headers: { cookie } });
    expect(resposta.statusCode).toBe(502);
    expect(resposta.json().erro.codigo).toBe('PLANILHA_ESTRUTURA_INVALIDA');
  });
});

describe('GET /api/historico', () => {
  it('sem sessão: 401', async () => {
    const resposta = await app.inject({ method: 'GET', url: '/api/historico' });
    expect(resposta.statusCode).toBe(401);
  });

  it('com sessão: devolve os registros', async () => {
    sheets.historico.push(linhaHistorico({ idRegistro: 'R-1', idEmpresa: '1', tipoAcao: 'Saudação enviada' }));
    const cookie = await entrar(app);
    const resposta = await app.inject({ method: 'GET', url: '/api/historico', headers: { cookie } });
    expect(resposta.statusCode).toBe(200);
    expect(resposta.json()).toMatchObject({ total: 1, registros: [{ idRegistro: 'R-1', idEmpresa: 1 }] });
  });
});
