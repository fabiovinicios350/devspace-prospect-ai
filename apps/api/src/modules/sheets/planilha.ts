import type { FastifyBaseLogger } from 'fastify';
import { AppError, resumirErro } from '../../shared/errors.js';
import {
  ABA_BASE,
  ABA_ESTRATEGIA,
  ABA_HISTORICO,
  COLUNAS_BASE,
  COLUNAS_ESTRATEGIA,
  COLUNAS_HISTORICO,
  intervaloBase,
  intervaloEstrategia,
  intervaloHistorico,
  LINHA_CABECALHO_BASE,
  LINHA_CABECALHO_ESTRATEGIA,
  LINHA_CABECALHO_HISTORICO,
  normalizarCabecalho,
  type CampoBase,
  type CampoEstrategia,
  type CampoHistorico,
  type Coluna,
} from './colunas.js';
import { comNovasTentativas, statusDoErro, type OpcoesNovaTentativa } from './retry.js';
import type { Linhas, SheetsGateway } from './sheets.gateway.js';

type CamposTexto<C extends string, Especiais extends string> = Record<Exclude<C, Especiais>, string>;

/** Uma linha da Base de leads. `linha` é o número da linha na planilha (para gravar depois). */
export interface Empresa
  extends CamposTexto<CampoBase, 'id' | 'pontuacao' | 'naoContatar'> {
  linha: number;
  id: number;
  pontuacao: number | null;
  naoContatar: boolean;
}

/** Uma linha da aba Histórico de Prospecção. */
export interface RegistroHistorico
  extends CamposTexto<CampoHistorico, 'idEmpresa' | 'envioRegistrado'> {
  linha: number;
  idEmpresa: number | null;
  envioRegistrado: boolean;
}

export interface LeituraBase {
  empresas: Empresa[];
  /** Linhas com conteúdo mas sem ID numérico válido: não entram no painel. */
  linhasIgnoradas: number[];
}

/** Estratégia comercial de um segmento (aba Estratégia comercial). */
export type Estrategia = Record<CampoEstrategia, string>;

export interface LeituraEstrategia {
  estrategias: Estrategia[];
  /** "Princípios da abordagem", sem o marcador ▸. */
  principios: string[];
}

export interface Planilha {
  lerBase(): Promise<LeituraBase>;
  lerHistorico(): Promise<RegistroHistorico[]>;
  lerEstrategia(): Promise<LeituraEstrategia>;
}

export interface OpcoesPlanilha {
  log: FastifyBaseLogger;
  agora?: () => number;
  /** Validade do cache de leitura. Padrão: 5 segundos (INTEGRATIONS.md §1). */
  cacheMs?: number;
  novaTentativa?: OpcoesNovaTentativa;
}

// ---------- conversões ----------

function inteiroPositivo(texto: string): number | null {
  const limpo = texto.trim();
  return /^\d+$/.test(limpo) && Number(limpo) > 0 ? Number(limpo) : null;
}

/** Aceita "85", "85,5" e "1.234,5" (formato brasileiro) e "85.5". */
function numero(texto: string): number | null {
  const bruto = texto.trim();
  const limpo = bruto.includes(',') ? bruto.replace(/\./g, '').replace(',', '.') : bruto;
  if (limpo === '') return null;
  const valor = Number(limpo);
  return Number.isFinite(valor) ? valor : null;
}

function simNao(texto: string): boolean {
  return texto.trim().toLowerCase() === 'sim';
}

function conferirCabecalho<C extends string>(
  aba: string,
  linhaCabecalho: number,
  colunas: readonly Coluna<C>[],
  cabecalhoReal: string[] | undefined,
): void {
  const divergentes = colunas.flatMap((coluna, indice) => {
    if (coluna.cabecalho === null) return [];
    const real = normalizarCabecalho(cabecalhoReal?.[indice] ?? '');
    return real === normalizarCabecalho(coluna.cabecalho)
      ? []
      : [`${coluna.letra} ("${coluna.cabecalho}")`];
  });

  if (divergentes.length > 0) {
    throw new AppError(
      'PLANILHA_ESTRUTURA_INVALIDA',
      `A aba "${aba}" mudou de estrutura: confira o cabeçalho na linha ${linhaCabecalho}, ` +
        `colunas ${divergentes.slice(0, 5).join(', ')}${divergentes.length > 5 ? ' e outras' : ''}.`,
    );
  }
}

function celulas<C extends string>(colunas: readonly Coluna<C>[], linha: string[]): Record<C, string> {
  const resultado = {} as Record<C, string>;
  colunas.forEach((coluna, indice) => {
    if (coluna.campo !== null) resultado[coluna.campo] = (linha[indice] ?? '').trim();
  });
  return resultado;
}

function linhaVazia(linha: string[]): boolean {
  return linha.every((celula) => celula.trim() === '');
}

export function converterBase(linhas: Linhas): LeituraBase {
  const [cabecalho, ...dados] = linhas;
  conferirCabecalho(ABA_BASE, LINHA_CABECALHO_BASE, COLUNAS_BASE, cabecalho);

  const empresas: Empresa[] = [];
  const linhasIgnoradas: number[] = [];

  dados.forEach((linha, indice) => {
    const numeroLinha = LINHA_CABECALHO_BASE + 1 + indice;
    if (linhaVazia(linha)) return;

    const bruto = celulas(COLUNAS_BASE, linha);
    const id = inteiroPositivo(bruto.id);
    if (id === null) {
      linhasIgnoradas.push(numeroLinha);
      return;
    }
    empresas.push({
      ...bruto,
      linha: numeroLinha,
      id,
      pontuacao: numero(bruto.pontuacao),
      naoContatar: simNao(bruto.naoContatar),
    });
  });

  return { empresas, linhasIgnoradas };
}

