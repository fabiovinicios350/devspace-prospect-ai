import { loadConfig, type Config } from '../config/env.js';

/** Valores fictícios para os testes. Nenhum é real. */
export const ENV_TESTE = {
  NODE_ENV: 'test',
  APP_BASE_URL: 'http://localhost:8080',
  GOOGLE_CLIENT_ID: 'cliente-ficticio.apps.googleusercontent.com',
  GOOGLE_CLIENT_SECRET: 'segredo-ficticio',
  ALLOWED_EMAIL: 'dono@exemplo.com.br',
  SESSION_SECRET: 'chave-ficticia-de-teste-com-mais-de-32-caracteres',
  SPREADSHEET_ID: 'planilha-ficticia-de-teste-0000000000',
} as const;

export function configDeTeste(extra: Record<string, string> = {}): Config {
  return loadConfig({ ...ENV_TESTE, ...extra });
}
