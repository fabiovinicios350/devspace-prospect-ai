import { describe, expect, it } from 'vitest';
import { converterBase } from '../sheets/planilha.js';
import { cabecalhoBase, linhaBase } from '../../test-support/sheets-fake.js';
import { encontrarDuplicidades, normalizarNome } from './duplicidade.js';

describe('normalizarNome', () => {
  it('ignora acento, maiúsculas, pontuação e sufixo societário', () => {
    expect(normalizarNome('Padaria São José LTDA.')).toBe('padaria sao jose');
    expect(normalizarNome('padaria sao jose - ME')).toBe('padaria sao jose');
    expect(normalizarNome('A&B Serviços Eireli')).toBe('a e b servicos');
    expect(normalizarNome('  ')).toBe('');
  });

  it('não confunde nomes que só começam igual', () => {
    expect(normalizarNome('Clínica Sorriso')).not.toBe(normalizarNome('Clínica Sorriso Kids'));
  });
});

describe('encontrarDuplicidades', () => {
  const empresas = converterBase([
    cabecalhoBase(),
    linhaBase({ id: '1', empresa: 'Oficina Alfa', numeroWhatsapp: '5511911110000' }),
    linhaBase({ id: '2', empresa: 'Oficina Beta', numeroWhatsapp: '55 11 91111-0000' }),
    linhaBase({ id: '3', empresa: 'Padaria São José Ltda', numeroWhatsapp: '' }),
    linhaBase({ id: '4', empresa: 'padaria sao jose', numeroWhatsapp: '' }),
    linhaBase({ id: '5', empresa: 'Sem Par', numeroWhatsapp: '5511922220000' }),
  ]).empresas;

  it('aponta número repetido (comparando só dígitos) e nome praticamente igual', () => {
    const duplicidades = encontrarDuplicidades(empresas);
    expect(duplicidades.get(1)).toEqual({ porNumero: [2], porNome: [] });
    expect(duplicidades.get(2)).toEqual({ porNumero: [1], porNome: [] });
    expect(duplicidades.get(3)).toEqual({ porNumero: [], porNome: [4] });
    expect(duplicidades.get(4)).toEqual({ porNumero: [], porNome: [3] });
    expect(duplicidades.has(5)).toBe(false);
  });

  it('número vazio não conta como repetido', () => {
    const duplicidades = encontrarDuplicidades(empresas);
    expect(duplicidades.get(3)?.porNumero).toEqual([]);
  });
});
