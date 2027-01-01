import { Inbox, LoaderCircle, RefreshCw, TriangleAlert } from 'lucide-react';
import type { ErroApi } from '../api/cliente';

export function Carregando({ texto }: { texto: string }) {
  return (
    <div role="status" className="flex items-center justify-center gap-2 py-16 text-muted">
      <LoaderCircle aria-hidden className="size-5 animate-spin" />
      {texto}
    </div>
  );
}

export function EstadoErro({ erro, aoTentarDeNovo }: { erro: ErroApi; aoTentarDeNovo: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center gap-3 px-6 py-16 text-center">
      <TriangleAlert aria-hidden className="size-6 text-danger" />
      <p className="max-w-md text-ink-2">{erro.message}</p>
      <button
        type="button"
        onClick={aoTentarDeNovo}
        className="inline-flex items-center gap-2 rounded-pill bg-primary px-4 py-2 text-sm font-semibold text-on-primary hover:bg-primary-hover"
      >
        <RefreshCw aria-hidden className="size-4" />
        Tentar de novo
      </button>
    </div>
  );
}

export function EstadoVazio({ titulo, texto }: { titulo: string; texto: string }) {
  return (
    <div className="flex flex-col items-center gap-2 px-6 py-16 text-center">
      <Inbox aria-hidden className="size-6 text-muted" />
      <p className="font-semibold text-ink">{titulo}</p>
      <p className="max-w-md text-sm text-muted">{texto}</p>
    </div>
  );
}
