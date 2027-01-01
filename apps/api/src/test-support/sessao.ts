import type { FastifyInstance } from 'fastify';
import { COOKIE_LOGIN, COOKIE_SESSAO } from '../modules/auth/session.js';

/** Faz o login completo com o GoogleFake e devolve o header Cookie da sessão. */
export async function entrar(app: FastifyInstance): Promise<string> {
  const inicio = await app.inject({ method: 'GET', url: '/auth/google' });
  const state = new URL(String(inicio.headers.location)).searchParams.get('state') ?? '';
  const login = inicio.cookies.find((c) => c.name === COOKIE_LOGIN);
  const retorno = await app.inject({
    method: 'GET',
    url: `/auth/google/callback?code=codigo&state=${state}`,
    headers: { cookie: `${COOKIE_LOGIN}=${login?.value ?? ''}` },
  });
  const sessao = retorno.cookies.find((c) => c.name === COOKIE_SESSAO);
  if (!sessao) throw new Error('login não criou a sessão');
  return `${COOKIE_SESSAO}=${sessao.value}`;
}
