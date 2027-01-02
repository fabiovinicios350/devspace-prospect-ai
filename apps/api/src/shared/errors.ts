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
  /** A Sheets API recusou o acesso (403) ou não achou a planilha (404). */
  PLANILHA_SEM_ACESSO: 502,
  /** O cabeçalho da planilha não é o esperado (coluna movida ou renomeada). */
  PLANILHA_ESTRUTURA_INVALIDA: 502,
  SERVICO_INDISPONIVEL: 503,
} as const;

export type CodigoErro = keyof typeof CODIGOS_ERRO;

export interface CorpoErro {
  erro: {
    codigo: CodigoErro;
    mensagem: string;
    /** Dados para a tela resolver o erro (ex.: a versão atual da empresa num conflito). */
    detalhes?: unknown;
  };
}

/**
 * Código e mensagem de um erro, para log. Nunca registre o objeto de erro inteiro
 * de bibliotecas do Google: ele carrega a requisição (tokens, client secret, dados).
 */
export function resumirErro(erro: unknown): string {
  if (!(erro instanceof Error)) return 'erro desconhecido';
  const codigo = (erro as { code?: unknown }).code;
  const mensagem = erro.message.slice(0, 300);
  return typeof codigo === 'string' || typeof codigo === 'number'
    ? `${codigo}: ${mensagem}`
    : mensagem;
}

export class AppError extends Error {
  readonly statusCode: number;

  constructor(
    readonly codigo: CodigoErro,
    mensagem: string,
    options?: { cause?: unknown; detalhes?: unknown },
  ) {
    super(mensagem, options);
    this.name = 'AppError';
    this.statusCode = CODIGOS_ERRO[codigo];
    this.detalhes = options?.detalhes;
  }

  readonly detalhes: unknown;

  toBody(): CorpoErro {
    const erro: CorpoErro['erro'] = { codigo: this.codigo, mensagem: this.message };
    if (this.detalhes !== undefined) erro.detalhes = this.detalhes;
    return { erro };
  }
}
