import { describe, expect, it } from 'vitest';
import { diasEntre, hojeEmSaoPaulo, lerDataPlanilha, serialPlanilha, textoDoSerial } from './datas.js';

describe('hojeEmSaoPaulo', () => {
  it('usa o fuso de São Paulo, não o UTC do servidor', () => {
    // 02:30 UTC do dia 2 = 23:30 do dia 1 em São Paulo (UTC-3)
    expect(hojeEmSaoPaulo(Date.UTC(2027, 0, 2, 2, 30))).toBe('2027-01-01');
    expect(hojeEmSaoPaulo(Date.UTC(2027, 0, 2, 3, 0))).toBe('2027-01-02');
  });
});

describe('lerDataPlanilha', () => {
  it('aceita dd/mm/aaaa, com ou sem hora, e aaaa-mm-dd', () => {
    expect(lerDataPlanilha('05/01/2027')).toBe('2027-01-05');
    expect(lerDataPlanilha('5/1/2027')).toBe('2027-01-05');
    expect(lerDataPlanilha(' 05/01/2027 14:30:00 ')).toBe('2027-01-05');
    expect(lerDataPlanilha('2027-01-05')).toBe('2027-01-05');
  });

  it('recusa vazio, texto e datas impossíveis', () => {
    expect(lerDataPlanilha('')).toBeNull();
    expect(lerDataPlanilha('amanhã')).toBeNull();
    expect(lerDataPlanilha('31/02/2027')).toBeNull();
    expect(lerDataPlanilha('01/13/2027')).toBeNull();
  });
});

describe('diasEntre', () => {
  it('conta dias de calendário, inclusive na virada do ano', () => {
    expect(diasEntre('2026-12-30', '2027-01-02')).toBe(3);
    expect(diasEntre('2027-01-02', '2026-12-30')).toBe(-3);
    expect(diasEntre('2027-01-01', '2027-01-01')).toBe(0);
  });
});

describe('serialPlanilha', () => {
  it('grava a hora de São Paulo como número de série da planilha', () => {
    // 02/01/2027 00:00 em São Paulo = 03:00 UTC: série inteira (46389)
    expect(serialPlanilha(Date.UTC(2027, 0, 2, 3, 0))).toBe((Date.UTC(2027, 0, 2) - Date.UTC(1899, 11, 30)) / 86_400_000);
    // 02/01/2027 14:30 em São Paulo (17:30 UTC)
    const serial = serialPlanilha(Date.UTC(2027, 0, 2, 17, 30));
    expect(textoDoSerial(serial)).toBe('02/01/2027 14:30');
  });

  it('perto da meia-noite usa o dia de São Paulo, não o do UTC', () => {
    expect(textoDoSerial(serialPlanilha(Date.UTC(2027, 0, 2, 2, 30)))).toBe('01/01/2027 23:30');
  });
});
