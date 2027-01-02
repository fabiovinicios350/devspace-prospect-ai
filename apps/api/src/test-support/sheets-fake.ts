import {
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
import type { Linhas, SheetsGateway } from '../modules/sheets/sheets.gateway.js';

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
