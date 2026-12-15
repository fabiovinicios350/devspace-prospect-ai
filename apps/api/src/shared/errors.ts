/**
 * Erros padronizados da API. Toda resposta de erro tem o formato
 * { erro: { codigo, mensagem } }, com a mensagem em português e sem dados de leads.
 * Novos códigos entram aqui conforme os módulos forem criados.
 */
export const CODIGOS_ERRO = {
  ENTRADA_INVALIDA: 400,
  NAO_AUTENTICADO: 401,
  ACESSO_NEGADO: 403,
  NAO_ENCONTRADO: 404,
  CONFLITO: 409,
  ERRO_INTERNO: 500,
  SERVICO_INDISPONIVEL: 503,
} as const;

export type CodigoErro = keyof typeof CODIGOS_ERRO;

export interface CorpoErro {
  erro: {
    codigo: CodigoErro;
    mensagem: string;
  };
}

export class AppError extends Error {
  readonly statusCode: number;

  constructor(
    readonly codigo: CodigoErro,
    mensagem: string,
    options?: { cause?: unknown },
  ) {
    super(mensagem, options);
    this.name = 'AppError';
    this.statusCode = CODIGOS_ERRO[codigo];
  }

  toBody(): CorpoErro {
    return { erro: { codigo: this.codigo, mensagem: this.message } };
  }
}
