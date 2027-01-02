import { CalendarClock, CheckCircle2, Phone, UserRound } from 'lucide-react';
import { useId, useState } from 'react';
import { useLocation, useOutletContext, useParams } from 'react-router';
import { PainelLateral } from './PainelLateral';
import { api } from '../../../api/cliente';
import type { DetalheEmpresa, ResultadoEdicao } from '../../../api/tipos';
import type { ContextoEmpresas } from '../EmpresasPage';
import { useRecurso } from '../../../api/useRecurso';
import { Carregando, EstadoErro } from '../../../components/Estados';
import { SeloNaoContatar, SeloStatus } from '../../../components/SeloStatus';
import { iniciais, mascararTelefone, textoPrazo } from '../formato';
import { AbaAnalise } from './AbaAnalise';
import { AbaDados } from './AbaDados';
import { AbaHistorico } from './AbaHistorico';

type Aba = 'dados' | 'analise' | 'historico';

function Cabecalho({ detalhe, idTitulo }: { detalhe: DetalheEmpresa; idTitulo: string }) {
  const { empresa } = detalhe;
  const telefone = mascararTelefone(empresa.numeroWhatsapp || empresa.telefone);
  const prazo = empresa.prazo;
  return (
    <>
      <div className="flex items-start gap-4 pr-12">
        <span
          aria-hidden
          className="grid size-14 shrink-0 place-items-center rounded-pill bg-laranja-100 text-lg font-semibold text-accent-ink"
        >
          {iniciais(empresa.empresa)}
        </span>
        <div className="min-w-0">
          <h2 id={idTitulo} className="text-2xl font-bold tracking-tight text-ink">
            {empresa.empresa}
          </h2>
          <p className="text-muted">
            {[empresa.segmento, [empresa.cidade, empresa.bairro].filter(Boolean).join(', ')].filter(Boolean).join(' · ')}
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <SeloStatus status={empresa.status} />
        {empresa.naoContatar && <SeloNaoContatar />}
        {telefone && (
          <span className="inline-flex items-center gap-1.5 rounded-pill bg-badge px-2.5 py-1 font-mono text-[13px] text-ink-2">
            <Phone aria-hidden className="size-3.5 text-muted" />
            {telefone}
          </span>
        )}
        {empresa.contatoAtual && (
          <span className="inline-flex items-center gap-1.5 rounded-pill bg-badge px-2.5 py-1 text-[13px] text-ink-2">
            <UserRound aria-hidden className="size-3.5 text-muted" />
            {empresa.contatoAtual}
          </span>
        )}
        {empresa.solucaoCategoria && (
          <span className="rounded-sm bg-surface-2 px-2 py-0.5 text-[13px] text-ink-2">{empresa.solucaoCategoria}</span>
        )}
      </div>

      {prazo && (
        <p
          className={`mt-4 flex items-center gap-2 rounded-md px-4 py-3 text-sm font-medium ${
            prazo.situacao === 'atrasado' ? 'bg-danger-bg text-danger' : 'bg-surface-2 text-ink-2'
          }`}
        >
          <CalendarClock aria-hidden className="size-4" />
          Prazo de retorno: {prazo.data.split('-').reverse().slice(0, 2).join('/')}
          {prazo.situacao === 'atrasado' && ` · atrasado ${-prazo.dias} ${prazo.dias === -1 ? 'dia' : 'dias'}`}
          {prazo.situacao === 'hoje' && ' · vence hoje'}
          {prazo.situacao === 'futuro' && ` · ${textoPrazo(prazo)}`}
        </p>
      )}
    </>
  );
}