export function converterHistorico(linhas: Linhas): RegistroHistorico[] {
  const [cabecalho, ...dados] = linhas;
  conferirCabecalho(ABA_HISTORICO, LINHA_CABECALHO_HISTORICO, COLUNAS_HISTORICO, cabecalho);

  const registros: RegistroHistorico[] = [];
  dados.forEach((linha, indice) => {
    const bruto = celulas(COLUNAS_HISTORICO, linha);
    if (bruto.idRegistro === '') return;
    registros.push({
      ...bruto,
      linha: LINHA_CABECALHO_HISTORICO + 1 + indice,
      idEmpresa: inteiroPositivo(bruto.idEmpresa),
      envioRegistrado: simNao(bruto.envioRegistrado),
    });
  });
  return registros;
}

/**
 * A tabela de estratégias vai até a primeira linha de uma célula só ("Princípios da
 * abordagem"); as linhas seguintes com texto são os princípios.
 */
export function converterEstrategia(linhas: Linhas): LeituraEstrategia {
  const [cabecalho, ...dados] = linhas;
  conferirCabecalho(ABA_ESTRATEGIA, LINHA_CABECALHO_ESTRATEGIA, COLUNAS_ESTRATEGIA, cabecalho);

  const estrategias: Estrategia[] = [];
  const principios: string[] = [];
  let naTabela = true;
  for (const linha of dados) {
    const preenchidas = linha.filter((c) => c.trim() !== '').length;
    if (preenchidas === 0) continue;
    if (naTabela && preenchidas === 1 && (linha[0] ?? '').trim() !== '' && linha.length <= 1) {
      naTabela = false;
      continue;
    }
    if (naTabela) {
      const estrategia = celulas(COLUNAS_ESTRATEGIA, linha);
      if (estrategia.segmento !== '') estrategias.push(estrategia);
    } else {
      principios.push((linha[0] ?? '').replace(/^[▸•\-\s]+/u, '').trim());
    }
  }
  return { estrategias, principios: principios.filter(Boolean) };
}

// ---------- falhas ----------

/** Converte a falha da Sheets API na mensagem que a tela vai mostrar. */
export function traduzirFalha(erro: unknown): AppError {
  if (erro instanceof AppError) return erro;
  const status = statusDoErro(erro);
  if (status === 403 || status === 404) {
    return new AppError(
      'PLANILHA_SEM_ACESSO',
      'O painel não conseguiu acessar a planilha. Confira se ela continua compartilhada com a conta de serviço.',
      { cause: erro },
    );
  }
  if (status === 429 || (status !== undefined && status >= 500)) {
    return new AppError(
      'SERVICO_INDISPONIVEL',
      'A planilha não respondeu. Tente de novo em instantes.',
      { cause: erro },
    );
  }
  return new AppError('ERRO_INTERNO', 'Não foi possível ler a planilha. Tente de novo.', {
    cause: erro,
  });
}

// ---------- serviço com cache ----------

export function criarPlanilha(gateway: SheetsGateway, opcoes: OpcoesPlanilha): Planilha {
  const { log, agora = Date.now, cacheMs = 5_000, novaTentativa } = opcoes;
  const cache = new Map<string, { expiraEm: number; valor: Promise<Linhas> }>();

  async function lerComFalhasTratadas(intervalo: string): Promise<Linhas> {
    try {
      const [linhas] = await comNovasTentativas(() => gateway.lerIntervalos([intervalo]), {
        ...novaTentativa,
        aoTentarDeNovo: (tentativa, erro) =>
          log.warn({ tentativa, motivo: resumirErro(erro) }, 'sheets: nova tentativa'),
      });
      return linhas ?? [];
    } catch (erro) {
      const falha = traduzirFalha(erro);
      log.error({ codigo: falha.codigo, motivo: resumirErro(erro) }, 'sheets: falha na leitura');
      throw falha;
    }
  }

  /** Leituras iguais dentro da validade reaproveitam a mesma resposta (e a mesma chamada). */
  function lerComCache(intervalo: string): Promise<Linhas> {
    const existente = cache.get(intervalo);
    if (existente && existente.expiraEm > agora()) return existente.valor;

    const valor = lerComFalhasTratadas(intervalo);
    cache.set(intervalo, { expiraEm: agora() + cacheMs, valor });
    // Falha não fica no cache: a próxima chamada tenta de novo.
    valor.catch(() => cache.delete(intervalo));
    return valor;
  }

  return {
    async lerBase() {
      const leitura = converterBase(await lerComCache(intervaloBase()));
      if (leitura.linhasIgnoradas.length > 0) {
        log.warn({ linhas: leitura.linhasIgnoradas }, 'base: linhas sem ID válido ignoradas');
      }
      return leitura;
    },
    async lerHistorico() {
      return converterHistorico(await lerComCache(intervaloHistorico()));
    },
    async lerEstrategia() {
      return converterEstrategia(await lerComCache(intervaloEstrategia()));
    },
  };
}
