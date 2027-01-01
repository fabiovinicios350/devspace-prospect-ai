import type { FastifyInstance, FastifyRequest } from 'fastify';
import type { Config } from '../../config/env.js';
import { AppError } from '../../shared/errors.js';
import { lerSessao, type Sessao } from './session.js';

declare module 'fastify' {
  interface FastifyRequest {
    /** Preenchida pelo guarda de sessão nas rotas protegidas. */
    sessao: Sessao | null;
  }
}

/**
 * Rotas /api que não exigem login. Negado por padrão: toda rota nova em /api
 * nasce protegida, sem precisar lembrar de marcar.
 */
const ROTAS_PUBLICAS = new Set(['/api/health']);

const METODOS_SEGUROS = new Set(['GET', 'HEAD', 'OPTIONS']);

function caminho(request: FastifyRequest): string {
  const url = request.url;
  const fim = url.indexOf('?');
  return fim === -1 ? url : url.slice(0, fim);
}

export function exigeSessao(path: string): boolean {
  const ehApi = path === '/api' || path.startsWith('/api/');
  return ehApi && !ROTAS_PUBLICAS.has(path);
}

export function registerGuards(app: FastifyInstance, config: Config, agora: () => number): void {
  app.decorateRequest('sessao', null);

  // Proteção contra CSRF, além do SameSite=Lax: quem altera dados precisa vir do próprio painel.
  app.addHook('onRequest', async (request) => {
    if (METODOS_SEGUROS.has(request.method)) return;
    if (request.headers.origin !== config.APP_BASE_URL) {
      throw new AppError('ACESSO_NEGADO', 'Origem da requisição não permitida.');
    }
  });

  app.addHook('onRequest', async (request) => {
    if (!exigeSessao(caminho(request))) return;
    const sessao = lerSessao(request, agora());
    // Confere o e-mail de novo a cada requisição: se ALLOWED_EMAIL mudar, sessões antigas caem.
    if (!sessao || sessao.email !== config.ALLOWED_EMAIL) {
      throw new AppError('NAO_AUTENTICADO', 'Faça login com a conta Google para continuar.');
    }
    request.sessao = sessao;
  });
}
