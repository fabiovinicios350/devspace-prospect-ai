import type { FastifyBaseLogger } from 'fastify';
import { z } from 'zod';
import { serialPlanilha } from '../../shared/datas.js';
import { AppError } from '../../shared/errors.js';
import { normalizarNumeroWhatsapp } from '../mensagens/numero.js';
import type { CamposCadastro, Planilha } from '../sheets/planilha.js';
import { CAMPOS_EDITAVEIS } from './edicao.js';

/**
 * Campos do cadastro (layout aprovado em 02/01/2027, R38): os do Editar mais Site,
 * Instagram, Google Maps e Lote. Status começa em Não abordado; ID, fórmulas e datas são do
 * próprio painel.
 */
export const CAMPOS_CADASTRO = {
  ...CAMPOS_EDITAVEIS,
  site: 'Site',
  instagram: 'Instagram',
  googleMaps: 'Google Maps',
  lote: 'Lote',
} as const;

export type CampoCadastro = keyof typeof CAMPOS_CADASTRO;
const CAMPOS = Object.keys(CAMPOS_CADASTRO) as CampoCadastro[];

const STATUS_INICIAL = 'Não abordado';

export const corpoCadastro = z
  .object(
    Object.fromEntries(
      CAMPOS.map((c) => [c, z.string().max(c === 'anotacoes' ? 5_000 : 500).optional()]),
    ) as Record<CampoCadastro, z.ZodOptional<z.ZodString>>,
  )
  .strict();

export type CorpoCadastro = z.infer<typeof corpoCadastro>;

export interface DepsCadastro {
  planilha: Planilha;
  agora: () => number;
  log: FastifyBaseLogger;
}

function limpar(campo: CampoCadastro, texto: string | undefined): string {
  const bruto = texto ?? '';
  return campo === 'anotacoes' ? bruto.trim() : bruto.replace(/\s+/g, ' ').trim();
}

/** Empresa nova no fim da Base + linha "Empresa cadastrada" no Histórico, numa única gravação. */
export async function cadastrarEmpresa(
  { planilha, agora, log }: DepsCadastro,
  corpo: CorpoCadastro,
): Promise<{ id: number; idRegistro: string }> {
  const valores = Object.fromEntries(CAMPOS.map((c) => [c, limpar(c, corpo[c])])) as Record<CampoCadastro, string>;
  if (valores.empresa === '') throw new AppError('ENTRADA_INVALIDA', 'Informe o nome da empresa.');
  // A fonte é a base legal do contato (D1): obrigatória para entrar na Base.
  if (valores.fonte === '') throw new AppError('ENTRADA_INVALIDA', 'Informe a fonte das informações.');
  const numero = normalizarNumeroWhatsapp(valores.numeroWhatsapp);
  if (!numero.ok) throw new AppError('ENTRADA_INVALIDA', numero.mensagem);
  valores.numeroWhatsapp = numero.numero;

  return planilha.exclusivo(async () => {
    const quando = serialPlanilha(agora());
    const campos: CamposCadastro = { status: { texto: STATUS_INICIAL }, atualizadoEm: { data: quando } };
    for (const c of CAMPOS) if (valores[c] !== '') campos[c] = { texto: valores[c] };

    const { id, idRegistro } = await planilha.cadastrar({
      campos,
      historico: {
        dataHora: { data: quando },
        empresa: { texto: valores.empresa },
        tipoAcao: { texto: 'Empresa cadastrada' },
        novoStatus: { texto: STATUS_INICIAL },
        contato: { texto: valores.contatoAtual },
        observacoes: { texto: `Cadastrada pelo painel. Fonte: ${valores.fonte}` },
      },
    });
    // Log sem nome, telefone ou texto: só ID e tipo de ação.
    log.info({ idEmpresa: id, tipoAcao: 'Empresa cadastrada', idRegistro }, 'empresa cadastrada');
    return { id, idRegistro };
  });
}
