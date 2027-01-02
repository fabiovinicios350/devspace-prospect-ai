import type { FastifyBaseLogger } from 'fastify';
import { AppError, resumirErro } from '../../shared/errors.js';
import {
  ABA_BASE,
  ABA_ESTRATEGIA,
  ABA_HISTORICO,
  COLUNAS_BASE,
  COLUNAS_ESTRATEGIA,
  COLUNAS_FORMULA_BASE,
  COLUNAS_HISTORICO,
  indiceDoCampo,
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
import type { CopiaLinha, GravacaoCelulas, Linhas, SheetsGateway, ValorCelula } from './sheets.gateway.js';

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

export interface OpcoesLeitura {
  /** Ignora o cache e lê a planilha agora (antes de gravar, para comparar com o que a tela leu). */
  fresca?: boolean;
}

/** Campos a gravar numa linha da Base, localizada pelo ID numa leitura recente. */
export interface GravacaoEmpresa {
  linha: number;
  campos: Partial<Record<CampoBase, ValorCelula>>;
}

/** Linha nova do Histórico. O ID do registro é gerado aqui (H-000001, H-000002...). */
export type NovoRegistro = Partial<Record<Exclude<CampoHistorico, 'idRegistro'>, ValorCelula>>;

export interface Planilha {
  lerBase(opcoes?: OpcoesLeitura): Promise<LeituraBase>;
  lerHistorico(opcoes?: OpcoesLeitura): Promise<RegistroHistorico[]>;
  lerEstrategia(): Promise<LeituraEstrategia>;
  /**
   * Roda a tarefa sem outra gravação no meio: reler, comparar e gravar acontecem em
   * sequência. Basta uma trava local, porque o serviço tem uma instância só.
   */
  exclusivo<T>(tarefa: () => Promise<T>): Promise<T>;
  /** Grava a Base e acrescenta a linha do Histórico numa única chamada: tudo ou nada. */
  registrar(gravacao: { base: GravacaoEmpresa; historico: NovoRegistro }): Promise<{ idRegistro: string }>;
  /**
   * Empresa nova: entra no fim da Base com ID = maior ID + 1, fórmulas F e G copiadas da linha
   * anterior, e a linha do Histórico na mesma chamada. Rodar dentro de `exclusivo`.
   */
  cadastrar(cadastro: {
    campos: CamposCadastro;
    historico: NovoRegistroCadastro;
  }): Promise<{ id: number; linha: number; idRegistro: string }>;
}

/** Campos de uma empresa nova (o ID é gerado pela própria camada). */
export type CamposCadastro = Partial<Record<Exclude<CampoBase, 'id'>, ValorCelula>>;
export type NovoRegistroCadastro = Omit<NovoRegistro, 'idEmpresa'>;

/** Fórmulas copiadas da linha anterior ao cadastrar (SPREADSHEET_SCHEMA §4, regra 5). */
const FORMULAS_COPIADAS_NO_CADASTRO = ['F', 'G'] as const;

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

/** Próximo ID do Histórico: maior número já usado + 1, no formato H-000001. */
export function proximoIdRegistro(registros: RegistroHistorico[]): string {
  const maior = registros.reduce((max, r) => {
    const numero = /^H-(\d+)$/.exec(r.idRegistro)?.[1];
    return numero === undefined ? max : Math.max(max, Number(numero));
  }, 0);
  return `H-${String(maior + 1).padStart(6, '0')}`;
}

/** Converte a falha da Sheets API na mensagem que a tela vai mostrar. */
export function traduzirFalha(erro: unknown, operacao: 'ler' | 'gravar' = 'ler'): AppError {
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
      operacao === 'ler'
        ? 'A planilha não respondeu. Tente de novo em instantes.'
        : 'A planilha não respondeu e nada foi registrado. Tente de novo em instantes.',
      { cause: erro },
    );
  }
  const mensagem =
    operacao === 'ler'
      ? 'Não foi possível ler a planilha. Tente de novo.'
      : 'Não foi possível gravar na planilha. Nada foi registrado; tente de novo.';
  return new AppError('ERRO_INTERNO', mensagem, { cause: erro });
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
  function lerComCache(intervalo: string, { fresca = false }: OpcoesLeitura = {}): Promise<Linhas> {
    const existente = cache.get(intervalo);
    if (!fresca && existente && existente.expiraEm > agora()) return existente.valor;

    const valor = lerComFalhasTratadas(intervalo);
    cache.set(intervalo, { expiraEm: agora() + cacheMs, valor });
    // Falha não fica no cache: a próxima chamada tenta de novo.
    valor.catch(() => cache.delete(intervalo));
    return valor;
  }

  let fila: Promise<unknown> = Promise.resolve();
  function exclusivo<T>(tarefa: () => Promise<T>): Promise<T> {
    const resultado = fila.then(tarefa, tarefa);
    fila = resultado.catch(() => undefined);
    return resultado;
  }

  function gravacoesDaBase(
    { linha, campos }: GravacaoEmpresa,
    { permitirId = false }: { permitirId?: boolean } = {},
  ): GravacaoCelulas[] {
    if (linha <= LINHA_CABECALHO_BASE) throw new AppError('ERRO_INTERNO', 'Linha da Base inválida.');
    return Object.entries(campos).map(([campo, valor]) => {
      const coluna = indiceDoCampo(COLUNAS_BASE, campo as CampoBase);
      const letra = COLUNAS_BASE[coluna]?.letra ?? '';
      // Proteção que não depende de quem chama: fórmulas nunca são gravadas, e o ID só
      // no cadastro de uma empresa nova.
      if (COLUNAS_FORMULA_BASE.has(letra) || (campo === 'id' && !permitirId)) {
        throw new AppError('ERRO_INTERNO', `O painel não grava a coluna ${letra} da Base.`);
      }
      return { aba: ABA_BASE, linha, coluna, valores: [valor as ValorCelula] };
    });
  }

  async function registrar({ base, historico }: { base: GravacaoEmpresa; historico: NovoRegistro }) {
    return gravarComHistorico(gravacoesDaBase(base), [], historico);
  }

  async function cadastrar({ campos, historico }: { campos: CamposCadastro; historico: NovoRegistroCadastro }) {
    const linhasBase = await lerComCache(intervaloBase(), { fresca: true });
    const { empresas } = converterBase(linhasBase);
    const id = empresas.reduce((maior, e) => Math.max(maior, e.id), 0) + 1;
    // A leitura vem até a última linha com conteúdo (o cabeçalho é a primeira): a nova vai logo
    // depois, no fim. Nunca no meio, nunca reordenando.
    const linha = LINHA_CABECALHO_BASE + Math.max(linhasBase.length, 1);
    const anterior = linha - 1;

    const gravacoes = gravacoesDaBase({ linha, campos: { ...campos, id: { numero: id } } }, { permitirId: true });
    // Pontuação e Classificação (F e G) são fórmulas: vêm copiadas da linha anterior, e a
    // formatação da linha inteira também, para datas e textos aparecerem como nas outras.
    const copias: CopiaLinha[] =
      anterior > LINHA_CABECALHO_BASE
        ? [
            { aba: ABA_BASE, deLinha: anterior, paraLinha: linha, colunas: [0, COLUNAS_BASE.length - 1], colar: 'formato' },
            ...FORMULAS_COPIADAS_NO_CADASTRO.map((letra): CopiaLinha => {
              const coluna = COLUNAS_BASE.findIndex((c) => c.letra === letra);
              return { aba: ABA_BASE, deLinha: anterior, paraLinha: linha, colunas: [coluna, coluna], colar: 'formulas' };
            }),
          ]
        : [];
    const { idRegistro } = await gravarComHistorico(gravacoes, copias, { ...historico, idEmpresa: { numero: id } });
    return { id, linha, idRegistro };
  }

  async function gravarComHistorico(gravacoesBase: GravacaoCelulas[], copias: CopiaLinha[], historico: NovoRegistro) {
    const linhasHistorico = await lerComCache(intervaloHistorico(), { fresca: true });
    const idRegistro = proximoIdRegistro(converterHistorico(linhasHistorico));
    // A leitura vem até a última linha com conteúdo; a nova entra logo depois, no fim.
    const linhaNova = LINHA_CABECALHO_HISTORICO + Math.max(linhasHistorico.length, 1);
    const registro: Partial<Record<CampoHistorico, ValorCelula>> = {
      ...historico,
      idRegistro: { texto: idRegistro },
    };
    const gravacoes: GravacaoCelulas[] = [
      ...gravacoesBase,
      {
        aba: ABA_HISTORICO,
        linha: linhaNova,
        coluna: 0,
        valores: COLUNAS_HISTORICO.map((c) => registro[c.campo] ?? { texto: '' }),
      },
    ];

    try {
      // Regravar as mesmas células dá o mesmo resultado: repetir depois de uma falha é seguro.
      await comNovasTentativas(() => gateway.gravar(gravacoes, copias), {
        ...novaTentativa,
        aoTentarDeNovo: (tentativa, erro) =>
          log.warn({ tentativa, motivo: resumirErro(erro) }, 'sheets: nova tentativa de gravação'),
      });
    } catch (erro) {
      const falha = traduzirFalha(erro, 'gravar');
      log.error({ codigo: falha.codigo, motivo: resumirErro(erro) }, 'sheets: falha na gravação');
      throw falha;
    } finally {
      // Depois de gravar (ou de uma falha), a próxima leitura vem da planilha.
      cache.clear();
    }
    return { idRegistro };
  }

  return {
    async lerBase(opcoes) {
      const leitura = converterBase(await lerComCache(intervaloBase(), opcoes));
      if (leitura.linhasIgnoradas.length > 0) {
        log.warn({ linhas: leitura.linhasIgnoradas }, 'base: linhas sem ID válido ignoradas');
      }
      return leitura;
    },
    async lerHistorico(opcoes) {
      return converterHistorico(await lerComCache(intervaloHistorico(), opcoes));
    },
    async lerEstrategia() {
      return converterEstrategia(await lerComCache(intervaloEstrategia()));
    },
    exclusivo,
    registrar,
    cadastrar,
  };
}
