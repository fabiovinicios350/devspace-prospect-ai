import { AlertTriangle, Loader2 } from 'lucide-react';
import { useId, useState, type FormEvent } from 'react';
import { api, ErroApi } from '../../../api/cliente';
import type { CampoEditavel, DetalhesConflito, Empresa, ResultadoEdicao } from '../../../api/tipos';

interface DefinicaoCampo {
  campo: CampoEditavel;
  rotulo: string;
  dica?: string;
  linhas?: number;
  mono?: boolean;
  obrigatorio?: boolean;
  largo?: boolean;
}

const GRUPOS: { titulo: string; campos: DefinicaoCampo[] }[] = [
  {
    titulo: 'Contato',
    campos: [
      { campo: 'contatoAtual', rotulo: 'Contato atual', largo: true },
      { campo: 'numeroWhatsapp', rotulo: 'Número WhatsApp', dica: 'DDD + número; o 55 entra sozinho', mono: true },
      { campo: 'telefone', rotulo: 'Telefone', mono: true },
    ],
  },
  {
    titulo: 'Empresa',
    campos: [
      { campo: 'empresa', rotulo: 'Nome da empresa', obrigatorio: true, largo: true },
      { campo: 'segmento', rotulo: 'Segmento' },
      { campo: 'grupoSegmento', rotulo: 'Grupo de segmento' },
      { campo: 'endereco', rotulo: 'Endereço', largo: true },
      { campo: 'bairro', rotulo: 'Bairro' },
      { campo: 'cidade', rotulo: 'Cidade' },
    ],
  },
  {
    titulo: 'Prospecção',
    campos: [
      { campo: 'anotacoes', rotulo: 'Anotações', linhas: 4, largo: true },
      { campo: 'fonte', rotulo: 'Fonte das informações', dica: 'Base legal do contato: não pode ficar vazia', largo: true },
    ],
  },
];

export const ROTULOS: Record<CampoEditavel, string> = Object.fromEntries(
  GRUPOS.flatMap((g) => g.campos.map((c) => [c.campo, c.rotulo])),
) as Record<CampoEditavel, string>;

const CAMPOS = GRUPOS.flatMap((g) => g.campos.map((c) => c.campo));

type Estado =
  | { tipo: 'editando' }
  | { tipo: 'salvando' }
  | { tipo: 'erro'; mensagem: string }
  | { tipo: 'conflito'; mensagem: string; diferencas: { campo: CampoEditavel; antes: string; agora: string }[] };

function diferencas(original: Empresa, atual: Empresa | undefined) {
  if (!atual) return [];
  return CAMPOS.filter((c) => original[c] !== atual[c]).map((campo) => ({
    campo,
    antes: original[campo],
    agora: atual[campo],
  }));
}

export const classeCampo =
  'w-full rounded-sm border border-line bg-surface px-3 py-2 text-sm text-ink placeholder:text-muted hover:border-ink-2 disabled:opacity-60';

function Vazio({ texto }: { texto: string }) {
  return texto === '' ? <span className="text-muted">(vazio)</span> : <>{texto}</>;
}

