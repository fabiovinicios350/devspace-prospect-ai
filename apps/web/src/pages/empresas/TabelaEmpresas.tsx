import { Copy, MapPin } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router';
import type { Empresa } from '../../api/tipos';
import { SeloNaoContatar, SeloStatus } from '../../components/SeloStatus';
import { iniciais, textoPrazo } from './formato';

const CABECALHOS = ['Empresa', 'Cidade', 'Status', 'Oportunidade', 'Pts', 'Próximo', ''];

function Linha({ empresa }: { empresa: Empresa }) {
  const atrasado = empresa.prazo?.situacao === 'atrasado';
  const { search } = useLocation();
  const navigate = useNavigate();
  const destino = { pathname: '/empresas/' + empresa.id, search };
  return (
    <tr className="cursor-pointer border-t border-line hover:bg-surface-2" onClick={() => navigate(destino)}>
      <td className="py-3.5 pl-5 pr-4">
        <div className="flex items-center gap-3">
          <span
            aria-hidden
            className="grid size-10 shrink-0 place-items-center rounded-pill bg-laranja-100 text-sm font-semibold text-accent-ink"
          >
            {iniciais(empresa.empresa)}
          </span>
          <div className="min-w-0">
            <Link
              to={destino}
              onClick={(e) => e.stopPropagation()}
              className="block truncate font-semibold text-ink hover:underline"
            >
              {empresa.empresa}
            </Link>
            <p className="truncate text-sm text-muted">{empresa.segmento}</p>
            {empresa.duplicidade && (
              <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-ink-2">
                <Copy aria-hidden className="size-3" />
                Possível duplicidade
              </p>
            )}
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
      <td className={`px-4 py-3.5 font-mono text-sm ${atrasado ? 'font-medium text-danger' : 'text-ink-2'}`}>
        {textoPrazo(empresa.prazo)}
      </td>
      <td className="whitespace-nowrap px-4 py-3.5 pr-5 text-right text-sm text-muted">
        {empresa.numeroWhatsapp.trim() === '' ? 'Sem WhatsApp' : ''}
      </td>
    </tr>
  );
}

export function TabelaEmpresas({ empresas }: { empresas: Empresa[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left">
        <thead>
          <tr className="text-sm text-muted">
            {CABECALHOS.map((titulo, i) => (
              <th
                key={i}
                scope="col"
                className={`py-3.5 font-medium ${i === 0 ? 'pl-5 pr-4' : i === CABECALHOS.length - 1 ? 'px-4 pr-5' : 'px-4'}`}
              >
                {titulo || <span className="sr-only">Observação</span>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {empresas.map((empresa) => (
            <Linha key={empresa.id} empresa={empresa} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
