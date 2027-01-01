import { MapPin } from 'lucide-react';
import { api } from '../../api/cliente';
import type { Empresa } from '../../api/tipos';
import { useRecurso } from '../../api/useRecurso';
import { Carregando, EstadoErro, EstadoVazio } from '../../components/Estados';
import { SeloNaoContatar, SeloStatus } from '../../components/SeloStatus';
import { iniciais, ordenarPorPontuacao, textoPrazo } from './formato';

const CABECALHOS = ['Empresa', 'Cidade', 'Status', 'Oportunidade', 'Pts', 'Próximo'];

function Linha({ empresa }: { empresa: Empresa }) {
  const atrasado = empresa.prazo?.situacao === 'atrasado';
  return (
    <tr className="border-t border-line">
      <td className="py-3.5 pl-5 pr-4">
        <div className="flex items-center gap-3">
          <span
            aria-hidden
            className="grid size-10 shrink-0 place-items-center rounded-pill bg-laranja-100 text-sm font-semibold text-accent-ink"
          >
            {iniciais(empresa.empresa)}
          </span>
          <div className="min-w-0">
            <p className="truncate font-semibold text-ink">{empresa.empresa}</p>
            <p className="truncate text-sm text-muted">{empresa.segmento}</p>
          </div>
        </div>
      </td>
      <td className="px-4 py-3.5 text-ink-2">
        {empresa.cidade ? (
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <MapPin aria-hidden className="size-4 text-muted" />
            {empresa.cidade}
          </span>
        ) : (
          '—'
        )}
      </td>
      <td className="px-4 py-3.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <SeloStatus status={empresa.status} />
          {empresa.naoContatar && <SeloNaoContatar />}
        </div>
      </td>
      <td className="px-4 py-3.5">
        {empresa.solucaoCategoria ? (
          <span className="inline-block rounded-sm bg-surface-2 px-2 py-0.5 text-[13px] text-ink-2">
            {empresa.solucaoCategoria}
          </span>
        ) : (
          <span className="text-muted">—</span>
        )}
      </td>
      <td className="px-4 py-3.5 font-mono text-sm text-ink">{empresa.pontuacao ?? '—'}</td>
      <td className={`px-4 py-3.5 pr-5 font-mono text-sm ${atrasado ? 'font-medium text-danger' : 'text-ink-2'}`}>
        {textoPrazo(empresa.prazo)}
      </td>
    </tr>
  );
}

export function EmpresasPage() {
  const recurso = useRecurso(api.empresas);

  return (
    <section>
      <header className="mb-6">
        <h1 className="flex items-baseline gap-2 text-[28px] font-bold tracking-tight text-ink">
          Empresas
          {recurso.status === 'ok' && (
            <span className="font-mono text-base font-medium text-muted">{recurso.dados.total}</span>
          )}
        </h1>
        <p className="text-muted">Base de leads da planilha, ordenada por pontuação</p>
      </header>

      <div className="overflow-hidden rounded-lg border border-line bg-surface shadow-card">
        {recurso.status === 'carregando' && <Carregando texto="Lendo a planilha…" />}
        {recurso.status === 'erro' && <EstadoErro erro={recurso.erro} aoTentarDeNovo={recurso.recarregar} />}
        {recurso.status === 'ok' && recurso.dados.empresas.length === 0 && (
          <EstadoVazio
            titulo="Nenhuma empresa na planilha"
            texto="A aba Base de leads não tem empresas com ID. Cadastre na planilha e recarregue a página."
          />
        )}
        {recurso.status === 'ok' && recurso.dados.empresas.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="text-sm text-muted">
                  {CABECALHOS.map((titulo, i) => (
                    <th
                      key={titulo}
                      scope="col"
                      className={`py-3.5 font-medium ${i === 0 ? 'pl-5 pr-4' : i === CABECALHOS.length - 1 ? 'px-4 pr-5' : 'px-4'}`}
                    >
                      {titulo}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ordenarPorPontuacao(recurso.dados.empresas).map((empresa) => (
                  <Linha key={empresa.id} empresa={empresa} />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {recurso.status === 'ok' && recurso.dados.linhasIgnoradas.length > 0 && (
        <p className="mt-3 text-sm text-muted">
          {recurso.dados.linhasIgnoradas.length === 1 ? 'A linha' : 'As linhas'}{' '}
          <span className="font-mono">{recurso.dados.linhasIgnoradas.join(', ')}</span> da planilha{' '}
          {recurso.dados.linhasIgnoradas.length === 1 ? 'ficou' : 'ficaram'} de fora por não ter ID numérico.
        </p>
      )}
    </section>
  );
}
