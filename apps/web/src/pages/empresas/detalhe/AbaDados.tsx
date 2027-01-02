import { Pencil } from 'lucide-react';
import { useState } from 'react';
import type { DetalheEmpresa, ResultadoEdicao } from '../../../api/tipos';
import { Campo, LinkOuTexto, Secao } from './Campo';
import { FormularioDados } from './FormularioDados';

export function AbaDados({
  detalhe,
  aoSalvar,
  aoRecarregar,
}: {
  detalhe: DetalheEmpresa;
  aoSalvar: (resultado: ResultadoEdicao) => void;
  aoRecarregar: () => void;
}) {
  const { empresa, contatosAnteriores } = detalhe;
  const [editando, setEditando] = useState(false);

  if (editando) {
    return (
      <FormularioDados
        empresa={empresa}
        aoCancelar={() => setEditando(false)}
        aoSalvar={(resultado) => {
          setEditando(false);
          aoSalvar(resultado);
        }}
        aoRecarregar={() => {
          setEditando(false);
          aoRecarregar();
        }}
      />
    );
  }

  return (
    <>
      <div className="-mt-1 mb-2 flex justify-end">
        <button
          type="button"
          onClick={() => setEditando(true)}
          className="inline-flex items-center gap-2 rounded-md border border-line px-3 py-1.5 text-sm font-semibold text-ink-2 hover:border-ink-2"
        >
          <Pencil aria-hidden className="size-4" />
          Editar
        </button>
      </div>
      <Secao titulo="Contato">
        <Campo rotulo="Contato atual">{empresa.contatoAtual}</Campo>
        <Campo rotulo="Contatos anteriores">{contatosAnteriores.join(', ')}</Campo>
        <Campo rotulo="Número WhatsApp" mono>
          {empresa.numeroWhatsapp}
        </Campo>
        <Campo rotulo="Telefone" mono>
          {empresa.telefone}
        </Campo>
        <Campo rotulo="WhatsApp (análise)">{empresa.whatsappAnalise}</Campo>
      </Secao>

      <Secao titulo="Empresa">
        <Campo rotulo="Segmento">
          {[empresa.segmento, empresa.grupoSegmento].filter(Boolean).join(' · ')}
        </Campo>
        <Campo rotulo="Endereço">{empresa.endereco}</Campo>
        <Campo rotulo="Bairro e cidade">{[empresa.bairro, empresa.cidade].filter(Boolean).join(', ')}</Campo>
        <Campo rotulo="Lote">{empresa.lote}</Campo>
      </Secao>

      <Secao titulo="Na internet">
        <Campo rotulo="Site">{empresa.site && <LinkOuTexto valor={empresa.site} />}</Campo>
        <Campo rotulo="Instagram">{empresa.instagram && <LinkOuTexto valor={empresa.instagram} />}</Campo>
        <Campo rotulo="Facebook">{empresa.facebook && <LinkOuTexto valor={empresa.facebook} />}</Campo>
        <Campo rotulo="Google Maps">{empresa.googleMaps && <LinkOuTexto valor={empresa.googleMaps} />}</Campo>
      </Secao>

      <Secao titulo="Prospecção">
        <Campo rotulo="Data de prospecção" mono>
          {empresa.dataProspeccao}
        </Campo>
        <Campo rotulo="Último contato" mono>
          {empresa.ultimoContato}
        </Campo>
        <Campo rotulo="Última ação">{empresa.ultimaAcao}</Campo>
        <Campo rotulo="Próxima ação">{empresa.proximaAcao}</Campo>
        <Campo rotulo="Anotações">{empresa.anotacoes}</Campo>
        <Campo rotulo="Fonte das informações">{empresa.fonte}</Campo>
      </Secao>
    </>
  );
}
