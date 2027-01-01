import { describe, expect, it } from 'vitest';
import { converterBase } from '../sheets/planilha.js';
import { cabecalhoBase, linhaBase } from '../../test-support/sheets-fake.js';
import { comecarPorAqui, grupoDoStatus, STATUS } from './classificacao.js';

function empresa(valores: Parameters<typeof linhaBase>[0]) {
  const [primeira] = converterBase([cabecalhoBase(), linhaBase({ id: '1', ...valores })]).empresas;
  if (!primeira) throw new Error('sem empresa');
  return primeira;
}

describe('grupoDoStatus', () => {
  it('os 8 status caem cada um numa aba', () => {
    expect(STATUS.map(grupoDoStatus)).toEqual([
      'nao-abordadas',
      'em-andamento',
      'em-andamento',
      'em-andamento',
      'em-negociacao',
      'encerradas',
      'futuros',
      'encerradas',
    ]);
  });

  it('status fora da lista não cai em aba nenhuma', () => {
    expect(grupoDoStatus('Não contatado')).toBeNull();
    expect(grupoDoStatus('')).toBeNull();
  });
});

describe('comecarPorAqui', () => {
  const base = { status: 'Não abordado', pontuacao: '60', numeroWhatsapp: '5511900000000' };

  it('não abordada, pontuação ≥ 60 e com número', () => {
    expect(comecarPorAqui(empresa(base))).toBe(true);
    expect(comecarPorAqui(empresa({ ...base, pontuacao: '85' }))).toBe(true);
  });

  it('fica de fora: pontuação menor, já abordada, sem número ou Não contatar', () => {
    expect(comecarPorAqui(empresa({ ...base, pontuacao: '59' }))).toBe(false);
    expect(comecarPorAqui(empresa({ ...base, pontuacao: '' }))).toBe(false);
    expect(comecarPorAqui(empresa({ ...base, status: 'Saudação enviada' }))).toBe(false);
    expect(comecarPorAqui(empresa({ ...base, numeroWhatsapp: '' }))).toBe(false);
    expect(comecarPorAqui(empresa({ ...base, naoContatar: 'Sim' }))).toBe(false);
  });
});
