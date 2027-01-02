import { Lightbulb } from 'lucide-react';
import type { DetalheEmpresa } from '../../../api/tipos';
import { Campo, Secao } from './Campo';

export function AbaAnalise({ detalhe }: { detalhe: DetalheEmpresa }) {
  const { empresa, estrategia, principios } = detalhe;
  const avaliacoes = [empresa.notaGoogle, empresa.numeroAvaliacoes && `${empresa.numeroAvaliacoes} avaliações`]
    .filter(Boolean)
    .join(' · ');

  return (
    <>
      <Secao titulo="Análise da empresa">
        <Campo rotulo="Pontuação" mono>
          {empresa.pontuacao === null ? '' : `${empresa.pontuacao} · ${empresa.classificacao}`}
        </Campo>
        <Campo rotulo="Presença digital">{empresa.presencaDigital}</Campo>
        <Campo rotulo="Oportunidade">{empresa.oportunidade}</Campo>
        <Campo rotulo="Solução">{empresa.solucaoCategoria}</Campo>
        <Campo rotulo="Solução recomendada">{empresa.solucaoRecomendada}</Campo>
        <Campo rotulo="Justificativa">{empresa.justificativa}</Campo>
        <Campo rotulo="Benefício potencial">{empresa.beneficio}</Campo>
        <Campo rotulo="Evidências">{empresa.evidencias}</Campo>
        <Campo rotulo="Google">{avaliacoes}</Campo>
        <Campo rotulo="Verificada em" mono>
          {empresa.dataVerificacao}
        </Campo>
      </Secao>

      <section className="rounded-lg border border-line bg-surface-2 p-5">
        <h3 className="mb-1 flex items-center gap-2 text-[15px] font-semibold text-ink">
          <Lightbulb aria-hidden className="size-4 text-muted" />
          Estratégia do segmento
        </h3>
        {estrategia ? (
          <>
            <p className="mb-2 text-sm text-muted">{estrategia.segmento}</p>
            <dl className="divide-y divide-line">
              <Campo rotulo="Problemas comuns">{estrategia.problemas}</Campo>
              <Campo rotulo="Soluções">{estrategia.solucoes}</Campo>
              <Campo rotulo="Benefícios">{estrategia.beneficios}</Campo>
              <Campo rotulo="Argumento">{estrategia.argumento}</Campo>
              <Campo rotulo="Exemplo de abordagem">{estrategia.exemplo}</Campo>
            </dl>
          </>
        ) : (
          <p className="mb-2 text-sm text-muted">
            A aba Estratégia comercial não tem uma linha para o segmento “{empresa.segmento || 'sem segmento'}”.
          </p>
        )}
        {principios.length > 0 && (
          <>
            <h4 className="mb-2 mt-4 text-sm font-semibold text-ink">Princípios da abordagem</h4>
            <ul className="list-disc space-y-1 pl-5 text-sm text-ink-2">
              {principios.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </>
        )}
      </section>
    </>
  );
}
