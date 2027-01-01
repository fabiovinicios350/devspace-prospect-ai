import { useCallback, useEffect, useState } from 'react';
import { ErroApi } from './cliente';

export type EstadoRecurso<T> =
  | { status: 'carregando' }
  | { status: 'erro'; erro: ErroApi }
  | { status: 'ok'; dados: T };

/** Carrega um recurso da API com os estados carregando, erro e ok, e permite recarregar. */
export function useRecurso<T>(carregar: () => Promise<T>): EstadoRecurso<T> & { recarregar: () => void } {
  const [estado, setEstado] = useState<EstadoRecurso<T>>({ status: 'carregando' });
  const [versao, setVersao] = useState(0);

  useEffect(() => {
    let ativo = true;
    setEstado({ status: 'carregando' });
    carregar().then(
      (dados) => ativo && setEstado({ status: 'ok', dados }),
      (erro: unknown) =>
        ativo &&
        setEstado({
          status: 'erro',
          erro: erro instanceof ErroApi ? erro : new ErroApi('ERRO_INTERNO', 'Erro inesperado. Tente de novo.', 0),
        }),
    );
    return () => {
      ativo = false;
    };
  }, [versao]);

  const recarregar = useCallback(() => setVersao((v) => v + 1), []);
  return { ...estado, recarregar };
}
