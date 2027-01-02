import type {
  CorpoCadastro,
  CorpoEdicao,
  EmpresaParecida,
  ResultadoCadastro,
  CorpoErro,
  DetalheEmpresa,
  RespostaEmpresas,
  RespostaMe,
  ResultadoEdicao,
} from './tipos';

export class ErroApi extends Error {
  constructor(
    readonly codigo: string,
    mensagem: string,
    readonly status: number,
    /** Dados que o back-end manda para resolver o erro (ex.: a versão atual num conflito). */
    readonly detalhes?: unknown,
  ) {
    super(mensagem);
  }
}

/** Sem sessão, o painel vai direto para o login Google (não há tela de login própria). */
export function irParaLogin(): void {
  window.location.assign('/auth/google');
}

function ehCorpoErro(valor: unknown): valor is CorpoErro {
  return (
    typeof valor === 'object' &&
    valor !== null &&
    'erro' in valor &&
    typeof (valor as CorpoErro).erro?.mensagem === 'string'
  );
}

async function pedir<T>(caminho: string, init: RequestInit = {}): Promise<T> {
  let resposta: Response;
  try {
    resposta = await fetch(caminho, {
      credentials: 'same-origin',
      ...init,
      headers: { accept: 'application/json', ...init.headers },
    });
  } catch {
    throw new ErroApi('SEM_CONEXAO', 'Não foi possível falar com o servidor. Confira a conexão e tente de novo.', 0);
  }

  if (resposta.status === 401) {
    irParaLogin();
    throw new ErroApi('NAO_AUTENTICADO', 'Sua sessão expirou. Entrando de novo…', 401);
  }
  if (resposta.status === 204) return undefined as T;

  const corpo: unknown = await resposta.json().catch(() => null);
  if (!resposta.ok) {
    if (ehCorpoErro(corpo)) {
      throw new ErroApi(corpo.erro.codigo, corpo.erro.mensagem, resposta.status, corpo.erro.detalhes);
    }
    throw new ErroApi('ERRO_INTERNO', 'Erro inesperado no servidor. Tente de novo.', resposta.status);
  }
  return corpo as T;
}

export const api = {
  me: () => pedir<RespostaMe>('/api/me'),
  empresas: () => pedir<RespostaEmpresas>('/api/empresas'),
  empresa: (id: number) => pedir<DetalheEmpresa>(`/api/empresas/${id}`),
  cadastrarEmpresa: (corpo: CorpoCadastro) =>
    pedir<ResultadoCadastro>('/api/empresas', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(corpo),
    }),
  parecidas: (consulta: { nome: string; numero: string }) =>
    pedir<{ parecidas: EmpresaParecida[] }>(`/api/empresas/parecidas?${new URLSearchParams(consulta)}`),
  editarEmpresa: (id: number, corpo: CorpoEdicao) =>
    pedir<ResultadoEdicao>(`/api/empresas/${id}`, {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(corpo),
    }),
  sair: () => pedir<void>('/auth/logout', { method: 'POST' }),
};
