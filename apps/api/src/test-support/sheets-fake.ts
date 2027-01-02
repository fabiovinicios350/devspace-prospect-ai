import {
  ABA_BASE,
  ABA_HISTORICO,
  LINHA_CABECALHO_BASE,
  LINHA_CABECALHO_HISTORICO,
  COLUNAS_BASE,
  COLUNAS_ESTRATEGIA,
  COLUNAS_HISTORICO,
  intervaloBase,
  intervaloEstrategia,
  intervaloHistorico,
  type CampoBase,
  type CampoEstrategia,
  type CampoHistorico,
  type Coluna,
} from '../modules/sheets/colunas.js';
import type { CopiaLinha, GravacaoCelulas, Linhas, SheetsGateway, ValorCelula } from '../modules/sheets/sheets.gateway.js';
import { textoDoSerial } from '../shared/datas.js';

/** Como a planilha mostraria o valor gravado (leitura FORMATTED_VALUE). */
export function comoTexto(valor: ValorCelula): string {
  if ('texto' in valor) return valor.texto;
  if ('numero' in valor) return String(valor.numero);
  return textoDoSerial(valor.data);
}

/** Cabeçalho que a planilha real teria (colunas não usadas recebem um texto qualquer). */
function cabecalho<C extends string>(colunas: readonly Coluna<C>[]): string[] {
  return colunas.map((c) => c.cabecalho ?? `Fórmula ${c.letra}`);
}

function linha<C extends string>(colunas: readonly Coluna<C>[], valores: Partial<Record<C, string>>): string[] {
  return colunas.map((c) => (c.campo === null ? '' : (valores[c.campo] ?? '')));
}

export const cabecalhoBase = () => cabecalho(COLUNAS_BASE);
export const cabecalhoHistorico = () => cabecalho(COLUNAS_HISTORICO);
export const linhaBase = (v: Partial<Record<CampoBase, string>>) => linha(COLUNAS_BASE, v);
export const linhaHistorico = (v: Partial<Record<CampoHistorico, string>>) => linha(COLUNAS_HISTORICO, v);

/**
 * Dublê da Sheets API: nunca toca a planilha real. Dados sempre fictícios.
 * `falhas` é uma fila de erros lançados antes das respostas normais.
 */
export class SheetsFake implements SheetsGateway {
  base: Linhas = [cabecalhoBase()];
  historico: Linhas = [cabecalhoHistorico()];
  estrategia: Linhas = [cabecalhoEstrategia()];
  falhas: unknown[] = [];
  chamadas = 0;

  /** Cada chamada de gravar, na ordem (para os testes conferirem o que foi enviado). */
  gravacoes: GravacaoCelulas[][] = [];
  /** Cópias de linha pedidas em cada chamada de gravar. */
  copias: CopiaLinha[][] = [];
  /** Fila de erros lançados antes de gravações normais. */
  falhasGravacao: unknown[] = [];

  async gravar(gravacoes: GravacaoCelulas[], copias: CopiaLinha[] = []): Promise<void> {
    const falha = this.falhasGravacao.shift();
    if (falha !== undefined) throw falha;
    this.gravacoes.push(gravacoes);
    this.copias.push(copias);
    // A fórmula copiada é simulada pelo valor que ela mostra na linha de origem.
    for (const c of copias) {
      if (c.aba !== ABA_BASE || c.colar !== 'formulas') continue;
      const origem = this.base[c.deLinha - LINHA_CABECALHO_BASE] ?? [];
      const indice = c.paraLinha - LINHA_CABECALHO_BASE;
      while (this.base.length <= indice) this.base.push([]);
      const destino = this.base[indice] ?? [];
      for (let col = c.colunas[0]; col <= c.colunas[1]; col++) {
        while (destino.length <= col) destino.push('');
        destino[col] = origem[col] ?? '';
      }
      this.base[indice] = destino;
    }
    for (const g of gravacoes) {
      const [linhas, primeira] =
        g.aba === ABA_BASE
          ? [this.base, LINHA_CABECALHO_BASE]
          : g.aba === ABA_HISTORICO
            ? [this.historico, LINHA_CABECALHO_HISTORICO]
            : (() => {
                throw new Error(`aba inesperada: ${g.aba}`);
              })();
      const indice = g.linha - primeira;
      while (linhas.length <= indice) linhas.push([]);
      const linha = linhas[indice] ?? [];
      g.valores.forEach((valor, i) => {
        while (linha.length <= g.coluna + i) linha.push('');
        linha[g.coluna + i] = comoTexto(valor);
      });
      linhas[indice] = linha;
    }
  }

  async lerIntervalos(intervalos: string[]): Promise<Linhas[]> {
    this.chamadas++;
    const falha = this.falhas.shift();
    if (falha !== undefined) throw falha;
    return intervalos.map((intervalo) => {
      if (intervalo === intervaloBase()) return this.base;
      if (intervalo === intervaloHistorico()) return this.historico;
      if (intervalo === intervaloEstrategia()) return this.estrategia;
      throw new Error(`intervalo inesperado: ${intervalo}`);
    });
  }
}

/** Erro no formato da biblioteca do Google (gaxios). */
export function erroHttp(status: number): Error {
  return Object.assign(new Error(`HTTP ${status}`), { status, code: status });
}

export const cabecalhoEstrategia = () => cabecalho(COLUNAS_ESTRATEGIA);
export const linhaEstrategia = (v: Partial<Record<CampoEstrategia, string>>) => linha(COLUNAS_ESTRATEGIA, v);
