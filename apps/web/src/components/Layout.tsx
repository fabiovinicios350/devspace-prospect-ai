import { Building2, LayoutDashboard, ListChecks, LogOut, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { NavLink } from 'react-router';
import logo from '../../../../identidade-visual/marca/prospect-ai-horizontal.svg';
import { api, irParaLogin } from '../api/cliente';
import { useRecurso } from '../api/useRecurso';

const MENU: { para: string; rotulo: string; icone: LucideIcon }[] = [
  { para: '/painel', rotulo: 'Painel', icone: LayoutDashboard },
  { para: '/em-andamento', rotulo: 'Em andamento', icone: ListChecks },
  { para: '/empresas', rotulo: 'Empresas', icone: Building2 },
];

async function sair() {
  try {
    await api.sair();
  } finally {
    irParaLogin();
  }
}

export function Layout({ children }: { children: ReactNode }) {
  const me = useRecurso(api.me);

  return (
    <div className="flex min-h-full">
      <aside className="sticky top-0 flex h-screen w-64 shrink-0 flex-col border-r border-line bg-surface px-4 py-6">
        <img src={logo} alt="Prospect AI" className="mb-8 ml-2 h-7 w-auto self-start" />

        <nav aria-label="Menu principal" className="flex flex-col gap-1">
          <p className="mb-1 ml-3 text-xs font-medium text-muted">Principal</p>
          {MENU.map(({ para, rotulo, icone: Icone }) => (
            <NavLink
              key={para}
              to={para}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-md px-3 py-2.5 text-[15px] font-medium ${
                  isActive ? 'bg-laranja-100 text-accent-ink' : 'text-ink-2 hover:bg-surface-2'
                }`
              }
            >
              <Icone aria-hidden className="size-[18px]" />
              {rotulo}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto flex items-center gap-2 border-t border-line pt-4">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-ink">
              {me.status === 'ok' ? me.dados.email : '\u00a0'}
            </p>
            <p className="text-xs text-muted">por DevSpace Web</p>
          </div>
          <button
            type="button"
            onClick={() => void sair()}
            title="Sair"
            aria-label="Sair"
            className="rounded-md p-2 text-muted hover:bg-surface-2 hover:text-ink"
          >
            <LogOut aria-hidden className="size-[18px]" />
          </button>
        </div>
      </aside>

      <main className="min-w-0 flex-1 px-10 py-8">{children}</main>
    </div>
  );
}
