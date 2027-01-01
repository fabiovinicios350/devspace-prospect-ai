import { useEffect, useId, useRef, useState, type ReactNode } from 'react';

/** Botão que abre um painel flutuante; fecha com Esc ou clique fora. */
export function Popover({
  rotulo,
  ativo,
  children,
  largura = 'w-72',
}: {
  rotulo: ReactNode;
  ativo: boolean;
  children: ReactNode;
  largura?: string;
}) {
  const [aberto, setAberto] = useState(false);
  const raiz = useRef<HTMLDivElement>(null);
  const id = useId();

  useEffect(() => {
    if (!aberto) return;
    const fora = (evento: MouseEvent) => {
      if (raiz.current && !raiz.current.contains(evento.target as Node)) setAberto(false);
    };
    const esc = (evento: KeyboardEvent) => evento.key === 'Escape' && setAberto(false);
    document.addEventListener('mousedown', fora);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('mousedown', fora);
      document.removeEventListener('keydown', esc);
    };
  }, [aberto]);

  return (
    <div ref={raiz} className="relative">
      <button
        type="button"
        aria-expanded={aberto}
        aria-controls={id}
        onClick={() => setAberto((a) => !a)}
        className={`inline-flex h-11 items-center gap-2 rounded-md border bg-surface px-4 text-[15px] ${
          ativo ? 'border-ink-2 text-ink' : 'border-line text-ink-2'
        } hover:border-ink-2`}
      >
        {rotulo}
      </button>
      {aberto && (
        <div
          id={id}
          className={`absolute left-0 top-12 z-20 max-h-96 overflow-y-auto rounded-lg border border-line bg-surface p-2 shadow-overlay ${largura}`}
        >
          {children}
        </div>
      )}
    </div>
  );
}

export function OpcaoMarcavel({
  rotulo,
  contagem,
  marcada,
  aoMudar,
}: {
  rotulo: string;
  contagem: number;
  marcada: boolean;
  aoMudar: (marcada: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-3 rounded-sm px-2 py-2 text-sm text-ink-2 hover:bg-surface-2">
      <input
        type="checkbox"
        checked={marcada}
        onChange={(e) => aoMudar(e.target.checked)}
        className="size-4 accent-primary"
      />
      <span className="flex-1">{rotulo}</span>
      <span className="font-mono text-xs text-muted">{contagem}</span>
    </label>
  );
}
