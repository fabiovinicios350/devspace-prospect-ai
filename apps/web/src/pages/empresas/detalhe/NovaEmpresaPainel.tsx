import { AlertTriangle, Circle, Info, Loader2 } from 'lucide-react';
import { useId, useMemo, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate, useOutletContext } from 'react-router';
import { api, ErroApi } from '../../../api/cliente';
import type { CampoCadastro, Empresa, EmpresaParecida } from '../../../api/tipos';
import type { ContextoEmpresas } from '../EmpresasPage';
import { classeCampo } from './FormularioDados';
import { PainelLateral } from './PainelLateral';

interface DefinicaoCampo {
  campo: CampoCadastro;
  rotulo: string;
  exemplo?: string;
  dica?: string;
  obrigatorio?: boolean;
  largo?: boolean;
  mono?: boolean;
  linhas?: number;
  /** Sugere os valores já usados na Base. */
  sugestoes?: boolean;
}

/** Layout aprovado em 02/01/2027 (layout-propostas/nova-empresa-proposta.html, R38). */
const GRUPOS: { titulo: string; campos: DefinicaoCampo[] }[] = [
  {
    titulo: 'Empresa',
    campos: [
      { campo: 'empresa', rotulo: 'Nome da empresa', obrigatorio: true, largo: true, exemplo: 'Como aparece no Google ou na fachada' },
      { campo: 'segmento', rotulo: 'Segmento', exemplo: 'Ex.: Oficina mecânica', sugestoes: true },
      { campo: 'grupoSegmento', rotulo: 'Grupo de segmento', exemplo: 'Ex.: Automotivo', sugestoes: true },
      { campo: 'cidade', rotulo: 'Cidade', exemplo: 'Ex.: Paulínia', sugestoes: true },
      { campo: 'bairro', rotulo: 'Bairro' },
      { campo: 'endereco', rotulo: 'Endereço', largo: true },
    ],
  },
  {
    titulo: 'Contato',
    campos: [
      { campo: 'contatoAtual', rotulo: 'Contato atual', largo: true, exemplo: 'Pessoa com quem você fala, se souber' },
      { campo: 'numeroWhatsapp', rotulo: 'Número WhatsApp', mono: true, exemplo: '(19) 99999-0000', dica: 'DDD + número; o 55 entra sozinho' },
      { campo: 'telefone', rotulo: 'Telefone', mono: true },
    ],
  },
  {
    titulo: 'Na internet',
    campos: [
      { campo: 'site', rotulo: 'Site', largo: true, exemplo: 'https://' },
      { campo: 'instagram', rotulo: 'Instagram', exemplo: 'https://instagram.com/…' },
      { campo: 'googleMaps', rotulo: 'Google Maps', exemplo: 'https://maps.app.goo.gl/…' },
    ],
  },
  {
    titulo: 'Origem e anotações',
    campos: [
      {
        campo: 'fonte',
        rotulo: 'Fonte das informações',
        obrigatorio: true,
        largo: true,
        exemplo: 'Ex.: Google Maps, site da empresa, Instagram',
        dica: 'Base legal do contato: de onde vieram esses dados',
      },
      { campo: 'lote', rotulo: 'Lote', largo: true, sugestoes: true },
      { campo: 'anotacoes', rotulo: 'Anotações', largo: true, linhas: 3 },
    ],
  },
];

const CAMPOS = GRUPOS.flatMap((g) => g.campos);
const VAZIO = Object.fromEntries(CAMPOS.map((c) => [c.campo, ''])) as Record<CampoCadastro, string>;

const OBRIGATORIOS: Partial<Record<CampoCadastro, string>> = {
  empresa: 'Informe o nome da empresa.',
  fonte: 'Informe a fonte das informações.',
};

function sugestoesDe(empresas: Empresa[], campo: CampoCadastro): string[] {
  const valores = new Set<string>();
  for (const e of empresas) {
    const valor = e[campo];
    if (valor) valores.add(valor);
  }
  return [...valores].sort((a, b) => a.localeCompare(b, 'pt-BR'));
}

