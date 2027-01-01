import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { FastifyInstance, LightMyRequestResponse } from 'fastify';
import { buildApp } from '../../app.js';
import { configDeTeste } from '../../test-support/config.js';
import { GoogleFake } from '../../test-support/google-fake.js';
import { COOKIE_LOGIN, COOKIE_SESSAO, DURACAO_SESSAO_MS } from './session.js';

const ORIGEM = 'http://localhost:8080';
const INICIO = Date.UTC(2027, 0, 1, 12, 0, 0);

let app: FastifyInstance;
let google: GoogleFake;
let agora: number;

beforeEach(() => {
  google = new GoogleFake();
  agora = INICIO;
  app = buildApp({ config: configDeTeste(), google, agora: () => agora });
});

afterEach(async () => {
  await app.close();
});

function cookie(resposta: LightMyRequestResponse, nome: string) {
  return resposta.cookies.find((c) => c.name === nome);
}

async function iniciarLogin() {
  const resposta = await app.inject({ method: 'GET', url: '/auth/google' });
  const destino = new URL(String(resposta.headers.location));
  const state = destino.searchParams.get('state') ?? '';
  const login = cookie(resposta, COOKIE_LOGIN);
  return { resposta, state, cookieLogin: login ? `${COOKIE_LOGIN}=${login.value}` : '' };
}

async function retornoDoGoogle(query: string, cookieHeader: string) {
  return app.inject({
    method: 'GET',
    url: `/auth/google/callback?${query}`,
    headers: cookieHeader ? { cookie: cookieHeader } : {},
  });
}

async function entrar(): Promise<string> {
  const { state, cookieLogin } = await iniciarLogin();
  const resposta = await retornoDoGoogle(`code=codigo&state=${state}`, cookieLogin);
  const sessao = cookie(resposta, COOKIE_SESSAO);
  if (!sessao) throw new Error('login não criou a sessão');
  return `${COOKIE_SESSAO}=${sessao.value}`;
}