function Conteudo({
  detalhe,
  idTitulo,
  avisoInicial,
  aoGravar,
}: {
  detalhe: DetalheEmpresa;
  idTitulo: string;
  avisoInicial: string | null;
  /** Depois de gravar: lê a empresa e a lista de novo, sem tirá-las da tela. */
  aoGravar: () => void;
}) {
  const [aba, setAba] = useState<Aba>('dados');
  const [aviso, setAviso] = useState<string | null>(avisoInicial);

  const aoSalvar = (resultado: ResultadoEdicao) => {
    if (resultado.gravado) {
      setAviso(`Dados salvos na planilha (registro ${resultado.idRegistro}).`);
      aoGravar();
    } else {
      setAviso('Nada mudou: nenhum dado foi gravado.');
    }
  };
  const abas: { id: Aba; rotulo: string; contagem?: number }[] = [
    { id: 'dados', rotulo: 'Dados' },
    { id: 'analise', rotulo: 'Análise' },
    { id: 'historico', rotulo: 'Histórico', contagem: detalhe.historico.length },
  ];
  return (
    <>
      <div className="border-b border-line px-7 pb-0 pt-7">
        <Cabecalho detalhe={detalhe} idTitulo={idTitulo} />
        <div role="tablist" aria-label="Seções da empresa" className="mt-5 flex gap-7">
          {abas.map((a) => (
            <button
              key={a.id}
              type="button"
              role="tab"
              aria-selected={aba === a.id}
              onClick={() => setAba(a.id)}
              className={`-mb-px flex items-center gap-2 border-b-2 pb-3 text-[15px] ${
                aba === a.id ? 'border-accent font-semibold text-ink' : 'border-transparent text-muted hover:text-ink-2'
              }`}
            >
              {a.rotulo}
              {a.contagem !== undefined && (
                <span className="rounded-pill bg-badge px-1.5 font-mono text-xs text-ink-2">{a.contagem}</span>
              )}
            </button>
          ))}
        </div>
      </div>
      <div role="tabpanel" className="flex-1 overflow-y-auto px-7 py-6">
        {aviso && (
          <p
            role="status"
            className="mb-5 flex items-center gap-2 rounded-md bg-success-bg px-4 py-3 text-sm font-medium text-success"
          >
            <CheckCircle2 aria-hidden className="size-4 shrink-0" />
            {aviso}
          </p>
        )}
        {aba === 'dados' && (
          <AbaDados
            detalhe={detalhe}
            aoSalvar={aoSalvar}
            aoRecarregar={() => {
              setAviso(null);
              aoGravar();
            }}
          />
        )}
        {aba === 'analise' && <AbaAnalise detalhe={detalhe} />}
        {aba === 'historico' && <AbaHistorico historico={detalhe.historico} />}
      </div>
    </>
  );
}

/** Detalhe da empresa em painel lateral, por cima da lista (R22). A URL é /empresas/:id. */
export function DetalhePainel() {
  const { id } = useParams();
  const numero = Number(id);
  const idTitulo = useId();
  const recurso = useRecurso(() => api.empresa(numero), numero);
  // Aberto por cima da lista (rota filha de /empresas): avisa a lista quando algo é gravado.
  const contexto = useOutletContext<ContextoEmpresas | undefined>();
  // Aviso trazido de outra tela (ex.: cadastro concluído).
  const avisoInicial = (useLocation().state as { aviso?: string } | null)?.aviso ?? null;

  return (
    <PainelLateral idTitulo={idTitulo} rotuloFechar="Fechar detalhe" chave={numero}>
        {recurso.status === 'carregando' && (
          <div className="mt-20">
            <h2 id={idTitulo} className="sr-only">
              Carregando empresa
            </h2>
            <Carregando texto="Lendo a empresa na planilha…" />
          </div>
        )}
        {recurso.status === 'erro' && (
          <div className="mt-20">
            <h2 id={idTitulo} className="sr-only">
              Erro ao abrir a empresa
            </h2>
            <EstadoErro erro={recurso.erro} aoTentarDeNovo={recurso.recarregar} />
          </div>
        )}
        {recurso.status === 'ok' && (
          <Conteudo
            key={numero}
            detalhe={recurso.dados}
            idTitulo={idTitulo}
            avisoInicial={avisoInicial}
            aoGravar={() => {
              recurso.atualizar();
              contexto?.atualizarLista();
            }}
          />
        )}
    </PainelLateral>
  );
}
