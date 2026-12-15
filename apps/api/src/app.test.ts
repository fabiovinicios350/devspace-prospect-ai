import { afterEach, describe, expect, it } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { buildApp } from './app.js';
import { loadConfig } from './config/env.js';
import { AppError } from './shared/errors.js';

const config = loadConfig({ NODE_ENV: 'test' });
let app: FastifyInstance;

afterEach(async () => {
  await app.close();
});

describe('GET /api/health', () => {
  it('responde 200 com status ok', async () => {
    app = buildApp({ config });
    const resposta = await app.inject({ method: 'GET', url: '/api/health' });

    expect(resposta.statusCode).toBe(200);
    expect(resposta.json()).toEqual({ status: 'ok' });
  });
});

describe('erros padronizados', () => {
  it('rota inexistente devolve 404 no formato padrão', async () => {
    app = buildApp({ config });
    const resposta = await app.inject({ method: 'GET', url: '/api/nao-existe' });

    expect(resposta.statusCode).toBe(404);
    expect(resposta.json()).toEqual({
      erro: { codigo: 'NAO_ENCONTRADO', mensagem: 'Recurso não encontrado.' },
    });
  });

  it('AppError devolve o status e o código do erro', async () => {
    app = buildApp({ config });
    app.get('/teste/acesso', async () => {
      throw new AppError('ACESSO_NEGADO', 'Acesso negado.');
    });
    const resposta = await app.inject({ method: 'GET', url: '/teste/acesso' });

    expect(resposta.statusCode).toBe(403);
    expect(resposta.json()).toEqual({
      erro: { codigo: 'ACESSO_NEGADO', mensagem: 'Acesso negado.' },
    });
  });

  it('ZodError vira 400 ENTRADA_INVALIDA sem expor os detalhes', async () => {
    app = buildApp({ config });
    app.post('/teste/zod', async (request) => z.object({ id: z.number() }).parse(request.body));
    const resposta = await app.inject({
      method: 'POST',
      url: '/teste/zod',
      payload: { id: 'texto' },
    });

    expect(resposta.statusCode).toBe(400);
    expect(resposta.json()).toEqual({
      erro: { codigo: 'ENTRADA_INVALIDA', mensagem: 'Dados da requisição inválidos.' },
    });
  });

  it('JSON malformado vira 400 ENTRADA_INVALIDA', async () => {
    app = buildApp({ config });
    app.post('/teste/json', async () => ({ ok: true }));
    const resposta = await app.inject({
      method: 'POST',
      url: '/teste/json',
      headers: { 'content-type': 'application/json' },
      payload: '{"id":',
    });

    expect(resposta.statusCode).toBe(400);
    expect(resposta.json().erro.codigo).toBe('ENTRADA_INVALIDA');
  });

  it('erro inesperado vira 500 sem vazar a mensagem interna', async () => {
    app = buildApp({ config });
    app.get('/teste/falha', async () => {
      throw new Error('detalhe interno com dado sensível');
    });
    const resposta = await app.inject({ method: 'GET', url: '/teste/falha' });

    expect(resposta.statusCode).toBe(500);
    expect(resposta.json()).toEqual({
      erro: { codigo: 'ERRO_INTERNO', mensagem: 'Erro interno. Tente novamente.' },
    });
    expect(resposta.body).not.toContain('sensível');
  });
});
