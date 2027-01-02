import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { buildApp } from '../../app.js';
import { configDeTeste } from '../../test-support/config.js';
import { GoogleFake } from '../../test-support/google-fake.js';
import { entrar } from '../../test-support/sessao.js';
import {
  cabecalhoEstrategia,
  cabecalhoHistorico,
  linhaBase,
  linhaEstrategia,
  linhaHistorico,
  SheetsFake,
} from '../../test-support/sheets-fake.js';
import { converterEstrategia, converterHistorico } from '../sheets/planilha.js';
import { contatosAnteriores, historicoDaEmpresa } from './detalhe.js';
import { ESTRATEGIA_POR_SEGMENTO, estrategiaDoSegmento } from './estrategia-segmentos.js';

const ESTRATEGIAS_DA_PLANILHA = [
  'Clínicas odontológicas',
  'Clínicas veterinárias',
  'Fisioterapia, pilates e estética',
  'Escritórios de advocacia',
  'Contabilidades',
  'Energia solar',
  'Climatização, mecânica, serralheria, piscinas, dedetização',
  'Marcenaria, construção e reformas',
  'Eventos, buffets, escolas e gráficas',
  'Caçambas (locação, fabricação e reforma)',
];

describe('converterEstrategia', () => {
  it('lê a tabela até "Princípios da abordagem" e depois os princípios sem o marcador', () => {
    const leitura = converterEstrategia([
      cabecalhoEstrategia(),
      linhaEstrategia({ segmento: 'Energia solar', problemas: 'Site lento', exemplo: 'Olá…' }),
      [],
      linhaEstrategia({ segmento: 'Contabilidades', argumento: 'Troca de contador' }),
      ['Princípios da abordagem'],
      ['▸  Comece por um elogio verdadeiro.'],
      ['▸  Uma mensagem, uma pergunta.'],
    ]);
    expect(leitura.estrategias.map((e) => e.segmento)).toEqual(['Energia solar', 'Contabilidades']);
    expect(leitura.estrategias[0]).toMatchObject({ problemas: 'Site lento', exemplo: 'Olá…' });
    expect(leitura.principios).toEqual(['Comece por um elogio verdadeiro.', 'Uma mensagem, uma pergunta.']);
  });
});

describe('estrategiaDoSegmento', () => {
  it('todo segmento mapeado aponta para uma linha que existe na planilha', () => {
    for (const alvo of Object.values(ESTRATEGIA_POR_SEGMENTO)) {
      expect(ESTRATEGIAS_DA_PLANILHA).toContain(alvo);
    }
  });

  it('acha a estratégia pelo segmento da empresa; sem correspondência, null', () => {
    const estrategias = ESTRATEGIAS_DA_PLANILHA.map((segmento) => ({
      segmento,
      problemas: '',
      solucoes: '',
      beneficios: '',
      argumento: '',
      exemplo: '',
    }));
    expect(estrategiaDoSegmento('Locação de caçambas', estrategias)?.segmento).toBe(
      'Caçambas (locação, fabricação e reforma)',
    );
    expect(estrategiaDoSegmento(' dedetizadora ', estrategias)?.segmento).toMatch(/dedetização/);
    expect(estrategiaDoSegmento('Imobiliária', estrategias)).toBeNull();
    expect(estrategiaDoSegmento('Contabilidade', [])).toBeNull();
  });
});

describe('histórico da empresa', () => {
  const registros = converterHistorico([
    cabecalhoHistorico(),
    linhaHistorico({ idRegistro: 'H-1', idEmpresa: '7', contato: 'Recepção' }),
    linhaHistorico({ idRegistro: 'H-2', idEmpresa: '8', contato: 'Outra' }),
    linhaHistorico({ idRegistro: 'H-3', idEmpresa: '7', contato: 'Maria' }),
    linhaHistorico({ idRegistro: 'H-4', idEmpresa: '7', contato: 'recepção' }),
  ]);

  it('só as ações da empresa, da mais recente para a mais antiga', () => {
    expect(historicoDaEmpresa(registros, 7).map((r) => r.idRegistro)).toEqual(['H-4', 'H-3', 'H-1']);
  });

  it('contatos anteriores sem repetição e sem o contato atual', () => {
    expect(contatosAnteriores(historicoDaEmpresa(registros, 7), 'Maria')).toEqual(['recepção']);
    expect(contatosAnteriores(historicoDaEmpresa(registros, 7), '')).toEqual(['recepção', 'Maria']);
  });
});

describe('GET /api/empresas/:id', () => {
  let app: FastifyInstance;
  let sheets: SheetsFake;

  beforeEach(() => {
    sheets = new SheetsFake();
    sheets.base.push(
      linhaBase({ id: '7', empresa: 'Caçambas Exemplo', status: 'Não abordado', segmento: 'Locação de caçambas', contatoAtual: 'Maria' }),
      linhaBase({ id: '8', empresa: 'Imobiliária Teste', segmento: 'Imobiliária' }),
    );
    sheets.historico.push(
      linhaHistorico({ idRegistro: 'H-1', idEmpresa: '7', tipoAcao: 'Saudação enviada', contato: 'Recepção' }),
      linhaHistorico({ idRegistro: 'H-2', idEmpresa: '7', tipoAcao: 'Responsável confirmado', contato: 'Maria' }),
    );
    sheets.estrategia.push(
      linhaEstrategia({ segmento: 'Caçambas (locação, fabricação e reforma)', argumento: 'Pesquisa no celular' }),
      ['Princípios da abordagem'],
      ['▸  Uma mensagem, uma pergunta.'],
    );
    app = buildApp({ config: configDeTeste(), google: new GoogleFake(), sheets, novaTentativa: { dormir: async () => {} } });
  });

  afterEach(async () => {
    await app.close();
  });

  it('sem sessão: 401', async () => {
    expect((await app.inject({ method: 'GET', url: '/api/empresas/7' })).statusCode).toBe(401);
  });

  it('devolve empresa, histórico, contatos anteriores, estratégia e princípios', async () => {
    const cookie = await entrar(app);
    const resposta = await app.inject({ method: 'GET', url: '/api/empresas/7', headers: { cookie } });
    expect(resposta.statusCode).toBe(200);
    const corpo = resposta.json();
    expect(corpo.empresa).toMatchObject({ id: 7, empresa: 'Caçambas Exemplo', grupo: 'nao-abordadas' });
    expect(corpo.historico.map((r: { idRegistro: string }) => r.idRegistro)).toEqual(['H-2', 'H-1']);
    expect(corpo.contatosAnteriores).toEqual(['Recepção']);
    expect(corpo.estrategia).toMatchObject({ argumento: 'Pesquisa no celular' });
    expect(corpo.principios).toEqual(['Uma mensagem, uma pergunta.']);
  });

  it('segmento sem estratégia: estratégia null, princípios continuam', async () => {
    const cookie = await entrar(app);
    const corpo = (await app.inject({ method: 'GET', url: '/api/empresas/8', headers: { cookie } })).json();
    expect(corpo.estrategia).toBeNull();
    expect(corpo.principios).toHaveLength(1);
  });

  it('ID inexistente: 404; ID inválido: 400', async () => {
    const cookie = await entrar(app);
    const inexistente = await app.inject({ method: 'GET', url: '/api/empresas/999', headers: { cookie } });
    expect(inexistente.statusCode).toBe(404);
    expect(inexistente.json().erro.mensagem).toBe('Empresa não encontrada na planilha.');
    expect((await app.inject({ method: 'GET', url: '/api/empresas/abc', headers: { cookie } })).statusCode).toBe(400);
  });
});
