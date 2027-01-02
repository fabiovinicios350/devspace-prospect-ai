import { auth, sheets, type sheets_v4 } from '@googleapis/sheets';
import type { Config } from '../../config/env.js';

/** Linhas de um intervalo, com cada célula como texto (vazia = ''). */
export type Linhas = string[][];

/**
 * Valor de uma célula a gravar. Texto entra sempre como texto (nunca vira fórmula nem
 * número, então telefones ficam como estão); data é o número de série da planilha, que
 * a formatação da coluna mostra como data; texto vazio limpa a célula.
 */
export type ValorCelula = { texto: string } | { numero: number } | { data: number };

/** Células seguidas de uma linha, a partir de `coluna` (0 = coluna A). `linha` começa em 1. */
export interface GravacaoCelulas {
  aba: string;
  linha: number;
  coluna: number;
  valores: ValorCelula[];
}

/**
 * Copia células seguidas de uma linha para outra, como o "colar especial" da planilha:
 * `formulas` cola só as fórmulas (com as referências ajustadas à linha nova); `formato` cola
 * só a formatação e a validação. `colunas` = [primeira, última], 0 = coluna A.
 */
export interface CopiaLinha {
  aba: string;
  deLinha: number;
  paraLinha: number;
  colunas: [number, number];
  colar: 'formulas' | 'formato';
}

/**
 * A única peça que fala com a Sheets API. Tudo acima dela trabalha com linhas de texto,
 * e os testes usam um dublê desta interface, sem acessar a planilha real.
 */
export interface SheetsGateway {
  lerIntervalos(intervalos: string[]): Promise<Linhas[]>;
  /**
   * Grava tudo numa única chamada `spreadsheets.batchUpdate`: ou entra tudo, ou nada.
   * Gravar de novo as mesmas células dá o mesmo resultado, então a nova tentativa é segura.
   */
  gravar(gravacoes: GravacaoCelulas[], copias?: CopiaLinha[]): Promise<void>;
}

/** Valor da API para uma célula (exportado para teste). */
export function paraCelula(valor: ValorCelula): sheets_v4.Schema$CellData {
  if ('numero' in valor) return { userEnteredValue: { numberValue: valor.numero } };
  if ('data' in valor) return { userEnteredValue: { numberValue: valor.data } };
  // Sem userEnteredValue, a célula é limpa (o campo é gravado vazio).
  return valor.texto === '' ? {} : { userEnteredValue: { stringValue: valor.texto } };
}

/**
 * Identidade: no Cloud Run, a conta de serviço do próprio serviço; localmente, a
 * personificação configurada pelo gcloud (R28). Nenhum arquivo de chave.
 */
export function criarSheetsGoogle(config: Config): SheetsGateway {
  const autenticacao = new auth.GoogleAuth({
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });
  const api = sheets({ version: 'v4', auth: autenticacao });
  const spreadsheetId = config.SPREADSHEET_ID;

  return {
    async lerIntervalos(intervalos) {
      const resposta = await api.spreadsheets.values.batchGet(
        {
          spreadsheetId,
          ranges: intervalos,
          majorDimension: 'ROWS',
          // Valores como aparecem na planilha: datas dd/mm/aaaa, telefones como texto.
          valueRenderOption: 'FORMATTED_VALUE',
        },
        // A nova tentativa é nossa (retry.ts), para não multiplicar tentativas.
        { retry: false },
      );
      return (resposta.data.valueRanges ?? []).map((intervalo) =>
        (intervalo.values ?? []).map((linha) =>
          linha.map((celula: unknown) => (celula === null || celula === undefined ? '' : String(celula))),
        ),
      );
    },

    async gravar(gravacoes, copias = []) {
      if (gravacoes.length === 0 && copias.length === 0) return;
      // As abas são gravadas pelo ID numérico (sheetId), lido a cada gravação: é uma chamada
      // leve e evita gravar na aba errada se alguém renomear ou recriar uma aba.
      const { data } = await api.spreadsheets.get(
        { spreadsheetId, fields: 'sheets.properties(sheetId,title,gridProperties.rowCount)' },
        { retry: false },
      );
      const abas = new Map(
        (data.sheets ?? []).map((s) => [s.properties?.title ?? '', s.properties ?? {}] as const),
      );
      const linhasNecessarias = new Map<number, { atual: number; necessaria: number }>();
      function abaPronta(titulo: string, ateLinha: number): number {
        const aba = abas.get(titulo);
        const sheetId = aba?.sheetId;
        if (sheetId === undefined || sheetId === null) {
          throw Object.assign(new Error(`aba não encontrada: ${titulo}`), { status: 404 });
        }
        const atual = aba?.gridProperties?.rowCount ?? 0;
        const anterior = linhasNecessarias.get(sheetId)?.necessaria ?? 0;
        linhasNecessarias.set(sheetId, { atual, necessaria: Math.max(anterior, ateLinha) });
        return sheetId;
      }

      const requests: sheets_v4.Schema$Request[] = [];
      for (const c of copias) {
        const sheetId = abaPronta(c.aba, Math.max(c.deLinha, c.paraLinha));
        const faixa = (linha: number) => ({
          sheetId,
          startRowIndex: linha - 1,
          endRowIndex: linha,
          startColumnIndex: c.colunas[0],
          endColumnIndex: c.colunas[1] + 1,
        });
        requests.push({
          copyPaste: {
            source: faixa(c.deLinha),
            destination: faixa(c.paraLinha),
            pasteType: c.colar === 'formulas' ? 'PASTE_FORMULA' : 'PASTE_FORMAT',
            pasteOrientation: 'NORMAL',
          },
        });
      }
      for (const g of gravacoes) {
        const sheetId = abaPronta(g.aba, g.linha);
        requests.push({
          updateCells: {
            start: { sheetId, rowIndex: g.linha - 1, columnIndex: g.coluna },
            rows: [{ values: g.valores.map(paraCelula) }],
            // Só o valor: a formatação e a validação das colunas continuam as da planilha.
            fields: 'userEnteredValue',
          },
        });
      }
      // Se a gravação passa do fim da grade (ex.: Histórico cheio), acrescenta linhas antes.
      const aumentos: sheets_v4.Schema$Request[] = [];
      for (const [sheetId, { atual, necessaria }] of linhasNecessarias) {
        if (necessaria > atual) {
          aumentos.push({ appendDimension: { sheetId, dimension: 'ROWS', length: necessaria - atual + 100 } });
        }
      }

      await api.spreadsheets.batchUpdate(
        { spreadsheetId, requestBody: { requests: [...aumentos, ...requests] } },
        { retry: false },
      );
    },
  };
}
