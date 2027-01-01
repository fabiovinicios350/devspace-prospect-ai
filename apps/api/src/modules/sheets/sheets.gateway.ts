import { auth, sheets } from '@googleapis/sheets';
import type { Config } from '../../config/env.js';

/** Linhas de um intervalo, com cada célula como texto (vazia = ''). */
export type Linhas = string[][];

/**
 * A única peça que fala com a Sheets API. Tudo acima dela trabalha com linhas de texto,
 * e os testes usam um dublê desta interface, sem acessar a planilha real.
 */
export interface SheetsGateway {
  lerIntervalos(intervalos: string[]): Promise<Linhas[]>;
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

  return {
    async lerIntervalos(intervalos) {
      const resposta = await api.spreadsheets.values.batchGet(
        {
          spreadsheetId: config.SPREADSHEET_ID,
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
  };
}
