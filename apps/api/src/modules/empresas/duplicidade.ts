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

/** Uma empresa já existente que parece ser a mesma que está sendo cadastrada. */
export interface EmpresaParecida {
  id: number;
  empresa: string;
  por: 'numero' | 'nome';
}

/**
 * Empresas da Base com o mesmo Número WhatsApp (só dígitos) ou nome praticamente igual ao
 * informado. Serve ao aviso do cadastro: nunca bloqueia nem junta linhas.
 */
export function procurarParecidas(
  empresas: Empresa[],
  { nome = '', numero = '' }: { nome?: string; numero?: string },
): EmpresaParecida[] {
  const digitos = apenasDigitos(numero);
  const nomeNormalizado = normalizarNome(nome);
  const resultado: EmpresaParecida[] = [];
  for (const e of empresas) {
    if (digitos !== '' && apenasDigitos(e.numeroWhatsapp) === digitos) {
      resultado.push({ id: e.id, empresa: e.empresa, por: 'numero' });
    } else if (nomeNormalizado !== '' && normalizarNome(e.empresa) === nomeNormalizado) {
      resultado.push({ id: e.id, empresa: e.empresa, por: 'nome' });
    }
  }
  return resultado;
}
