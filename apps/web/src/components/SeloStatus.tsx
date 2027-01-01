import {
  BadgeCheck,
  Ban,
  CalendarClock,
  CircleDashed,
  CircleHelp,
  CircleX,
  Handshake,
  Hourglass,
  MessagesSquare,
  Send,
  type LucideIcon,
} from 'lucide-react';

/** Ícone e cor de cada um dos 8 status (layout aprovado, R22): selo neutro, cor só no ícone. */
const STATUS: Record<string, { icone: LucideIcon; cor: string }> = {
  'Não abordado': { icone: CircleDashed, cor: 'text-st-nao-abordado' },
  'Saudação enviada': { icone: Send, cor: 'text-st-saudacao' },
  'Aguardando responsável': { icone: Hourglass, cor: 'text-st-aguardando' },
  'Em prospecção': { icone: MessagesSquare, cor: 'text-st-prospeccao' },
  'Em negociação': { icone: Handshake, cor: 'text-st-negociacao' },
  'Cliente conquistado': { icone: BadgeCheck, cor: 'text-st-conquistado' },
  'Futuro cliente': { icone: CalendarClock, cor: 'text-st-futuro' },
  'Não interessado': { icone: CircleX, cor: 'text-st-nao-interessado' },
};

export function SeloStatus({ status }: { status: string }) {
  const conhecido = STATUS[status];
  const Icone = conhecido?.icone ?? CircleHelp;
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-pill bg-badge px-2.5 py-1 text-[13px] font-medium text-ink-2">
      <Icone aria-hidden className={`size-3.5 ${conhecido?.cor ?? 'text-muted'}`} strokeWidth={2} />
      {status || 'Sem status'}
    </span>
  );
}

/** Não contatar: única marca em cor forte (vermelho sólido). */
export function SeloNaoContatar() {
  return (
    <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-pill bg-st-nao-contatar px-2 py-0.5 text-xs font-semibold text-on-primary">
      <Ban aria-hidden className="size-3" strokeWidth={2.5} />
      Não contatar
    </span>
  );
}
