import { z } from 'zod';

/**
 * Variáveis de ambiente do serviço. Valores reais nunca vão para o repositório:
 * localmente ficam no .env (ignorado pelo git) e, em produção, no Secret Manager.
 * Variável obrigatória ausente ou inválida impede o serviço de subir.
 * Passo a passo para obter cada valor: docs/SETUP_GOOGLE_CLOUD.md.
 */
const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(8080),
  HOST: z.string().min(1).default('127.0.0.1'),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),

  /** Endereço público do painel. Define o retorno do login Google e a origem aceita. */
  APP_BASE_URL: z
    .url()
    .default('http://localhost:8080')
    .transform((url) => new URL(url).origin),

  // Login Google (docs/SETUP_GOOGLE_CLOUD.md, passos 6 a 8)
  GOOGLE_CLIENT_ID: z.string().min(1).endsWith('.apps.googleusercontent.com'),
  GOOGLE_CLIENT_SECRET: z.string().min(1),
  /** Único e-mail aceito no login. Comparação sem diferença de maiúsculas. */
  ALLOWED_EMAIL: z.string().trim().toLowerCase().pipe(z.email()),
  /** Chave que assina os cookies. Trocar derruba todas as sessões abertas. */
  SESSION_SECRET: z.string().min(32, 'precisa de pelo menos 32 caracteres'),

  // Planilha (docs/SETUP_GOOGLE_CLOUD.md, passo 5). Nunca no código: é dado do cliente.
  SPREADSHEET_ID: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9_-]{20,}$/, 'use só o ID (trecho entre /d/ e /edit do link)'),
});

export type Config = z.infer<typeof envSchema>;

export class ConfigInvalidaError extends Error {
  constructor(public readonly problemas: string[]) {
    super(`Configuração inválida: ${problemas.join('; ')}`);
    this.name = 'ConfigInvalidaError';
  }
}

/** Lê e valida as variáveis. Mensagens citam só o nome da variável, nunca o valor. */
export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const resultado = envSchema.safeParse(env);
  if (!resultado.success) {
    const problemas = resultado.error.issues.map(
      (issue) => `${issue.path.join('.') || '(raiz)'}: ${issue.message}`,
    );
    throw new ConfigInvalidaError(problemas);
  }
  return resultado.data;
}
