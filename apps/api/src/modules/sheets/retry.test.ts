import { describe, expect, it, vi } from 'vitest';
import { erroHttp } from '../../test-support/sheets-fake.js';
import { comNovasTentativas, ehFalhaTemporaria, statusDoErro } from './retry.js';

describe('statusDoErro e ehFalhaTemporaria', () => {
  it('lê o status nos formatos da biblioteca do Google', () => {
    expect(statusDoErro({ status: 429 })).toBe(429);
    expect(statusDoErro({ response: { status: 503 } })).toBe(503);
    expect(statusDoErro({ code: '500' })).toBe(500);
    expect(statusDoErro({ code: 'ECONNRESET' })).toBeUndefined();
    expect(statusDoErro('texto')).toBeUndefined();
  });

  it('429, 5xx e quedas de rede são temporárias; 4xx e erros comuns não', () => {
    expect(ehFalhaTemporaria(erroHttp(429))).toBe(true);
    expect(ehFalhaTemporaria(erroHttp(500))).toBe(true);
    expect(ehFalhaTemporaria(erroHttp(503))).toBe(true);
    expect(ehFalhaTemporaria({ code: 'ECONNRESET' })).toBe(true);
    expect(ehFalhaTemporaria({ cause: { code: 'ETIMEDOUT' } })).toBe(true);
    expect(ehFalhaTemporaria(erroHttp(403))).toBe(false);
    expect(ehFalhaTemporaria(erroHttp(404))).toBe(false);
    expect(ehFalhaTemporaria(new Error('qualquer'))).toBe(false);
  });
});

describe('comNovasTentativas', () => {
  it('tenta de novo até 3 vezes com espera crescente (500, 1000, 2000 ms)', async () => {
    const dormir = vi.fn(async (_ms: number) => {});
    const operacao = vi
      .fn<() => Promise<string>>()
      .mockRejectedValueOnce(erroHttp(429))
      .mockRejectedValueOnce(erroHttp(503))
      .mockRejectedValueOnce(erroHttp(500))
      .mockResolvedValue('ok');

    await expect(comNovasTentativas(operacao, { dormir })).resolves.toBe('ok');
    expect(operacao).toHaveBeenCalledTimes(4);
    expect(dormir.mock.calls.map(([ms]) => ms)).toEqual([500, 1000, 2000]);
  });

  it('desiste depois da 3ª nova tentativa e repassa o erro', async () => {
    const operacao = vi.fn(async () => {
      throw erroHttp(503);
    });
    await expect(comNovasTentativas(operacao, { dormir: async () => {} })).rejects.toMatchObject({
      status: 503,
    });
    expect(operacao).toHaveBeenCalledTimes(4);
  });

  it('não tenta de novo em falha definitiva (403)', async () => {
    const operacao = vi.fn(async () => {
      throw erroHttp(403);
    });
    await expect(comNovasTentativas(operacao, { dormir: async () => {} })).rejects.toMatchObject({
      status: 403,
    });
    expect(operacao).toHaveBeenCalledTimes(1);
  });

  it('avisa cada nova tentativa', async () => {
    const aoTentarDeNovo = vi.fn();
    const operacao = vi
      .fn<() => Promise<number>>()
      .mockRejectedValueOnce({ code: 'ECONNRESET' })
      .mockResolvedValue(1);
    await comNovasTentativas(operacao, { dormir: async () => {}, aoTentarDeNovo });
    expect(aoTentarDeNovo).toHaveBeenCalledOnce();
    expect(aoTentarDeNovo.mock.calls[0]?.[0]).toBe(1);
  });
});
