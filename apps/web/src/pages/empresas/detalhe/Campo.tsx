import { ExternalLink } from 'lucide-react';
import type { ReactNode } from 'react';
import { linkSeguro } from '../formato';

/** Um par rótulo e valor; vazio mostra "—". */
export function Campo({ rotulo, children, mono = false }: { rotulo: string; children: ReactNode; mono?: boolean }) {
  const vazio = children === '' || children === null || children === undefined;
  return (
    <div className="grid grid-cols-[10rem_1fr] gap-3 py-2.5 text-sm">
      <dt className="text-muted">{rotulo}</dt>
      <dd className={`min-w-0 whitespace-pre-line break-words text-ink ${mono ? 'font-mono' : ''}`}>
        {vazio ? <span className="text-muted">—</span> : children}
      </dd>
    </div>
  );
}

/** Link externo quando o texto é um endereço http(s); senão, o próprio texto. */
export function LinkOuTexto({ valor }: { valor: string }) {
  const href = linkSeguro(valor);
  if (!href) return <>{valor}</>;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex max-w-full items-center gap-1 text-accent-ink underline-offset-2 hover:underline"
    >
      <span className="truncate">{valor.replace(/^https?:\/\/(www\.)?/i, '')}</span>
      <ExternalLink aria-hidden className="size-3.5 shrink-0" />
    </a>
  );
}

export function Secao({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className="mb-6">
      <h3 className="mb-1 text-[15px] font-semibold text-ink">{titulo}</h3>
      <dl className="divide-y divide-line">{children}</dl>
    </section>
  );
}
