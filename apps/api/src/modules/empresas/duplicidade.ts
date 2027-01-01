import type { Empresa } from '../sheets/planilha.js';

/**
 * Duplicidade (BUSINESS_RULES §11): avisar quando o número de WhatsApp se repete ou o nome é
 * praticamente igual. O painel só avisa; nunca junta linhas.
 */

export interface Duplicidade {
  /** IDs de outras empresas com o mesmo número de WhatsApp. */
  porNumero: number[];
  /** IDs de outras empresas com nome praticamente igual. */
  porNome: number[];
}

const SUFIXOS = /\b(ltda|me|epp|eireli|s\/?a|mei|cia|e filhos)\b/g;

/** Nome comparável: sem acento, pontuação, maiúsculas e sufixos societários. */
export function normalizarNome(nome: string): string {
  return nome
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/&/g, ' e ')
    .replace(/[^\p{L}\p{N}\s/]/gu, ' ')
    .replace(SUFIXOS, ' ')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

export function apenasDigitos(texto: string): string {
  return texto.replace(/\D/g, '');
}

function agrupar(empresas: Empresa[], chave: (e: Empresa) => string): Map<string, number[]> {
  const mapa = new Map<string, number[]>();
  for (const empresa of empresas) {
    const valor = chave(empresa);
    if (valor === '') continue;
    mapa.set(valor, [...(mapa.get(valor) ?? []), empresa.id]);
  }
  return mapa;
}

/** Para cada empresa com possível duplicidade, as outras envolvidas. Sem duplicidade: ausente. */
export function encontrarDuplicidades(empresas: Empresa[]): Map<number, Duplicidade> {
  const porNumero = agrupar(empresas, (e) => apenasDigitos(e.numeroWhatsapp));
  const porNome = agrupar(empresas, (e) => normalizarNome(e.empresa));
  const resultado = new Map<number, Duplicidade>();

  for (const empresa of empresas) {
    const outros = (ids: number[] | undefined) => (ids ?? []).filter((id) => id !== empresa.id);
    const numero = outros(porNumero.get(apenasDigitos(empresa.numeroWhatsapp)));
    const nome = outros(porNome.get(normalizarNome(empresa.empresa)));
    if (numero.length > 0 || nome.length > 0) {
      resultado.set(empresa.id, { porNumero: numero, porNome: nome });
    }
  }
  return resultado;
}
