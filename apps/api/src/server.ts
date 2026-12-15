import { buildApp } from './app.js';
import { ConfigInvalidaError, loadConfig } from './config/env.js';

async function main(): Promise<void> {
  let config;
  try {
    config = loadConfig();
  } catch (erro) {
    if (erro instanceof ConfigInvalidaError) {
      console.error(erro.message);
      process.exit(1);
    }
    throw erro;
  }

  const app = buildApp({ config });

  // O Cloud Run envia SIGTERM antes de desligar a instância.
  const encerrar = async (sinal: string): Promise<void> => {
    app.log.info({ sinal }, 'encerrando o serviço');
    await app.close();
    process.exit(0);
  };
  process.once('SIGTERM', () => void encerrar('SIGTERM'));
  process.once('SIGINT', () => void encerrar('SIGINT'));

  try {
    await app.listen({ port: config.PORT, host: config.HOST });
  } catch (erro) {
    app.log.fatal({ err: erro }, 'falha ao iniciar o servidor');
    process.exit(1);
  }
}

void main();
