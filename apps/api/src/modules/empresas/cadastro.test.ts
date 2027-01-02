import type { FastifyInstance } from 'fastify';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../../app.js';
import { configDeTeste } from '../../test-support/config.js';
import { GoogleFake } from '../../test-support/google-fake.js';
import { entrar } from '../../test-support/sessao.js';
import { erroHttp, linhaBase, linhaHistorico, SheetsFake } from '../../test-support/sheets-fake.js';
import { procurarParecidas } from './duplicidade.js';

const ORIGEM = 'http://localhost:8080';
const AGORA = Date.UTC(2027, 0, 2, 17, 30); // 02/01/2027 14:30 em São Paulo

let app: FastifyInstance;
let sheets: SheetsFake;
let cookie: string;

beforeEach(async () => {
  sheets = new SheetsFake();
  sheets.base.push(
    linhaBase({ id: '3', empresa: 'Oficina Exemplo Ltda', numeroWhatsapp: '5519999990000', pontuacao: '0', classificacao: 'Baixa' }),
    linhaBase({ id: '12', empresa: 'Padaria Fictícia', pontuacao: '45', classificacao: 'Média' }),
  );
  sheets.historico.push(linhaHistorico({ idRegistro: 'H-000009', idEmpresa: '3' }));
  app = buildApp({
    config: configDeTeste(),
    google: new GoogleFake(),
    sheets,
    novaTentativa: { dormir: async () => {} },
    agora: () => AGORA,
  });
  cookie = await entrar(app);
});

afterEach(async () => {
  await app.close();
});

const cadastrar = (payload: Record<string, string>) =>
  app.inject({ method: 'POST', url: '/api/empresas', headers: { cookie, origin: ORIGEM }, payload });

