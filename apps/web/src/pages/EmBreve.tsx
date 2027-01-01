import { Clock } from 'lucide-react';

/** Telas que entram nas próximas fases (Painel e Em andamento, F4). */
export function EmBreve({ titulo, fase }: { titulo: string; fase: string }) {
  return (
    <section>
      <h1 className="text-[28px] font-bold tracking-tight text-ink">{titulo}</h1>
      <div className="mt-8 flex items-center gap-3 rounded-lg border border-line bg-surface p-6 text-ink-2 shadow-card">
        <Clock aria-hidden className="size-5 text-muted" />
        Esta tela chega na {fase}. Por enquanto, use Empresas.
      </div>
    </section>
  );
}
