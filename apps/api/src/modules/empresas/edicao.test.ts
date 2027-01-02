import type { FastifyInstance } from 'fastify';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../../app.js';
import { configDeTeste } from '../../test-support/config.js';
import { GoogleFake } from '../../test-support/google-fake.js';
import { entrar } from '../../test-support/sessao.js';
import { erroHttp, linhaBase, linhaHistorico, SheetsFake } from '../../test-support/sheets-fake.js';
import { descreverMudancas } from './edicao.js';

const ORIGEM = 'http://localhost:8080';
// 02/01/2027 14:30 em São Paulo
const AGORA = Date.UTC(2027, 0, 2, 17, 30);

let app: FastifyInstance;
let sheets: SheetsFake;
let cookie: string;

beforeEach(async () => {
  sheets = new SheetsFake();
  sheets.base.push(
    linhaBase({
      id: '7',
      empresa: 'Oficina Fictícia',
      status: 'Não abordado',
      cidade: 'Cidade A',
      contatoAtual: 'Pessoa Um',
      fonte: 'Google Maps',
      pontuacao: '70',
    }),
  );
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

function editar(alteracoes: Record<string, { antes: string; depois: string }>, atualizadoEm = '', id = 7) {
  return app.inject({
    method: 'PATCH',
    url: `/api/empresas/${id}`,
    headers: { cookie, origin: ORIGEM },
    payload: { atualizadoEm, alteracoes },
  });
}

describe('PATCH /api/empresas/:id', () => {
  it('sem sessão: 401; de outra origem: 403; nada é gravado', async () => {
    const semSessao = await app.inject({
      method: 'PATCH',
      url: '/api/empresas/7',
      headers: { origin: ORIGEM },
      payload: { atualizadoEm: '', alteracoes: {} },
    });
    expect(semSessao.statusCode).toBe(401);
    const outraOrigem = await app.inject({
      method: 'PATCH',
      url: '/api/empresas/7',
      headers: { cookie, origin: 'https://site-qualquer.example' },
      payload: { atualizadoEm: '', alteracoes: {} },
    });
    expect(outraOrigem.statusCode).toBe(403);
    expect(sheets.gravacoes).toHaveLength(0);
  });

  it('grava só os campos mudados, o "Atualizado em" e uma linha "Dados editados" no Histórico', async () => {
    const resposta = await editar({
      cidade: { antes: 'Cidade A', depois: '  Cidade   B ' },
      contatoAtual: { antes: 'Pessoa Um', depois: 'Pessoa Dois' },
      bairro: { antes: '', depois: '' },
    });
    expect(resposta.statusCode).toBe(200);
    expect(resposta.json()).toEqual({ gravado: true, idRegistro: 'H-000001' });

    // Uma chamada só, com Base e Histórico juntos.
    expect(sheets.gravacoes).toHaveLength(1);
    const base = (sheets.gravacoes[0] ?? []).filter((g) => g.aba === 'Base de leads');
    expect(base.map((g) => g.coluna).sort((a, b) => a - b)).toEqual([9, 39, 44]); // J, AN, AS

    const linha = sheets.base[1] ?? [];
    expect(linha[9]).toBe('Cidade B');
    expect(linha[39]).toBe('Pessoa Dois');
    expect(linha[44]).toBe('02/01/2027 14:30');
    expect(linha[5]).toBe('70'); // fórmula intacta

    const registro = sheets.historico[1] ?? [];
    expect(registro.slice(0, 9)).toEqual([
      'H-000001',
      '02/01/2027 14:30',
      '7',
      'Oficina Fictícia',
      'Dados editados',
      '',
      'Não abordado',
      'Não abordado',
      'Pessoa Dois',
    ]);
    expect(registro[10]).toBe('Campos alterados: Contato atual: Pessoa Um → Pessoa Dois; Cidade: Cidade A → Cidade B.');
    expect(registro[13]).toBe(''); // sem envio de mensagem
  });

  it('normaliza o Número WhatsApp para 55 + DDD + número', async () => {
    const resposta = await editar({ numeroWhatsapp: { antes: '', depois: '(19) 99999-8888' } });
    expect(resposta.statusCode).toBe(200);
    expect(sheets.base[1]?.[38]).toBe('5519999998888');
  });

  it('texto que parece fórmula é gravado como texto', async () => {
    await editar({ bairro: { antes: '', depois: '=HYPERLINK("x")' } });
    const gravacao = sheets.gravacoes[0]?.find((g) => g.coluna === 10);
    expect(gravacao?.valores).toEqual([{ texto: '=HYPERLINK("x")' }]);
  });

  it('sem mudança de verdade: não grava nada', async () => {
    const resposta = await editar({ cidade: { antes: 'Cidade A', depois: ' Cidade A ' } });
    expect(resposta.json()).toEqual({ gravado: false });
    expect(sheets.gravacoes).toHaveLength(0);
  });

  it('"Atualizado em" mudou desde a leitura: 409 com a versão atual e nada gravado', async () => {
    const resposta = await editar({ cidade: { antes: 'Cidade A', depois: 'Cidade B' } }, '01/01/2027 10:00');
    expect(resposta.statusCode).toBe(409);
    const corpo = resposta.json();
    expect(corpo.erro.codigo).toBe('CONFLITO');
    expect(corpo.erro.detalhes.atual).toMatchObject({ id: 7, cidade: 'Cidade A' });
    expect(sheets.gravacoes).toHaveLength(0);
  });

  it('campo mudado direto na planilha (sem "Atualizado em"): também é conflito', async () => {
    const resposta = await editar({ cidade: { antes: 'Cidade Antiga', depois: 'Cidade B' } });
    expect(resposta.statusCode).toBe(409);
    expect(sheets.gravacoes).toHaveLength(0);
  });

  it('a segunda edição usa o "Atualizado em" gravado pela primeira', async () => {
    await editar({ cidade: { antes: 'Cidade A', depois: 'Cidade B' } });
    const desatualizada = await editar({ bairro: { antes: '', depois: 'Centro' } }, '');
    expect(desatualizada.statusCode).toBe(409);
    const emDia = await editar({ bairro: { antes: '', depois: 'Centro' } }, '02/01/2027 14:30');
    expect(emDia.json()).toEqual({ gravado: true, idRegistro: 'H-000002' });
    expect(sheets.historico).toHaveLength(3);
  });

  it('recusa nome vazio, fonte apagada, número inválido e campo não editável', async () => {
    const casos: Record<string, { antes: string; depois: string }>[] = [
      { empresa: { antes: 'Oficina Fictícia', depois: '  ' } },
      { fonte: { antes: 'Google Maps', depois: '' } },
      { numeroWhatsapp: { antes: '', depois: '123' } },
      { status: { antes: 'Não abordado', depois: 'Cliente conquistado' } },
      { pontuacao: { antes: '70', depois: '100' } },
    ];
    for (const alteracoes of casos) {
      const resposta = await editar(alteracoes);
      expect(resposta.statusCode, JSON.stringify(alteracoes)).toBe(400);
      expect(resposta.json().erro.codigo).toBe('ENTRADA_INVALIDA');
    }
    expect(sheets.gravacoes).toHaveLength(0);
  });

  it('empresa inexistente: 404', async () => {
    const resposta = await editar({ cidade: { antes: '', depois: 'X' } }, '', 99);
    expect(resposta.statusCode).toBe(404);
  });

  it('continua a numeração do Histórico e grava na linha seguinte à última', async () => {
    sheets.historico.push(
      linhaHistorico({ idRegistro: 'H-000041', idEmpresa: '3' }),
      linhaHistorico({ idRegistro: 'H-000042', idEmpresa: '7' }),
    );
    const resposta = await editar({ cidade: { antes: 'Cidade A', depois: 'Cidade B' } });
    expect(resposta.json().idRegistro).toBe('H-000043');
    const historico = sheets.gravacoes[0]?.find((g) => g.aba === 'Histórico de Prospecção');
    expect(historico?.linha).toBe(4);
  });

  it('planilha fora do ar ao gravar: 503 e a tela sabe que nada foi registrado', async () => {
    sheets.falhasGravacao.push(erroHttp(500), erroHttp(500), erroHttp(500), erroHttp(500));
    const resposta = await editar({ cidade: { antes: 'Cidade A', depois: 'Cidade B' } });
    expect(resposta.statusCode).toBe(503);
    expect(resposta.json().erro.mensagem).toContain('nada foi registrado');
    expect(sheets.base[1]?.[9]).toBe('Cidade A');
  });

  it('o detalhe mostra a edição no Histórico da empresa', async () => {
    await editar({ cidade: { antes: 'Cidade A', depois: 'Cidade B' } });
    const detalhe = await app.inject({ method: 'GET', url: '/api/empresas/7', headers: { cookie } });
    expect(detalhe.json().historico[0]).toMatchObject({ tipoAcao: 'Dados editados', idRegistro: 'H-000001' });
    expect(detalhe.json().empresa.cidade).toBe('Cidade B');
  });
});

describe('descreverMudancas', () => {
  it('anotações só dizem que mudaram; textos longos são resumidos', () => {
    const texto = descreverMudancas([
      { campo: 'anotacoes', antes: 'a', depois: 'b' },
      { campo: 'endereco', antes: '', depois: 'x'.repeat(80) },
    ]);
    expect(texto).toBe(`Campos alterados: Anotações da prospecção: alteradas; Endereço: (vazio) → ${'x'.repeat(59)}….`);
  });
});
