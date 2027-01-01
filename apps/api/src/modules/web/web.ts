import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { FastifyStaticOptions } from '@fastify/static';
import type { FastifyRequest } from 'fastify';

/** Build do front (apps/web/dist), relativo a este arquivo em src/ ou dist/. */
export function pastaWebPadrao(): string | undefined {
  const pasta = fileURLToPath(new URL('../../../../web/dist/', import.meta.url));
  return existsSync(`${pasta}index.html`) ? pasta : undefined;
}

/**
 * Serve o build do front (um único serviço no Cloud Run). Arquivos de /assets têm nome com
 * hash e ficam em cache longo; index.html nunca fica em cache, para a versão nova valer na hora.
 * Registrado na raiz (sem encapsular) para o sendFile valer também no 404 das páginas do app.
 */
export function opcoesWeb(pasta: string): FastifyStaticOptions {
  return {
    root: pasta,
    wildcard: false,
    index: false,
    cacheControl: false,
    setHeaders(reply, caminho) {
      const imutavel = /[\\/]assets[\\/]/.test(caminho);
      reply.header('cache-control', imutavel ? 'public, max-age=31536000, immutable' : 'no-cache');
    },
  };
}

/** Rotas do próprio front (/, /empresas…): qualquer GET fora de /api e /auth. */
export function ehPaginaDoApp(request: FastifyRequest): boolean {
  const caminho = request.url.split('?')[0] ?? '';
  return (
    request.method === 'GET' &&
    caminho !== '/api' &&
    !caminho.startsWith('/api/') &&
    !caminho.startsWith('/auth/') &&
    !/\.[a-z0-9]+$/i.test(caminho)
  );
}
