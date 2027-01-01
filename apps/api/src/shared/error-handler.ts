import type { FastifyError, FastifyInstance, FastifyRequest } from 'fastify';
import { ZodError } from 'zod';
import { AppError, type CorpoErro } from './errors.js';

/**
 * Converte qualquer erro no formato padrão { erro: { codigo, mensagem } }.
 * Detalhes internos (stack, mensagens de bibliotecas) vão só para o log, nunca para a resposta.
 */
export interface OpcoesErros {
  /** Quando o front está sendo servido: páginas do app recebem o index.html em vez do 404. */
  paginaDoApp?: (request: FastifyRequest) => boolean;
}

export function registerErrorHandlers(app: FastifyInstance, { paginaDoApp }: OpcoesErros = {}): void {
  app.setErrorHandler<FastifyError | Error>((error, request, reply) => {
    if (error instanceof AppError) {
      if (error.statusCode >= 500) {
        request.log.error({ err: error }, 'erro da aplicação');
      }
      return reply.status(error.statusCode).send(error.toBody());
    }

    if (error instanceof ZodError) {
      const corpo: CorpoErro = {
        erro: { codigo: 'ENTRADA_INVALIDA', mensagem: 'Dados da requisição inválidos.' },
      };
      return reply.status(400).send(corpo);
    }

    // Erros do próprio Fastify (JSON malformado, corpo grande demais etc.) trazem statusCode 4xx.
    const status = 'statusCode' in error ? error.statusCode : undefined;
    if (typeof status === 'number' && status >= 400 && status < 500) {
      const corpo: CorpoErro = {
        erro: { codigo: 'ENTRADA_INVALIDA', mensagem: 'Requisição inválida.' },
      };
      return reply.status(status).send(corpo);
    }

    request.log.error({ err: error }, 'erro inesperado');
    const corpo: CorpoErro = {
      erro: { codigo: 'ERRO_INTERNO', mensagem: 'Erro interno. Tente novamente.' },
    };
    return reply.status(500).send(corpo);
  });

  app.setNotFoundHandler((request, reply) => {
    if (paginaDoApp?.(request)) {
      return reply.header('cache-control', 'no-cache').sendFile('index.html');
    }
    const corpo: CorpoErro = {
      erro: { codigo: 'NAO_ENCONTRADO', mensagem: 'Recurso não encontrado.' },
    };
    return reply.status(404).send(corpo);
  });
}
