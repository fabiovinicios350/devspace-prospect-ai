import type { Empresa } from '../sheets/planilha.js';

/**
 * Regras de agrupamento da tela Empresas (R22, layout aprovado). Ficam no back-end para
 * existirem num lugar só; o front só filtra pelo que vem aqui.
 */

export const STATUS = [
  'Não abordado',
  'Saudação enviada',
  'Aguardando responsável',
  'Em prospecção',
  'Em negociação',
  'Cliente conquistado',
  'Futuro cliente',
  'Não interessado',
] as const;

export type Status = (typeof STATUS)[number];

/** Abas da tela Empresas. */
export type Grupo = 'nao-abordadas' | 'em-andamento' | 'em-negociacao' | 'futuros' | 'encerradas';

const GRUPO_POR_STATUS: Record<Status, Grupo> = {
  'Não abordado': 'nao-abordadas',
  'Saudação enviada': 'em-andamento',
  'Aguardando responsável': 'em-andamento',
  'Em prospecção': 'em-andamento',
  'Em negociação': 'em-negociacao',
  'Futuro cliente': 'futuros',
  'Cliente conquistado': 'encerradas',
  'Não interessado': 'encerradas',
};

/** Status fora dos 8 (digitado à mão na planilha) não entra em aba nenhuma, só em Todas. */
export function grupoDoStatus(status: string): Grupo | null {
  return (GRUPO_POR_STATUS as Record<string, Grupo>)[status] ?? null;
}

/** Pontuação mínima da aba "Prioridade de prospecção" da planilha. */
export const PONTUACAO_COMECAR_POR_AQUI = 60;

/**
 * Visualização "Começar por aqui": ainda não abordada, pontuação alta, com número de
 * WhatsApp e sem Não contatar.
 */
export function comecarPorAqui(empresa: Empresa): boolean {
  return (
    empresa.status === 'Não abordado' &&
    (empresa.pontuacao ?? 0) >= PONTUACAO_COMECAR_POR_AQUI &&
    empresa.numeroWhatsapp.trim() !== '' &&
    !empresa.naoContatar
  );
}
