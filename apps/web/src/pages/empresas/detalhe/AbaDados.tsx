import type { DetalheEmpresa } from '../../../api/tipos';
import { Campo, LinkOuTexto, Secao } from './Campo';

export function AbaDados({ detalhe }: { detalhe: DetalheEmpresa }) {
  const { empresa, contatosAnteriores } = detalhe;
  return (
    <>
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