export function NovaEmpresaPainel() {
  const idTitulo = useId();
  const prefixo = useId();
  const navigate = useNavigate();
  const { search } = useLocation();
  const contexto = useOutletContext<ContextoEmpresas | undefined>();
  const empresas = contexto?.empresas ?? [];

  const [valores, setValores] = useState(VAZIO);
  const [errosCampo, setErrosCampo] = useState<Partial<Record<CampoCadastro, string>>>({});
  const [parecidas, setParecidas] = useState<EmpresaParecida[]>([]);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const proximoId = useMemo(
    () => (empresas.length > 0 ? Math.max(...empresas.map((e) => e.id)) + 1 : null),
    [empresas],
  );

  // O aviso de duplicidade é só um aviso: se a consulta falhar, o cadastro segue normal.
  async function conferirParecidas() {
    const consulta = { nome: valores.empresa.trim(), numero: valores.numeroWhatsapp.trim() };
    if (!consulta.nome && !consulta.numero) return setParecidas([]);
    try {
      setParecidas((await api.parecidas(consulta)).parecidas);
    } catch {
      setParecidas([]);
    }
  }

  async function cadastrar(evento: FormEvent) {
    evento.preventDefault();
    const faltando = Object.fromEntries(
      Object.entries(OBRIGATORIOS).filter(([campo]) => valores[campo as CampoCadastro].trim() === ''),
    );
    setErrosCampo(faltando);
    if (Object.keys(faltando).length > 0) return;

    setSalvando(true);
    setErro(null);
    try {
      const corpo = Object.fromEntries(Object.entries(valores).filter(([, v]) => v.trim() !== ''));
      const { id } = await api.cadastrarEmpresa(corpo);
      contexto?.atualizarLista();
      navigate(
        { pathname: `/empresas/${id}`, search },
        { state: { aviso: `Empresa cadastrada na planilha (ID ${id}).` } },
      );
    } catch (e) {
      setErro(e instanceof ErroApi ? e.message : 'Erro inesperado. Tente de novo.');
      setSalvando(false);
    }
  }

  function avisoParecida(por: EmpresaParecida['por']) {
    const lista = parecidas.filter((p) => p.por === por);
    if (lista.length === 0) return null;
    return (
      <p className="mt-1.5 flex items-start gap-1.5 rounded-sm bg-laranja-50 px-2.5 py-1.5 text-xs text-accent-ink">
        <AlertTriangle aria-hidden className="mt-px size-3.5 shrink-0" />
        <span>
          {por === 'numero' ? 'Este número já está em ' : 'Já existe uma empresa com este nome: '}
          {lista.map((p, i) => (
            <span key={p.id}>
              {i > 0 && ', '}
              <Link to={{ pathname: `/empresas/${p.id}`, search }} className="font-semibold underline-offset-2 hover:underline">
                {p.empresa} (ID {p.id})
              </Link>
            </span>
          ))}
          . Você pode cadastrar mesmo assim.
        </span>
      </p>
    );
  }

  return (
    <PainelLateral idTitulo={idTitulo} rotuloFechar="Fechar cadastro">
      <form onSubmit={cadastrar} noValidate className="flex min-h-0 flex-1 flex-col" aria-labelledby={idTitulo}>
        <div className="border-b border-line px-7 pb-5 pt-7 pr-20">
          <h2 id={idTitulo} className="text-2xl font-bold tracking-tight text-ink">
            Nova empresa
          </h2>
          <p className="text-muted">Entra no fim da Base de leads da planilha</p>
        </div>

        <div className="flex-1 overflow-y-auto px-7 py-6">
          <p className="mb-5 flex items-start gap-2.5 rounded-md bg-surface-2 px-4 py-3 text-sm text-ink-2">
            <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
            <span>
              Vai entrar {proximoId !== null && (
                <>
                  com o <b className="font-mono">ID {proximoId}</b>{' '}
                </>
              )}
              e o status{' '}
              <span className="inline-flex items-center gap-1 rounded-pill bg-badge px-2 text-xs font-medium">
                <Circle aria-hidden className="size-3 text-st-nao-abordado" />
                Não abordado
              </span>
              . Pontuação e classificação são calculadas pela planilha.
            </span>
          </p>

          {erro && (
            <p role="alert" className="mb-5 flex items-start gap-2 rounded-md bg-danger-bg px-4 py-3 text-sm text-danger">
              <AlertTriangle aria-hidden className="mt-0.5 size-4 shrink-0" />
              {erro}
            </p>
          )}

          {GRUPOS.map((grupo) => (
            <fieldset key={grupo.titulo} className="mb-6" disabled={salvando}>
              <legend className="mb-3 text-[15px] font-semibold text-ink">{grupo.titulo}</legend>
              <div className="grid grid-cols-2 gap-x-4 gap-y-4">
                {grupo.campos.map((c) => {
                  const id = `${prefixo}-${c.campo}`;
                  const erroCampo = errosCampo[c.campo];
                  const sugestoes = c.sugestoes ? sugestoesDe(empresas, c.campo) : [];
                  const descricao = [erroCampo && `${id}-erro`, c.dica && `${id}-dica`].filter(Boolean).join(' ');
                  const propriedades = {
                    id,
                    value: valores[c.campo],
                    placeholder: c.exemplo,
                    'aria-required': c.obrigatorio || undefined,
                    'aria-invalid': erroCampo ? true : undefined,
                    'aria-describedby': descricao || undefined,
                    onChange: (e: { target: { value: string } }) =>
                      setValores((v) => ({ ...v, [c.campo]: e.target.value })),
                    onBlur: c.campo === 'empresa' || c.campo === 'numeroWhatsapp' ? conferirParecidas : undefined,
                    className: `${classeCampo} ${c.mono ? 'font-mono' : ''} ${erroCampo ? 'border-danger' : ''}`,
                  };
                  return (
                    <div key={c.campo} className={c.largo ? 'col-span-2' : ''}>
                      <label htmlFor={id} className="mb-1.5 block text-sm text-muted">
                        {c.rotulo}
                        {c.obrigatorio && (
                          <span aria-hidden className="text-danger">
                            {' '}
                            *
                          </span>
                        )}
                      </label>
                      {c.linhas ? (
                        <textarea rows={c.linhas} {...propriedades} />
                      ) : (
                        <input type="text" list={sugestoes.length ? `${id}-sugestoes` : undefined} {...propriedades} />
                      )}
                      {sugestoes.length > 0 && (
                        <datalist id={`${id}-sugestoes`}>
                          {sugestoes.map((s) => (
                            <option key={s} value={s} />
                          ))}
                        </datalist>
                      )}
                      {erroCampo && (
                        <p id={`${id}-erro`} className="mt-1 text-xs font-medium text-danger">
                          {erroCampo}
                        </p>
                      )}
                      {c.campo === 'empresa' && avisoParecida('nome')}
                      {c.campo === 'numeroWhatsapp' && avisoParecida('numero')}
                      {c.dica && !erroCampo && (
                        <p id={`${id}-dica`} className="mt-1 text-xs text-muted">
                          {c.dica}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </fieldset>
          ))}
        </div>

        <div className="flex justify-end gap-3 border-t border-line bg-surface px-7 py-4">
          <Link
            to={{ pathname: '/empresas', search }}
            className="rounded-md border border-line px-4 py-2 text-sm font-semibold text-ink-2 hover:border-ink-2"
          >
            Cancelar
          </Link>
          <button
            type="submit"
            disabled={salvando}
            className="inline-flex items-center gap-2 rounded-pill bg-primary px-5 py-2 text-sm font-semibold text-on-primary hover:bg-primary-hover disabled:opacity-60"
          >
            {salvando && <Loader2 aria-hidden className="size-4 animate-spin" />}
            {salvando ? 'Cadastrando…' : 'Cadastrar na planilha'}
          </button>
        </div>
      </form>
    </PainelLateral>
  );
}
