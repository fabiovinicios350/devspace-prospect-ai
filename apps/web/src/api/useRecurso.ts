import { useCallback, useEffect, useRef, useState } from 'react';
import { ErroApi } from './cliente';

export type EstadoRecurso<T> =
  | { status: 'carregando' }
  | { status: 'erro'; erro: ErroApi }
  | { status: 'ok'; dados: T };

/**
 * Carrega um recurso da API com os estados carregando, erro e ok.
 * `chave`: quando muda, recarrega (ex.: o ID da empresa).
 * `recarregar` volta ao estado carregando; `atualizar` busca de novo mantendo os dados na
 * tela até a resposta chegar (depois de gravar algo, por exemplo).
 */
export function useRecurso<T>(
  carregar: () => Promise<T>,
  chave: unknown = null,
): EstadoRecurso<T> & { recarregar: () => void; atualizar: () => void } {
  const [estado, setEstado] = useState<EstadoRecurso<T>>({ status: 'carregando' });
  const [versao, setVersao] = useState(0);
  const silencioso = useRef(false);

  useEffect(() => {
    let ativo = true;
    if (!silencioso.current) setEstado({ status: 'carregando' });
    silencioso.current = false;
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
  }, [versao, chave]);

  const recarregar = useCallback(() => setVersao((v) => v + 1), []);
  const atualizar = useCallback(() => {
    silencioso.current = true;
    setVersao((v) => v + 1);
  }, []);
  return { ...estado, recarregar, atualizar };
}
