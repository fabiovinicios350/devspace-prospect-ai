import { describe, expect, it } from 'vitest';
import { empresaFicticia } from '../../test/dados';
import { iniciais, ordenarPorPontuacao, textoPrazo } from './formato';

describe('ordenarPorPontuacao', () => {
  it('maior pontuação primeiro, sem pontuação no fim, empate pelo ID', () => {
    const lista = [
      empresaFicticia({ id: 1, pontuacao: 40 }),
      empresaFicticia({ id: 2, pontuacao: null }),
      empresaFicticia({ id: 3, pontuacao: 80 }),
      empresaFicticia({ id: 4, pontuacao: 40 }),
    ];
    expect(ordenarPorPontuacao(lista).map((e) => e.id)).toEqual([3, 1, 4, 2]);
  });
});

describe('iniciais', () => {
  it('usa as duas primeiras palavras', () => {
    expect(iniciais('Vet Horizonte 24h')).toBe('VH');
    expect(iniciais('  ótica  ')).toBe('Ó');
    expect(iniciais('A & B Serviços')).toBe('AB');
    expect(iniciais('')).toBe('');
  });
});

describe('textoPrazo', () => {
  it('mostra atrasado, hoje, data curta ou traço', () => {
    expect(textoPrazo({ data: '2027-01-08', situacao: 'atrasado', dias: -2 })).toBe('Atrasado 2 d');
    expect(textoPrazo({ data: '2027-01-10', situacao: 'hoje', dias: 0 })).toBe('Hoje');
    expect(textoPrazo({ data: '2027-01-15', situacao: 'futuro', dias: 5 })).toBe('15/01');
    expect(textoPrazo(null)).toBe('—');
  });
});