export function FormularioDados({
  empresa,
  aoCancelar,
  aoSalvar,
  aoRecarregar,
}: {
  empresa: Empresa;
  aoCancelar: () => void;
  aoSalvar: (resultado: ResultadoEdicao) => void;
  /** Conflito: descarta a edição e lê a empresa de novo. */
  aoRecarregar: () => void;
}) {
  const prefixo = useId();
  const [valores, setValores] = useState<Record<CampoEditavel, string>>(
    () => Object.fromEntries(CAMPOS.map((c) => [c, empresa[c]])) as Record<CampoEditavel, string>,
  );
  const [estado, setEstado] = useState<Estado>({ tipo: 'editando' });
  const salvando = estado.tipo === 'salvando';

  async function salvar(evento: FormEvent) {
    evento.preventDefault();
    const alteracoes = Object.fromEntries(
      CAMPOS.filter((c) => valores[c] !== empresa[c]).map((c) => [c, { antes: empresa[c], depois: valores[c] }]),
    );
    if (Object.keys(alteracoes).length === 0) {
      aoSalvar({ gravado: false });
      return;
    }
    setEstado({ tipo: 'salvando' });
    try {
      aoSalvar(await api.editarEmpresa(empresa.id, { atualizadoEm: empresa.atualizadoEm, alteracoes }));
    } catch (erro) {
      const e = erro instanceof ErroApi ? erro : new ErroApi('ERRO_INTERNO', 'Erro inesperado. Tente de novo.', 0);
      if (e.codigo === 'CONFLITO') {
        const atual = (e.detalhes as DetalhesConflito | undefined)?.atual;
        setEstado({ tipo: 'conflito', mensagem: e.message, diferencas: diferencas(empresa, atual) });
      } else {
        setEstado({ tipo: 'erro', mensagem: e.message });
      }
    }
  }

  return (
    <form onSubmit={salvar} aria-label="Editar dados da empresa">
      {estado.tipo === 'erro' && (
        <p role="alert" className="mb-5 flex items-start gap-2 rounded-md bg-danger-bg px-4 py-3 text-sm text-danger">
          <AlertTriangle aria-hidden className="mt-0.5 size-4 shrink-0" />
          {estado.mensagem}
        </p>
      )}
      {estado.tipo === 'conflito' && (
        <div role="alert" className="mb-5 rounded-md bg-danger-bg px-4 py-3 text-sm text-danger">
          <p className="flex items-start gap-2 font-medium">
            <AlertTriangle aria-hidden className="mt-0.5 size-4 shrink-0" />
            {estado.mensagem}
          </p>
          {estado.diferencas.length > 0 && (
            <ul className="mt-2 space-y-1 pl-6 text-ink">
              {estado.diferencas.map((d) => (
                <li key={d.campo}>
                  <span className="font-medium">{ROTULOS[d.campo]}:</span> você viu <Vazio texto={d.antes} />; na
                  planilha agora está <Vazio texto={d.agora} />.
                </li>
              ))}
            </ul>
          )}
          <button
            type="button"
            onClick={aoRecarregar}
            className="mt-3 rounded-pill bg-primary px-4 py-2 text-sm font-semibold text-on-primary hover:bg-primary-hover"
          >
            Ver dados atuais
          </button>
        </div>
      )}

      {GRUPOS.map((grupo) => (
        <fieldset key={grupo.titulo} className="mb-6" disabled={salvando}>
          <legend className="mb-3 text-[15px] font-semibold text-ink">{grupo.titulo}</legend>
          <div className="grid grid-cols-2 gap-x-4 gap-y-4">
            {grupo.campos.map((c) => {
              const id = `${prefixo}-${c.campo}`;
              const propriedades = {
                id,
                value: valores[c.campo],
                required: c.obrigatorio,
                'aria-describedby': c.dica ? `${id}-dica` : undefined,
                onChange: (e: { target: { value: string } }) =>
                  setValores((v) => ({ ...v, [c.campo]: e.target.value })),
                className: `${classeCampo} ${c.mono ? 'font-mono' : ''}`,
              };
              return (
                <div key={c.campo} className={c.largo ? 'col-span-2' : ''}>
                  <label htmlFor={id} className="mb-1.5 block text-sm text-muted">
                    {c.rotulo}
                  </label>
                  {c.linhas ? (
                    <textarea rows={c.linhas} {...propriedades} />
                  ) : (
                    <input type="text" {...propriedades} />
                  )}
                  {c.dica && (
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

      <div className="sticky bottom-0 -mx-7 -mb-6 flex justify-end gap-3 border-t border-line bg-surface px-7 py-4">
        <button
          type="button"
          onClick={aoCancelar}
          disabled={salvando}
          className="rounded-md border border-line px-4 py-2 text-sm font-semibold text-ink-2 hover:border-ink-2 disabled:opacity-60"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={salvando || estado.tipo === 'conflito'}
          className="inline-flex items-center gap-2 rounded-pill bg-primary px-5 py-2 text-sm font-semibold text-on-primary hover:bg-primary-hover disabled:opacity-60"
        >
          {salvando && <Loader2 aria-hidden className="size-4 animate-spin" />}
          {salvando ? 'Salvando…' : 'Salvar na planilha'}
        </button>
      </div>
    </form>
  );
}
