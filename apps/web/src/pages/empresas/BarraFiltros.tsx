import { ChevronDown, Search, SlidersHorizontal, X } from 'lucide-react';
import type { Empresa } from '../../api/tipos';
import { OpcaoMarcavel, Popover } from '../../components/Popover';
import {
  CAMPOS,
  CAMPOS_LISTA,
  contarMaisFiltro,
  MAIS_FILTROS,
  opcoesDoFiltro,
  type CampoLista,
  type Filtros,
  type MaisFiltro,
} from './filtros';

interface Props {
  empresas: Empresa[];
  filtros: Filtros;
  aoMudar: (filtros: Filtros) => void;
}

function resumo(escolhidos: string[]): string {
  if (escolhidos.length === 0) return 'Todos';
  if (escolhidos.length <= 2) return escolhidos.join(', ');
  return `${escolhidos.length} escolhidos`;
}

function FiltroLista({ campo, empresas, filtros, aoMudar }: Props & { campo: CampoLista }) {
  const escolhidos = filtros.lista[campo];
  const definir = (valores: string[]) => aoMudar({ ...filtros, lista: { ...filtros.lista, [campo]: valores } });
  const rotulo = CAMPOS_LISTA[campo].rotulo;

  return (
    <div className="flex items-center">
      <Popover
        ativo={escolhidos.length > 0}
        rotulo={
          <>
            <span className="text-muted">{rotulo}</span>
            <span className="max-w-48 truncate font-medium">{resumo(escolhidos)}</span>
            <ChevronDown aria-hidden className="size-4 text-muted" />
          </>
        }
      >
        {opcoesDoFiltro(empresas, filtros, campo).map((opcao) => (
          <OpcaoMarcavel
            key={opcao.valor}
            rotulo={opcao.valor}
            contagem={opcao.contagem}
            marcada={escolhidos.includes(opcao.valor)}
            aoMudar={(marcada) =>
              definir(marcada ? [...escolhidos, opcao.valor] : escolhidos.filter((v) => v !== opcao.valor))
            }
          />
        ))}
      </Popover>
      {escolhidos.length > 0 && (
        <button
          type="button"
          onClick={() => definir([])}
          aria-label={`Limpar filtro ${rotulo}`}
          className="-ml-9 rounded-sm p-1 text-muted hover:text-ink"
        >
          <X aria-hidden className="size-4" />
        </button>
      )}
    </div>
  );
}

function MaisFiltros({ empresas, filtros, aoMudar }: Props) {
  const chaves = Object.keys(MAIS_FILTROS) as MaisFiltro[];
  return (
    <Popover
      ativo={filtros.mais.length > 0}
      largura="w-64"
      rotulo={
        <>
          <SlidersHorizontal aria-hidden className="size-4" />
          Mais filtros
          {filtros.mais.length > 0 && <span className="font-mono text-xs">({filtros.mais.length})</span>}
        </>
      }
    >
      {chaves.map((chave) => (
        <OpcaoMarcavel
          key={chave}
          rotulo={MAIS_FILTROS[chave].rotulo}
          contagem={contarMaisFiltro(empresas, filtros, chave)}
          marcada={filtros.mais.includes(chave)}
          aoMudar={(marcada) =>
            aoMudar({
              ...filtros,
              mais: marcada ? [...filtros.mais, chave] : filtros.mais.filter((m) => m !== chave),
            })
          }
        />
      ))}
    </Popover>
  );
}

export function CampoBusca({ filtros, aoMudar }: Omit<Props, 'empresas'>) {
  return (
    <label className="relative block w-full max-w-sm">
      <span className="sr-only">Buscar empresa, telefone ou bairro</span>
      <Search aria-hidden className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted" />
      <input
        type="search"
        value={filtros.busca}
        onChange={(e) => aoMudar({ ...filtros, busca: e.target.value })}
        placeholder="Buscar empresa, telefone, bairro…"
        className="h-12 w-full rounded-pill border border-line bg-surface pl-12 pr-4 text-[15px] text-ink placeholder:text-muted"
      />
    </label>
  );
}

export function BarraFiltros(props: Props) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      {CAMPOS.map((campo) => (
        <FiltroLista key={campo} campo={campo} {...props} />
      ))}
      <MaisFiltros {...props} />
    </div>
  );
}
