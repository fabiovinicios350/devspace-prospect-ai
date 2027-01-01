import { diasEntre, hojeEmSaoPaulo, lerDataPlanilha } from '../../shared/datas.js';

/**
 * Situação do prazo de retorno (coluna AQ, "Data do próximo contato").
 * Regra (BUSINESS_RULES): prazo vencido = atrasada. Datas no fuso de São Paulo.
 */
export type SituacaoPrazo = 'atrasado' | 'hoje' | 'futuro';

export interface Prazo {
  /** "AAAA-MM-DD" */
  data: string;
  situacao: SituacaoPrazo;
  /** Dias até o prazo: negativo = atrasado há N dias; 0 = hoje. */
  dias: number;
}

export function calcularPrazo(texto: string, agora: number): Prazo | null {
  const data = lerDataPlanilha(texto);
  if (data === null) return null;
  const dias = diasEntre(hojeEmSaoPaulo(agora), data);
  return { data, dias, situacao: dias < 0 ? 'atrasado' : dias === 0 ? 'hoje' : 'futuro' };
}
