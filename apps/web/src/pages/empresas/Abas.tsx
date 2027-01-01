import { ABAS, type Aba } from './filtros';

export function Abas({
  atual,
  contagens,
  aoEscolher,
}: {
  atual: Aba;
  contagens: Record<Aba, number>;
  aoEscolher: (aba: Aba) => void;
}) {
  return (
    <div role="tablist" aria-label="Visualizações" className="flex flex-wrap gap-x-8 border-b border-line">
      {ABAS.map(({ id, rotulo }) => {
        const selecionada = id === atual;
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={selecionada}
            onClick={() => aoEscolher(id)}
            className={`-mb-px flex items-baseline gap-2 border-b-2 pb-3 pt-1 text-[17px] ${
              selecionada ? 'border-accent font-semibold text-ink' : 'border-transparent text-muted hover:text-ink-2'
            }`}
          >
            {rotulo}
            <span className="font-mono text-sm">{contagens[id]}</span>
          </button>
        );
      })}
    </div>
  );
}
