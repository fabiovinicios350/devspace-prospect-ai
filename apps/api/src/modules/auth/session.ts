import type { CookieSerializeOptions } from '@fastify/cookie';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { z } from 'zod';

/**
 * Sessão sem estado no servidor: o cookie carrega o e-mail e a validade, assinado com
 * HMAC (SESSION_SECRET). Resiste à escala a zero do Cloud Run, sem banco.
 * Para derrubar todas as sessões, troque o SESSION_SECRET.
 */
export const COOKIE_SESSAO = 'sessao';
export const DURACAO_SESSAO_MS = 7 * 24 * 60 * 60 * 1000;

export const COOKIE_LOGIN = 'login_google';
export const DURACAO_LOGIN_MS = 10 * 60 * 1000;

const sessaoSchema = z.object({ email: z.string(), exp: z.number() });
const loginSchema = z.object({ state: z.string(), codeVerifier: z.string() });

export type Sessao = z.infer<typeof sessaoSchema>;
export type LoginPendente = z.infer<typeof loginSchema>;

function opcoesCookie(maxAgeMs: number, path = '/'): CookieSerializeOptions {
  return {
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    path,
    maxAge: Math.floor(maxAgeMs / 1000),
    signed: true,
  };
}

function codificar(valor: unknown): string {
  return Buffer.from(JSON.stringify(valor), 'utf8').toString('base64url');
}

function lerAssinado<T>(request: FastifyRequest, nome: string, schema: z.ZodType<T>): T | null {
  const bruto = request.cookies[nome];
  if (!bruto) return null;
  const assinado = request.unsignCookie(bruto);
  if (!assinado.valid || assinado.value === null) return null;
  try {
    const json: unknown = JSON.parse(Buffer.from(assinado.value, 'base64url').toString('utf8'));
    const resultado = schema.safeParse(json);
    return resultado.success ? resultado.data : null;
  } catch {
    return null;
  }
}

export function gravarSessao(reply: FastifyReply, email: string, agora: number): void {
  const sessao: Sessao = { email, exp: agora + DURACAO_SESSAO_MS };
  reply.setCookie(COOKIE_SESSAO, codificar(sessao), opcoesCookie(DURACAO_SESSAO_MS));
}

/** Devolve a sessão só se a assinatura confere e a validade não passou. */
export function lerSessao(request: FastifyRequest, agora: number): Sessao | null {
  const sessao = lerAssinado(request, COOKIE_SESSAO, sessaoSchema);
  if (!sessao || sessao.exp <= agora) return null;
  return sessao;
}

export function apagarSessao(reply: FastifyReply): void {
  reply.clearCookie(COOKIE_SESSAO, { path: '/' });
}

export function gravarLoginPendente(reply: FastifyReply, login: LoginPendente): void {
  reply.setCookie(COOKIE_LOGIN, codificar(login), opcoesCookie(DURACAO_LOGIN_MS, '/auth'));
}

export function lerLoginPendente(request: FastifyRequest): LoginPendente | null {
  return lerAssinado(request, COOKIE_LOGIN, loginSchema);
}

export function apagarLoginPendente(reply: FastifyReply): void {
  reply.clearCookie(COOKIE_LOGIN, { path: '/auth' });
}
