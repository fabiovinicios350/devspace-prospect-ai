import { describe, expect, it } from 'vitest';
import { normalizarNumeroWhatsapp } from './numero.js';

describe('normalizarNumeroWhatsapp', () => {
  it('acrescenta o 55 quando vem só DDD + número', () => {
    expect(normalizarNumeroWhatsapp('(19) 99999-8888')).toEqual({ ok: true, numero: '5519999998888' });
    expect(normalizarNumeroWhatsapp('19 3333-4444')).toEqual({ ok: true, numero: '551933334444' });
  });

  it('mantém quem já tem o 55, com ou sem +', () => {
    expect(normalizarNumeroWhatsapp('+55 19 99999-8888')).toEqual({ ok: true, numero: '5519999998888' });
    expect(normalizarNumeroWhatsapp('5519999998888')).toEqual({ ok: true, numero: '5519999998888' });
  });

  it('vazio é permitido (sem número, os botões de mensagem ficam desativados)', () => {
    expect(normalizarNumeroWhatsapp('  ')).toEqual({ ok: true, numero: '' });
  });

  it('recusa número curto, longo, DDD inválido ou celular sem o 9', () => {
    for (const texto of ['99999-8888', '551999999888877', '(01) 99999-8888', '19 89999-8888', '5419999998888']) {
      expect(normalizarNumeroWhatsapp(texto).ok, texto).toBe(false);
    }
  });
});
