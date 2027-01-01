import { z } from 'zod';

/**
 * Variáveis de ambiente do serviço. Valores reais nunca vão para o repositório:
 * localmente ficam no .env (ignorado pelo git) e, em produção, no Secret Manager.
 * Variável obrigatória ausente ou inválida impede o serviço de subir.
 */
const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(8080),
  HOST: z.string().min(1).default('127.0.0.1'),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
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
