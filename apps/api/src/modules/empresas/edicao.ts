import type { FastifyBaseLogger } from 'fastify';
import { z } from 'zod';
import { serialPlanilha } from '../../shared/datas.js';
import { AppError } from '../../shared/errors.js';
import { normalizarNumeroWhatsapp } from '../mensagens/numero.js';
import type { CampoBase } from '../sheets/colunas.js';
import type { Empresa, Planilha } from '../sheets/planilha.js';
import type { ValorCelula } from '../sheets/sheets.gateway.js';
import { montarEmpresas } from './empresas.service.js';

/**
 * Campos que o botão Editar pode mudar (SPREADSHEET_SCHEMA §2: "Lê e grava"). Status,
 * Não contatar e as datas do fluxo mudam só pelas ações de prospecção; fórmulas e dados
 * da análise nunca são gravados pelo painel.
 */
export const CAMPOS_EDITAVEIS = {
  empresa: 'Empresa',
  contatoAtual: 'Contato atual',
  numeroWhatsapp: 'Número WhatsApp',
  telefone: 'Telefone',
  segmento: 'Segmento',
  grupoSegmento: 'Grupo de segmento',
  endereco: 'Endereço',
  bairro: 'Bairro',
  cidade: 'Cidade',
  anotacoes: 'Anotações da prospecção',
  fonte: 'Fonte das informações',
} as const satisfies Partial<Record<CampoBase, string>>;

export type CampoEditavel = keyof typeof CAMPOS_EDITAVEIS;
const CAMPOS = Object.keys(CAMPOS_EDITAVEIS) as CampoEditavel[];

const LIMITE_TEXTO = 500;
const LIMITE_ANOTACOES = 5_000;

const alteracao = (limite: number) =>
  z.object({ antes: z.string().max(limite), depois: z.string().max(limite) }).optional();

/**
 * Corpo do PATCH: o "Atualizado em" que a tela leu e, para cada campo mudado, o valor que
 * a tela mostrava (`antes`) e o novo (`depois`). O `antes` pega também mudanças feitas
 * direto na planilha, que não atualizam o "Atualizado em".
 */
export const corpoEdicao = z.object({
  atualizadoEm: z.string().max(50),
  alteracoes: z
    .object(
      Object.fromEntries(
        CAMPOS.map((c) => [c, alteracao(c === 'anotacoes' ? LIMITE_ANOTACOES : LIMITE_TEXTO)]),
      ) as Record<CampoEditavel, ReturnType<typeof alteracao>>,
    )
    .strict(),
});

export type CorpoEdicao = z.infer<typeof corpoEdicao>;

export type ResultadoEdicao = { gravado: false } | { gravado: true; idRegistro: string };

function resumir(texto: string): string {
  if (texto === '') return '(vazio)';
  const linha = texto.replace(/\s+/g, ' ');
  return linha.length > 60 ? `${linha.slice(0, 59)}…` : linha;
}

/** Texto da coluna Observações do Histórico: o que mudou, de quê para quê. */
export function descreverMudancas(mudancas: { campo: CampoEditavel; antes: string; depois: string }[]): string {
  const partes = mudancas.map(({ campo, antes, depois }) =>
    campo === 'anotacoes'
      ? `${CAMPOS_EDITAVEIS[campo]}: alteradas`
      : `${CAMPOS_EDITAVEIS[campo]}: ${resumir(antes)} → ${resumir(depois)}`,
  );
  return `Campos alterados: ${partes.join('; ')}.`;
}

/** Valida e normaliza o valor novo de um campo. */
function valorNovo(campo: CampoEditavel, texto: string, atual: string): string {
  const limpo = campo === 'anotacoes' ? texto.trim() : texto.replace(/\s+/g, ' ').trim();
  if (campo === 'empresa' && limpo === '') {
    throw new AppError('ENTRADA_INVALIDA', 'Informe o nome da empresa.');
  }
  // A fonte é a base legal do contato (D1): pode ser corrigida, nunca apagada.
  if (campo === 'fonte' && limpo === '' && atual !== '') {
    throw new AppError('ENTRADA_INVALIDA', 'A fonte das informações não pode ficar vazia (base legal).');
  }
  if (campo === 'numeroWhatsapp') {
    const numero = normalizarNumeroWhatsapp(limpo);
    if (!numero.ok) throw new AppError('ENTRADA_INVALIDA', numero.mensagem);
    return numero.numero;
  }
  return limpo;
}

export interface DepsEdicao {
  planilha: Planilha;
  agora: () => number;
  log: FastifyBaseLogger;
}

/**
 * Edição dos dados da empresa (SPREADSHEET_SCHEMA §4): relê a linha pelo ID, confere se
 * nada mudou desde a leitura da tela e grava Base + Histórico ("Dados editados") juntos.
 */
export async function editarEmpresa(
  { planilha, agora, log }: DepsEdicao,
  id: number,
  corpo: CorpoEdicao,
): Promise<ResultadoEdicao> {
  return planilha.exclusivo(async () => {
    const leitura = await planilha.lerBase({ fresca: true });
    const empresa = leitura.empresas.find((e) => e.id === id);
    if (!empresa) throw new AppError('NAO_ENCONTRADO', 'Empresa não encontrada na planilha.');

    const pedidas = CAMPOS.flatMap((campo) => {
      const a = corpo.alteracoes[campo];
      return a ? [{ campo, ...a }] : [];
    });

    const mudouNaPlanilha =
      empresa.atualizadoEm !== corpo.atualizadoEm.trim() ||
      pedidas.some(({ campo, antes }) => empresa[campo] !== antes.trim());
    if (mudouNaPlanilha) {
      const atual = montarEmpresas(leitura, agora()).find((e) => e.id === id);
      throw new AppError(
        'CONFLITO',
        'Esta empresa foi alterada na planilha depois que você abriu a tela. Nada foi gravado: confira os dados atuais.',
        { detalhes: { atual } },
      );
    }

    const mudancas = pedidas
      .map(({ campo, depois }) => ({ campo, antes: empresa[campo], depois: valorNovo(campo, depois, empresa[campo]) }))
      .filter(({ antes, depois }) => antes !== depois);
    if (mudancas.length === 0) return { gravado: false };

    const depois: Empresa = { ...empresa };
    const campos: Partial<Record<CampoBase, ValorCelula>> = {};
    for (const m of mudancas) {
      depois[m.campo] = m.depois;
      campos[m.campo] = { texto: m.depois };
    }
    const quando = serialPlanilha(agora());
    campos.atualizadoEm = { data: quando };

    const { idRegistro } = await planilha.registrar({
      base: { linha: empresa.linha, campos },
      historico: {
        dataHora: { data: quando },
        idEmpresa: { numero: empresa.id },
        empresa: { texto: depois.empresa },
        tipoAcao: { texto: 'Dados editados' },
        statusAnterior: { texto: empresa.status },
        novoStatus: { texto: empresa.status },
        contato: { texto: depois.contatoAtual },
        observacoes: { texto: descreverMudancas(mudancas) },
      },
    });
    // Log sem nome, telefone ou texto: só ID, tipo de ação e quais campos mudaram.
    log.info(
      { idEmpresa: id, tipoAcao: 'Dados editados', campos: mudancas.map((m) => m.campo), idRegistro },
      'empresa editada',
    );
    return { gravado: true, idRegistro };
  });
}
