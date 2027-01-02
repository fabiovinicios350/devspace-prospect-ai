import { useMemo } from 'react';
import { Plus } from 'lucide-react';
import { Link, Outlet, useSearchParams } from 'react-router';
import { api } from '../../api/cliente';
import type { Empresa, RespostaEmpresas } from '../../api/tipos';
import { useRecurso } from '../../api/useRecurso';
import { Carregando, EstadoErro, EstadoVazio } from '../../components/Estados';
import { Abas } from './Abas';
import { BarraFiltros, CampoBusca } from './BarraFiltros';
import { contarPorAba, escreverFiltros, filtrar, lerFiltros, temFiltroAtivo, type Filtros } from './filtros';
import { ordenarPorPontuacao } from './formato';
import { TabelaEmpresas } from './TabelaEmpresas';

/** O que a lista oferece ao detalhe aberto por cima dela (rota filha). */
export interface ContextoEmpresas {
  /** Busca a lista de novo sem tirá-la da tela (depois de uma gravação). */
  atualizarLista: () => void;
  /** Empresas já carregadas (sugestões de cidade, segmento e lote no cadastro). */
  empresas: Empresa[];
}

function Lista({ dados }: { dados: RespostaEmpresas }) {
  const [params, setParams] = useSearchParams();
  const filtros = lerFiltros(params);
  const aoMudar = (novos: Filtros) => setParams(escreverFiltros(novos), { replace: true });

  const ordenadas = useMemo(() => ordenarPorPontuacao(dados.empresas), [dados.empresas]);
  const visiveis = filtrar(ordenadas, filtros);
  const contagens = contarPorAba(ordenadas, filtros);

  if (dados.empresas.length === 0) {
    return (
      <div className="rounded-lg border border-line bg-surface shadow-card">
        <EstadoVazio
          titulo="Nenhuma empresa na planilha"
          texto="A aba Base de leads não tem empresas com ID. Cadastre na planilha e recarregue a página."
        />
      </div>
    );
  }

  return (
    <>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <CampoBusca filtros={filtros} aoMudar={aoMudar} />
      </div>
      <Abas atual={filtros.aba} contagens={contagens} aoEscolher={(aba) => aoMudar({ ...filtros, aba })} />
      <div className="my-5">
        <BarraFiltros empresas={ordenadas} filtros={filtros} aoMudar={aoMudar} />
      </div>

      <div className="overflow-hidden rounded-lg border border-line bg-surface shadow-card">
        {visiveis.length > 0 ? (
          <TabelaEmpresas empresas={visiveis} />
        ) : (
          <div className="pb-6">
            <EstadoVazio
              titulo="Nenhuma empresa com esses filtros"
              texto="Troque a aba ou tire algum filtro para ver mais empresas."
            />
            {temFiltroAtivo(filtros) && (
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => aoMudar({ ...lerFiltros(new URLSearchParams()), aba: filtros.aba })}
                  className="rounded-pill border border-line px-4 py-2 text-sm font-medium text-ink-2 hover:border-ink-2"
                >
                  Limpar filtros
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {dados.linhasIgnoradas.length > 0 && (
        <p className="mt-3 text-sm text-muted">
          {dados.linhasIgnoradas.length === 1 ? 'A linha' : 'As linhas'}{' '}
          <span className="font-mono">{dados.linhasIgnoradas.join(', ')}</span> da planilha{' '}
          {dados.linhasIgnoradas.length === 1 ? 'ficou' : 'ficaram'} de fora por não ter ID numérico.
        </p>
      )}
    </>
  );
}

export function EmpresasPage() {
  const recurso = useRecurso(api.empresas);
  const [params] = useSearchParams();

  return (
    <section>
      <header className="mb-6 flex items-start justify-between gap-4">
        <div>
        <h1 className="flex items-baseline gap-2 text-[28px] font-bold tracking-tight text-ink">
          Empresas
          {recurso.status === 'ok' && (
            <span className="font-mono text-base font-medium text-muted">{recurso.dados.total}</span>
          )}
        </h1>
        <p className="text-muted">Base de leads da planilha, ordenada por pontuação</p>
        </div>
        <Link
          to={{ pathname: '/empresas/nova', search: params.toString() }}
          className="inline-flex shrink-0 items-center gap-2 rounded-pill bg-primary px-4 py-2 text-sm font-semibold text-on-primary hover:bg-primary-hover"
        >
          <Plus aria-hidden className="size-4" />
          Nova empresa
        </Link>
      </header>

      {recurso.status === 'carregando' && (
        <div className="rounded-lg border border-line bg-surface shadow-card">
          <Carregando texto="Lendo a planilha…" />
        </div>
      )}
      {recurso.status === 'erro' && (
        <div className="rounded-lg border border-line bg-surface shadow-card">
          <EstadoErro erro={recurso.erro} aoTentarDeNovo={recurso.recarregar} />
        </div>
      )}
      {recurso.status === 'ok' && <Lista dados={recurso.dados} />}
      <Outlet
        context={
          {
            atualizarLista: recurso.atualizar,
            empresas: recurso.status === 'ok' ? recurso.dados.empresas : [],
          } satisfies ContextoEmpresas
        }
      />
    </section>
  );
}
