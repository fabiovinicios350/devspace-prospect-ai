import { describe, expect, it } from 'vitest';
import { ConfigInvalidaError, loadConfig } from './env.js';

describe('loadConfig', () => {
  it('aplica os valores padrão quando as variáveis não existem', () => {
    expect(loadConfig({})).toEqual({
      NODE_ENV: 'development',
      PORT: 8080,
      HOST: '127.0.0.1',
      LOG_LEVEL: 'info',
    });
  });

  it('converte PORT de texto para número', () => {
    expect(loadConfig({ PORT: '3000' }).PORT).toBe(3000);
  });

  it('recusa porta inválida citando só o nome da variável', () => {
    expect(() => loadConfig({ PORT: 'abc' })).toThrow(ConfigInvalidaError);
    try {
      loadConfig({ PORT: '70000' });
    } catch (erro) {
      expect(erro).toBeInstanceOf(ConfigInvalidaError);
      expect((erro as ConfigInvalidaError).problemas[0]).toMatch(/^PORT:/);
      expect((erro as ConfigInvalidaError).message).not.toContain('70000');
    }
  });

  it('recusa NODE_ENV fora da lista', () => {
    expect(() => loadConfig({ NODE_ENV: 'homolog' })).toThrow(ConfigInvalidaError);
  });
});
