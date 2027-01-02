import type { RegistroHistorico } from '../../../api/tipos';
import { EstadoVazio } from '../../../components/Estados';

export function AbaHistorico({ historico }: { historico: RegistroHistorico[] }) {
  if (historico.length === 0) {
    return (
      <EstadoVazio
        titulo="Nenhuma ação registrada ainda"
        texto="As ações feitas pelo painel aparecem aqui e ficam na aba Histórico de Prospecção."
      />
    );
  }
  return (
    <ol className="relative ml-1.5 border-l border-line">
      {historico.map((registro, i) => (
        <li key={registro.idRegistro} className="relative pb-6 pl-6 last:pb-0">
          <span
            aria-hidden
            className={`absolute -left-[7px] top-1 size-3 rounded-pill border-2 ${
              i === 0 ? 'border-accent bg-accent' : 'border-line bg-surface'
            }`}
          />
          <div className="flex items-baseline justify-between gap-4">
            <p className="font-semibold text-ink">{registro.tipoAcao}</p>
            <time className="shrink-0 font-mono text-sm text-muted">{registro.dataHora}</time>
          </div>
          {registro.statusAnterior !== registro.novoStatus && registro.novoStatus && (
            <p className="text-sm text-muted">
              {registro.statusAnterior || '—'} → {registro.novoStatus}
            </p>
          )}
          {registro.contato && <p className="text-sm text-ink-2">Contato: {registro.contato}</p>}
          {registro.mensagem && (
            <p className="mt-1 whitespace-pre-line rounded-md bg-surface-2 px-3 py-2 text-sm text-ink-2">
              {registro.mensagem}
            </p>
          )}
          {registro.observacoes && <p className="mt-1 text-sm text-ink-2">{registro.observacoes}</p>}
          {registro.registroDesfeito && (
            <p className="mt-1 font-mono text-xs text-muted">Desfez {registro.registroDesfeito}</p>
          )}
        </li>
      ))}
    </ol>
  );
}
