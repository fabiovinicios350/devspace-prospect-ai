import { describe, expect, it } from 'vitest';
import { ENV_TESTE } from '../test-support/config.js';
import { ConfigInvalidaError, loadConfig } from './env.js';

describe('loadConfig', () => {
  it('aplica os valores padrão do servidor quando não informados', () => {
    const { NODE_ENV: _ignorado, APP_BASE_URL: _tambem, ...obrigatorias } = ENV_TESTE;
    const config = loadConfig(obrigatorias);
    expect(config).toMatchObject({
      NODE_ENV: 'development',
      PORT: 8080,
      HOST: '127.0.0.1',
      LOG_LEVEL: 'info',
      APP_BASE_URL: 'http://localhost:8080',
    });
  });

  it('converte PORT de texto para número', () => {
    expect(loadConfig({ ...ENV_TESTE, PORT: '3000' }).PORT).toBe(3000);
  });

  it('recusa porta inválida citando só o nome da variável', () => {
    expect(() => loadConfig({ ...ENV_TESTE, PORT: 'abc' })).toThrow(ConfigInvalidaError);
    try {
      loadConfig({ ...ENV_TESTE, PORT: '70000' });
      expect.unreachable();
    } catch (erro) {
      expect(erro).toBeInstanceOf(ConfigInvalidaError);
      expect((erro as ConfigInvalidaError).problemas[0]).toMatch(/^PORT:/);
      expect((erro as ConfigInvalidaError).message).not.toContain('70000');
    }
  });

  it('recusa NODE_ENV fora da lista', () => {
    expect(() => loadConfig({ ...ENV_TESTE, NODE_ENV: 'homolog' })).toThrow(ConfigInvalidaError);
  });

  it('exige as variáveis do login Google', () => {
    try {
      loadConfig({ NODE_ENV: 'test' });
      expect.unreachable();
    } catch (erro) {
      const nomes = (erro as ConfigInvalidaError).problemas.map((p) => p.split(':')[0]);
      expect(nomes).toEqual(
        expect.arrayContaining([
          'GOOGLE_CLIENT_ID',
          'GOOGLE_CLIENT_SECRET',
          'ALLOWED_EMAIL',
          'SESSION_SECRET',
        ]),
      );
    }
  });

  it('normaliza o e-mail permitido para minúsculas e sem espaços', () => {
    const config = loadConfig({ ...ENV_TESTE, ALLOWED_EMAIL: '  Dono@Exemplo.COM.br ' });
    expect(config.ALLOWED_EMAIL).toBe('dono@exemplo.com.br');
  });

  it('recusa SESSION_SECRET curto e não mostra o valor na mensagem', () => {
    try {
      loadConfig({ ...ENV_TESTE, SESSION_SECRET: 'curta-demais' });
      expect.unreachable();
    } catch (erro) {
      expect((erro as ConfigInvalidaError).problemas[0]).toMatch(/^SESSION_SECRET:/);
      expect((erro as ConfigInvalidaError).message).not.toContain('curta-demais');
    }
  });

  it('recusa Client ID fora do formato do Google', () => {
    expect(() => loadConfig({ ...ENV_TESTE, GOOGLE_CLIENT_ID: 'qualquer-coisa' })).toThrow(
      ConfigInvalidaError,
    );
  });

  it('guarda só a origem de APP_BASE_URL', () => {
    const config = loadConfig({ ...ENV_TESTE, APP_BASE_URL: 'https://painel.exemplo.com.br/' });
    expect(config.APP_BASE_URL).toBe('https://painel.exemplo.com.br');
  });
});
