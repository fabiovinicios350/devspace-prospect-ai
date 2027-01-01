import type { FastifyServerOptions } from 'fastify';
import type { Config } from '../config/env.js';

/** Níveis do pino → campo "severity" que o Cloud Logging entende. */
const SEVERIDADE: Record<string, string> = {
  trace: 'DEBUG',
  debug: 'DEBUG',
  info: 'INFO',
  warn: 'WARNING',
  error: 'ERROR',
  fatal: 'CRITICAL',
};

interface RequisicaoLogavel {
  method: string;
  url: string;
  id?: string;
}

/**
 * Registra método e caminho, sem a query string: ela pode trazer o código do login Google
 * e, nas próximas fases, termos de busca com nome de empresa.
 */
export function serializarRequisicao(request: RequisicaoLogavel): Record<string, unknown> {
  const fim = request.url.indexOf('?');
  return {
    method: request.method,
    url: fim === -1 ? request.url : request.url.slice(0, fim),
    ...(request.id ? { id: request.id } : {}),
  };
}

/**
 * Logs estruturados em JSON. Regra do projeto: nunca registrar nome, telefone ou texto
 * de mensagem; só ID da empresa e tipo de ação. Cabeçalhos de sessão são ocultados.
 */
export function buildLoggerOptions(config: Config): FastifyServerOptions['logger'] {
  if (config.NODE_ENV === 'test') {
    return false;
  }

  const base = {
    level: config.LOG_LEVEL,
    serializers: { req: serializarRequisicao },
    redact: {
      paths: [
        'req.headers.cookie',
        'req.headers.authorization',
        'res.headers["set-cookie"]',
      ],
      censor: '[oculto]',
    },
  };

  if (config.NODE_ENV === 'development') {
    return {
      ...base,
      transport: {
        target: 'pino-pretty',
        options: { translateTime: 'SYS:dd/mm/yyyy HH:MM:ss', ignore: 'pid,hostname' },
      },
    };
  }

  return {
    ...base,
    messageKey: 'message',
    timestamp: () => `,"time":"${new Date().toISOString()}"`,
    formatters: {
      level: (label: string) => ({ severity: SEVERIDADE[label] ?? 'DEFAULT' }),
    },
  };
}
