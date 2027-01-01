import { describe, expect, it } from 'vitest';
import { calcularPrazo } from './prazo.js';

// 10h de 10/01/2027 em São Paulo
const AGORA = Date.UTC(2027, 0, 10, 13, 0);

describe('calcularPrazo', () => {
  it('prazo vencido é atrasado, com os dias de atraso', () => {
    expect(calcularPrazo('08/01/2027', AGORA)).toEqual({ data: '2027-01-08', situacao: 'atrasado', dias: -2 });
  });

  it('prazo de hoje e prazo futuro', () => {
    expect(calcularPrazo('10/01/2027', AGORA)).toMatchObject({ situacao: 'hoje', dias: 0 });
    expect(calcularPrazo('15/01/2027', AGORA)).toMatchObject({ situacao: 'futuro', dias: 5 });
  });

  it('usa o dia de São Paulo: 23h30 do dia 9 ainda não atrasa o prazo do dia 9', () => {
    const noite = Date.UTC(2027, 0, 10, 2, 30); // 23h30 de 09/01 em São Paulo
    expect(calcularPrazo('09/01/2027', noite)).toMatchObject({ situacao: 'hoje' });
  });

  it('sem data ou data inválida: sem prazo', () => {
    expect(calcularPrazo('', AGORA)).toBeNull();
    expect(calcularPrazo('semana que vem', AGORA)).toBeNull();
  });
});
