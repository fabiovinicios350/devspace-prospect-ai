import { X } from 'lucide-react';
import { useEffect, useRef, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router';

/**
 * Painel lateral por cima da lista de Empresas (R22): fundo escurecido, Esc, clique fora ou X
 * voltam para /empresas mantendo os filtros. Usado pelo detalhe e pelo cadastro.
 */
export function PainelLateral({
  idTitulo,
  rotuloFechar,
  chave,
  children,
}: {
  /** ID do título do conteúdo (aria-labelledby). */
  idTitulo: string;
  rotuloFechar: string;
  /** Quando muda (ex.: outra empresa), o foco volta para o botão de fechar. */
  chave?: unknown;
  children: ReactNode;
}) {
  const navigate = useNavigate();
  const { search } = useLocation();
  const fechar = useRef<HTMLButtonElement>(null);
  const voltar = () => navigate({ pathname: '/empresas', search });

  useEffect(() => {
    fechar.current?.focus();
    const esc = (evento: KeyboardEvent) => evento.key === 'Escape' && voltar();
    document.addEventListener('keydown', esc);
    return () => document.removeEventListener('keydown', esc);
  }, [chave]);

  return (
    <div className="fixed inset-0 z-30">
      <div aria-hidden className="absolute inset-0 bg-scrim" onClick={voltar} />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby={idTitulo}
        className="absolute bottom-4 right-4 top-4 flex w-[min(44rem,calc(100%-2rem))] flex-col overflow-hidden rounded-lg bg-surface shadow-overlay"
      >
        <button
          ref={fechar}
          type="button"
          onClick={voltar}
          aria-label={rotuloFechar}
          className="absolute right-5 top-6 z-10 grid size-11 place-items-center rounded-pill border border-line bg-surface text-ink-2 hover:border-ink-2"
        >
          <X aria-hidden className="size-5" />
        </button>
        {children}
      </aside>
    </div>
  );
}
