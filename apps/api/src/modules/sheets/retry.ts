/**
 * Nova tentativa com espera crescente para falhas temporárias da Sheets API
 * (docs/INTEGRATIONS.md §1): 429, 5xx e quedas de rede. Até 3 novas tentativas.
 */

const CODIGOS_REDE = new Set([
  'ECONNRESET',
  'ETIMEDOUT',
  'ECONNREFUSED',
  'EAI_AGAIN',
  'EPIPE',
  'UND_ERR_SOCKET',
  'UND_ERR_CONNECT_TIMEOUT',
]);

/** Status HTTP de um erro da biblioteca do Google, quando houver. */
export function statusDoErro(erro: unknown): number | undefined {
  if (typeof erro !== 'object' || erro === null) return undefined;
  const e = erro as { status?: unknown; code?: unknown; response?: { status?: unknown } };
  for (const candidato of [e.status, e.response?.status, e.code]) {
    if (typeof candidato === 'number') return candidato;
    if (typeof candidato === 'string' && /^\d{3}$/.test(candidato)) return Number(candidato);
  }
  return undefined;
}

export function ehFalhaTemporaria(erro: unknown): boolean {
  const status = statusDoErro(erro);
  if (status !== undefined) return status === 429 || (status >= 500 && status <= 599);
  const codigo = (erro as { code?: unknown } | null)?.code;
  const causa = (erro as { cause?: { code?: unknown } } | null)?.cause?.code;
  return (
    (typeof codigo === 'string' && CODIGOS_REDE.has(codigo)) ||
    (typeof causa === 'string' && CODIGOS_REDE.has(causa))
  );
}

export interface OpcoesNovaTentativa {
  novasTentativas?: number;
  esperaInicialMs?: number;
  dormir?: (ms: number) => Promise<void>;
  aoTentarDeNovo?: (tentativa: number, erro: unknown) => void;
}

const dormirDeVerdade = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export async function comNovasTentativas<T>(
  operacao: () => Promise<T>,
  {
    novasTentativas = 3,
    esperaInicialMs = 500,
    dormir = dormirDeVerdade,
    aoTentarDeNovo,
  }: OpcoesNovaTentativa = {},
): Promise<T> {
  for (let tentativa = 0; ; tentativa++) {
    try {
      return await operacao();
    } catch (erro) {
      if (!ehFalhaTemporaria(erro) || tentativa >= novasTentativas) throw erro;
      aoTentarDeNovo?.(tentativa + 1, erro);
      await dormir(esperaInicialMs * 2 ** tentativa);
    }
  }
}
