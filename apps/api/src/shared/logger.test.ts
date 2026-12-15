import { describe, expect, it } from 'vitest';
import { loadConfig } from '../config/env.js';
import { buildLoggerOptions } from './logger.js';

describe('buildLoggerOptions', () => {
  it('desliga o log nos testes', () => {
    expect(buildLoggerOptions(loadConfig({ NODE_ENV: 'test' }))).toBe(false);
  });

  it('em produção oculta cookie e authorization e grava severity para o Cloud Logging', () => {
    const opcoes = buildLoggerOptions(loadConfig({ NODE_ENV: 'production' }));
    if (typeof opcoes !== 'object' || opcoes === null || !('redact' in opcoes)) {
      throw new Error('opções de log inesperadas');
    }
    expect(opcoes.redact).toMatchObject({
      paths: expect.arrayContaining(['req.headers.cookie', 'req.headers.authorization']),
    });
    const level = opcoes.formatters?.level;
    expect(level?.('warn', 40)).toEqual({ severity: 'WARNING' });
    expect(level?.('fatal', 60)).toEqual({ severity: 'CRITICAL' });
  });
});
