import { randomBytes, timingSafeEqual } from 'node:crypto';
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import type { Config } from '../../config/env.js';
import { AppError } from '../../shared/errors.js';
import { CAMINHO_RETORNO_LOGIN, type GoogleOidc } from './google-oidc.js';
import {
  apagarLoginPendente,
  apagarSessao,
  gravarLoginPendente,
  gravarSessao,
  lerLoginPendente,
} from './session.js';

export interface AuthDeps {
  config: Config;
  google: GoogleOidc;
  agora: () => number;
}

/**
 * Para onde o navegador vai depois do login. Enquanto o front-end não existe,
 * mostra o /api/me; quando a tela existir, passa a ser "/".
 */
export const DESTINO_APOS_LOGIN = '/api/me';

const retornoSchema = z.object({
  code: z.string().min(1).optional(),
  state: z.string().min(1).optional(),
  error: z.string().optional(),
});

/** Código e mensagem do erro, sem os objetos de requisição e resposta. */
export function resumirErro(erro: unknown): string {
  if (!(erro instanceof Error)) return 'erro desconhecido';
  const codigo = (erro as { code?: unknown }).code;
  const mensagem = erro.message.slice(0, 300);
  return typeof codigo === 'string' ? `${codigo}: ${mensagem}` : mensagem;
}

function iguais(a: string, b: string): boolean {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  return ba.length === bb.length && timingSafeEqual(ba, bb);
}

export async function authRoutes(app: FastifyInstance, deps: AuthDeps): Promise<void> {
  const { config, google, agora } = deps;

  // Início do login: a futura tela só precisa de um botão que leve para cá.
  app.get('/auth/google', async (_request, reply) => {
    const state = randomBytes(32).toString('base64url');
    const { url, codeVerifier } = await google.iniciarLogin(state);
    gravarLoginPendente(reply, { state, codeVerifier });
    return reply.redirect(url);
  });

  app.get(CAMINHO_RETORNO_LOGIN, async (request, reply) => {
    const pendente = lerLoginPendente(request);
    apagarLoginPendente(reply);

    const query = retornoSchema.safeParse(request.query);
    if (!query.success) {
      throw new AppError('ENTRADA_INVALIDA', 'Retorno do login inválido. Tente entrar de novo.');
    }
    if (query.data.error) {
      throw new AppError('NAO_AUTENTICADO', 'Login cancelado no Google.');
    }
    const { code, state } = query.data;
    if (!pendente || !code || !state || !iguais(state, pendente.state)) {
      throw new AppError('ENTRADA_INVALIDA', 'Login expirado ou inválido. Tente entrar de novo.');
    }

    let identidade;
    try {
      identidade = await google.concluirLogin(code, pendente.codeVerifier);
    } catch (erro) {
      // Só o motivo: o objeto de erro da biblioteca carrega a requisição ao Google,
      // que pode conter o código do login e o client secret.
      request.log.warn({ motivo: resumirErro(erro) }, 'falha ao concluir o login Google');
      throw new AppError(
        'NAO_AUTENTICADO',
        'Não foi possível concluir o login com o Google. Tente de novo.',
      );
    }

    const email = identidade.email.trim().toLowerCase();
    if (!identidade.emailVerificado || email !== config.ALLOWED_EMAIL) {
      // Não registra o e-mail recusado: log sem dados pessoais.
      request.log.warn('login recusado: e-mail não permitido');
      throw new AppError('ACESSO_NEGADO', 'Esta conta Google não tem acesso ao painel.');
    }

    gravarSessao(reply, email, agora());
    request.log.info('login concluído');
    return reply.redirect(DESTINO_APOS_LOGIN);
  });

  app.post('/auth/logout', async (_request, reply) => {
    apagarSessao(reply);
    return reply.status(204).send();
  });

  // Protegida pelo guarda de sessão (tudo em /api exige login).
  app.get('/api/me', async (request) => ({ email: request.sessao?.email }));
}
