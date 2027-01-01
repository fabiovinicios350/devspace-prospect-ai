import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { buildApp } from '../../app.js';
import { configDeTeste } from '../../test-support/config.js';
import { GoogleFake } from '../../test-support/google-fake.js';
import { SheetsFake } from '../../test-support/sheets-fake.js';

let pasta: string;
let app: FastifyInstance;

beforeAll(() => {
  pasta = mkdtempSync(join(tmpdir(), 'web-dist-'));
  mkdirSync(join(pasta, 'assets'));
  writeFileSync(join(pasta, 'index.html'), '<!doctype html><title>Prospect AI</title>');
  writeFileSync(join(pasta, 'assets', 'app-abc123.js'), 'console.log(1)');
  writeFileSync(join(pasta, 'favicon.svg'), '<svg/>');
});

afterAll(() => rmSync(pasta, { recursive: true, force: true }));

beforeEach(async () => {
  app = buildApp({ config: configDeTeste(), google: new GoogleFake(), sheets: new SheetsFake(), pastaWeb: pasta });
  await app.ready();
});

afterEach(async () => {
  await app.close();
});

describe('front servido pela API', () => {
  it('/ e as rotas do app devolvem o index.html sem cache, mesmo sem sessão', async () => {
    for (const url of ['/', '/empresas', '/em-andamento?x=1']) {
      const resposta = await app.inject({ method: 'GET', url });
      expect(resposta.statusCode, url).toBe(200);
      expect(resposta.body).toContain('<title>Prospect AI</title>');
      expect(resposta.headers['cache-control']).toBe('no-cache');
    }
  });

  it('arquivos de /assets têm cache longo', async () => {
    const resposta = await app.inject({ method: 'GET', url: '/assets/app-abc123.js' });
    expect(resposta.statusCode).toBe(200);
    expect(resposta.headers['cache-control']).toContain('immutable');
  });

  it('outros arquivos estáticos são servidos sem cache longo', async () => {
    const resposta = await app.inject({ method: 'GET', url: '/favicon.svg' });
    expect(resposta.statusCode).toBe(200);
    expect(resposta.headers['cache-control']).toBe('no-cache');
  });

  it('/api e /auth inexistentes continuam com 404 em JSON; a API continua protegida', async () => {
    expect((await app.inject({ method: 'GET', url: '/api/nao-existe' })).statusCode).toBe(401);
    const auth = await app.inject({ method: 'GET', url: '/auth/nao-existe' });
    expect(auth.statusCode).toBe(404);
    expect(auth.json().erro.codigo).toBe('NAO_ENCONTRADO');
    expect((await app.inject({ method: 'GET', url: '/assets/sumiu.js' })).statusCode).toBe(404);
  });

  it('POST numa rota do app não recebe o index.html', async () => {
    const resposta = await app.inject({
      method: 'POST',
      url: '/empresas',
      headers: { origin: 'http://localhost:8080' },
    });
    expect(resposta.statusCode).toBe(404);
  });
});