describe('POST /api/empresas', () => {
  it('entra no fim da Base com ID = maior + 1, status Não abordado e linha "Empresa cadastrada"', async () => {
    const resposta = await cadastrar({
      empresa: ' Auto Center  Exemplo ',
      fonte: 'Google Maps',
      numeroWhatsapp: '(19) 98888-7777',
      cidade: 'Cidade Exemplo',
      site: 'https://exemplo.com.br',
      lote: 'Lote 2',
    });
    expect(resposta.statusCode).toBe(201);
    expect(resposta.json()).toEqual({ id: 13, idRegistro: 'H-000010' });

    const nova = sheets.base[3] ?? []; // linha 7 da planilha (cabeçalho na 4)
    expect(nova[0]).toBe('13');
    expect(nova[1]).toBe('Auto Center Exemplo');
    expect(nova[2]).toBe('Não abordado');
    expect(nova[38]).toBe('5519988887777');
    expect(nova[14]).toBe('https://exemplo.com.br');
    expect(nova[36]).toBe('Lote 2');
    expect(nova[44]).toBe('02/01/2027 14:30');

    // Uma chamada: Base, Histórico, formato da linha anterior e fórmulas F e G copiadas.
    expect(sheets.gravacoes).toHaveLength(1);
    expect(sheets.copias[0]).toEqual([
      { aba: 'Base de leads', deLinha: 6, paraLinha: 7, colunas: [0, 44], colar: 'formato' },
      { aba: 'Base de leads', deLinha: 6, paraLinha: 7, colunas: [5, 5], colar: 'formulas' },
      { aba: 'Base de leads', deLinha: 6, paraLinha: 7, colunas: [6, 6], colar: 'formulas' },
    ]);
    // Nenhuma gravação de valor em coluna de fórmula.
    expect((sheets.gravacoes[0] ?? []).filter((g) => g.aba === 'Base de leads').map((g) => g.coluna)).not.toContain(5);

    const registro = sheets.historico[2] ?? [];
    expect(registro.slice(0, 8)).toEqual([
      'H-000010', '02/01/2027 14:30', '13', 'Auto Center Exemplo', 'Empresa cadastrada', '', '', 'Não abordado',
    ]);
    expect(registro[10]).toBe('Cadastrada pelo painel. Fonte: Google Maps');
  });

  it('a empresa nova aparece na lista e no detalhe', async () => {
    await cadastrar({ empresa: 'Auto Center Exemplo', fonte: 'Site da empresa' });
    const lista = await app.inject({ method: 'GET', url: '/api/empresas', headers: { cookie } });
    expect(lista.json().empresas.map((e: { id: number }) => e.id)).toContain(13);
    const detalhe = await app.inject({ method: 'GET', url: '/api/empresas/13', headers: { cookie } });
    expect(detalhe.json().historico[0].tipoAcao).toBe('Empresa cadastrada');
  });

  it('Base vazia: primeira empresa na linha 5 com ID 1, sem copiar linha anterior', async () => {
    sheets.base.splice(1);
    const resposta = await cadastrar({ empresa: 'Primeira', fonte: 'Google Maps' });
    expect(resposta.json().id).toBe(1);
    expect(sheets.base[1]?.[0]).toBe('1');
    expect(sheets.copias[0]).toEqual([]);
  });

  it('recusa sem nome, sem fonte, número inválido ou campo desconhecido, sem gravar', async () => {
    const corpos: Record<string, string>[] = [
      { fonte: 'Google Maps' },
      { empresa: 'X', fonte: '  ' },
      { empresa: 'X', fonte: 'Google Maps', numeroWhatsapp: '123' },
      { empresa: 'X', fonte: 'Google Maps', pontuacao: '100' },
      { empresa: 'X', fonte: 'Google Maps', status: 'Cliente conquistado' },
    ];
    for (const corpo of corpos) {
      const resposta = await cadastrar(corpo);
      expect(resposta.statusCode, JSON.stringify(corpo)).toBe(400);
    }
    expect(sheets.gravacoes).toHaveLength(0);
  });

  it('de outra origem: 403', async () => {
    const resposta = await app.inject({
      method: 'POST',
      url: '/api/empresas',
      headers: { cookie, origin: 'https://site-qualquer.example' },
      payload: { empresa: 'X', fonte: 'Y' },
    });
    expect(resposta.statusCode).toBe(403);
  });

  it('planilha fora do ar: 503 e nada foi registrado', async () => {
    sheets.falhasGravacao.push(erroHttp(500), erroHttp(500), erroHttp(500), erroHttp(500));
    const resposta = await cadastrar({ empresa: 'X', fonte: 'Google Maps' });
    expect(resposta.statusCode).toBe(503);
    expect(sheets.base).toHaveLength(3);
  });

  it('dois cadastros seguidos recebem IDs e linhas diferentes', async () => {
    const [a, b] = await Promise.all([
      cadastrar({ empresa: 'A', fonte: 'F' }),
      cadastrar({ empresa: 'B', fonte: 'F' }),
    ]);
    expect([a.json().id, b.json().id].sort()).toEqual([13, 14]);
    expect(sheets.base.map((l) => l[0])).toEqual(['ID', '3', '12', '13', '14']);
  });
});

describe('GET /api/empresas/parecidas', () => {
  it('acha pelo número (em qualquer formato) e pelo nome sem sufixo e acento', async () => {
    const resposta = await app.inject({
      method: 'GET',
      url: `/api/empresas/parecidas?numero=${encodeURIComponent('(19) 99999-0000')}&nome=${encodeURIComponent('padaria ficticia')}`,
      headers: { cookie },
    });
    expect(resposta.json().parecidas).toEqual([
      { id: 3, empresa: 'Oficina Exemplo Ltda', por: 'numero' },
      { id: 12, empresa: 'Padaria Fictícia', por: 'nome' },
    ]);
  });

  it('sem sessão: 401', async () => {
    const resposta = await app.inject({ method: 'GET', url: '/api/empresas/parecidas?nome=x' });
    expect(resposta.statusCode).toBe(401);
  });
});

describe('procurarParecidas', () => {
  it('vazio não acha nada', () => {
    expect(procurarParecidas([], {})).toEqual([]);
  });
});