describe('GET /auth/google', () => {
  it('redireciona para o Google e guarda state e PKCE num cookie seguro de curta duração', async () => {
    const { resposta, state } = await iniciarLogin();

    expect(resposta.statusCode).toBe(302);
    expect(resposta.headers.location).toMatch(/^https:\/\/accounts\.google\.test\//);
    expect(state.length).toBeGreaterThanOrEqual(40);

    const login = cookie(resposta, COOKIE_LOGIN);
    expect(login).toMatchObject({ httpOnly: true, secure: true, sameSite: 'Lax', path: '/auth' });
    expect(login?.maxAge).toBe(600);
  });

  it('gera um state diferente a cada tentativa', async () => {
    const a = await iniciarLogin();
    const b = await iniciarLogin();
    expect(a.state).not.toBe(b.state);
  });
});

describe('GET /auth/google/callback', () => {
  it('e-mail permitido entra: cria sessão de 7 dias httpOnly, secure e SameSite=Lax', async () => {
    const { state, cookieLogin } = await iniciarLogin();
    const resposta = await retornoDoGoogle(`code=codigo&state=${state}`, cookieLogin);

    expect(resposta.statusCode).toBe(302);
    expect(resposta.headers.location).toBe('/api/me');
    expect(google.ultimoCodeVerifier).toBe('verificador-ficticio');

    const sessao = cookie(resposta, COOKIE_SESSAO);
    expect(sessao).toMatchObject({ httpOnly: true, secure: true, sameSite: 'Lax', path: '/' });
    expect(sessao?.maxAge).toBe(7 * 24 * 60 * 60);
    // O cookie do login pendente é apagado.
    expect(cookie(resposta, COOKIE_LOGIN)?.value).toBe('');
  });

  it('aceita o e-mail permitido com maiúsculas diferentes', async () => {
    google.identidade = { email: 'Dono@Exemplo.com.BR', emailVerificado: true };
    const { state, cookieLogin } = await iniciarLogin();
    const resposta = await retornoDoGoogle(`code=codigo&state=${state}`, cookieLogin);

    expect(resposta.statusCode).toBe(302);
    expect(cookie(resposta, COOKIE_SESSAO)).toBeDefined();
  });

  it('qualquer outro e-mail recebe 403 e não ganha sessão', async () => {
    google.identidade = { email: 'outra.pessoa@exemplo.com.br', emailVerificado: true };
    const { state, cookieLogin } = await iniciarLogin();
    const resposta = await retornoDoGoogle(`code=codigo&state=${state}`, cookieLogin);

    expect(resposta.statusCode).toBe(403);
    expect(resposta.json()).toEqual({
      erro: { codigo: 'ACESSO_NEGADO', mensagem: 'Esta conta Google não tem acesso ao painel.' },
    });
    expect(cookie(resposta, COOKIE_SESSAO)).toBeUndefined();
  });

  it('e-mail permitido mas não verificado pelo Google recebe 403', async () => {
    google.identidade = { email: 'dono@exemplo.com.br', emailVerificado: false };
    const { state, cookieLogin } = await iniciarLogin();
    const resposta = await retornoDoGoogle(`code=codigo&state=${state}`, cookieLogin);

    expect(resposta.statusCode).toBe(403);
    expect(cookie(resposta, COOKIE_SESSAO)).toBeUndefined();
  });

  it('state diferente do guardado é recusado (proteção contra CSRF no login)', async () => {
    const { cookieLogin } = await iniciarLogin();
    const resposta = await retornoDoGoogle('code=codigo&state=forjado', cookieLogin);

    expect(resposta.statusCode).toBe(400);
    expect(cookie(resposta, COOKIE_SESSAO)).toBeUndefined();
  });

  it('retorno sem o cookie do login pendente é recusado', async () => {
    const { state } = await iniciarLogin();
    const resposta = await retornoDoGoogle(`code=codigo&state=${state}`, '');

    expect(resposta.statusCode).toBe(400);
  });

  it('cookie do login pendente adulterado é recusado', async () => {
    const { state, cookieLogin } = await iniciarLogin();
    const resposta = await retornoDoGoogle(`code=codigo&state=${state}`, `${cookieLogin}x`);

    expect(resposta.statusCode).toBe(400);
  });

  it('login cancelado no Google devolve 401', async () => {
    const { state, cookieLogin } = await iniciarLogin();
    const resposta = await retornoDoGoogle(`error=access_denied&state=${state}`, cookieLogin);

    expect(resposta.statusCode).toBe(401);
    expect(resposta.json().erro.mensagem).toBe('Login cancelado no Google.');
  });

  it('falha ao falar com o Google devolve 401 sem sessão', async () => {
    google.falhar = true;
    const { state, cookieLogin } = await iniciarLogin();
    const resposta = await retornoDoGoogle(`code=codigo&state=${state}`, cookieLogin);

    expect(resposta.statusCode).toBe(401);
    expect(resposta.body).not.toContain('falha simulada');
    expect(cookie(resposta, COOKIE_SESSAO)).toBeUndefined();
  });
});

describe('rotas /api protegidas', () => {
  it('sem sessão: 401', async () => {
    const resposta = await app.inject({ method: 'GET', url: '/api/me' });

    expect(resposta.statusCode).toBe(401);
    expect(resposta.json()).toEqual({
      erro: {
        codigo: 'NAO_AUTENTICADO',
        mensagem: 'Faça login com a conta Google para continuar.',
      },
    });
  });

  it('com sessão válida: responde com o e-mail da sessão', async () => {
    const sessao = await entrar();
    const resposta = await app.inject({ method: 'GET', url: '/api/me', headers: { cookie: sessao } });

    expect(resposta.statusCode).toBe(200);
    expect(resposta.json()).toEqual({ email: 'dono@exemplo.com.br' });
  });

  it('rota /api inexistente sem sessão também dá 401 (não revela quais rotas existem)', async () => {
    const resposta = await app.inject({ method: 'GET', url: '/api/qualquer-coisa' });
    expect(resposta.statusCode).toBe(401);
  });

  it('query string não desvia o guarda', async () => {
    const resposta = await app.inject({ method: 'GET', url: '/api/me?x=/api/health' });
    expect(resposta.statusCode).toBe(401);
  });

  it('cookie de sessão adulterado: 401', async () => {
    const sessao = await entrar();
    const [nome, valor = ''] = sessao.split('=');
    const adulterado = `${nome}=${valor.slice(0, -2)}xx`;
    const resposta = await app.inject({
      method: 'GET',
      url: '/api/me',
      headers: { cookie: adulterado },
    });

    expect(resposta.statusCode).toBe(401);
  });

  it('cookie de sessão assinado com outra chave: 401', async () => {
    const outroApp = buildApp({
      config: configDeTeste({ SESSION_SECRET: 'outra-chave-ficticia-com-mais-de-32-caracteres' }),
      google: new GoogleFake(),
      agora: () => agora,
    });
    const sessao = await entrar();
    const resposta = await outroApp.inject({
      method: 'GET',
      url: '/api/me',
      headers: { cookie: sessao },
    });
    await outroApp.close();

    expect(resposta.statusCode).toBe(401);
  });

  it('sessão vencida depois de 7 dias: 401', async () => {
    const sessao = await entrar();
    agora = INICIO + DURACAO_SESSAO_MS - 1;
    const antes = await app.inject({ method: 'GET', url: '/api/me', headers: { cookie: sessao } });
    agora = INICIO + DURACAO_SESSAO_MS;
    const depois = await app.inject({ method: 'GET', url: '/api/me', headers: { cookie: sessao } });

    expect(antes.statusCode).toBe(200);
    expect(depois.statusCode).toBe(401);
  });

  it('sessão antiga cai se o e-mail permitido mudar', async () => {
    const sessao = await entrar();
    const appNovo = buildApp({
      config: configDeTeste({ ALLOWED_EMAIL: 'novo.dono@exemplo.com.br' }),
      google: new GoogleFake(),
      agora: () => agora,
    });
    const resposta = await appNovo.inject({
      method: 'GET',
      url: '/api/me',
      headers: { cookie: sessao },
    });
    await appNovo.close();

    expect(resposta.statusCode).toBe(401);
  });
});

describe('POST /auth/logout e verificação de origem', () => {
  it('sem cabeçalho Origin: 403', async () => {
    const resposta = await app.inject({ method: 'POST', url: '/auth/logout' });

    expect(resposta.statusCode).toBe(403);
    expect(resposta.json().erro.codigo).toBe('ACESSO_NEGADO');
  });

  it('de outra origem: 403', async () => {
    const resposta = await app.inject({
      method: 'POST',
      url: '/auth/logout',
      headers: { origin: 'https://site-malicioso.exemplo' },
    });

    expect(resposta.statusCode).toBe(403);
  });

  it('da origem do painel: 204 e apaga o cookie de sessão', async () => {
    const sessao = await entrar();
    const resposta = await app.inject({
      method: 'POST',
      url: '/auth/logout',
      headers: { origin: ORIGEM, cookie: sessao },
    });

    expect(resposta.statusCode).toBe(204);
    const apagado = cookie(resposta, COOKIE_SESSAO);
    expect(apagado?.value).toBe('');
  });
});
