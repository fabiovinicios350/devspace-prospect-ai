import type { Empresa, Prazo } from '../../api/tipos';

/** Maior pontuação primeiro; sem pontuação no fim; empate pelo ID. */
export function ordenarPorPontuacao(empresas: Empresa[]): Empresa[] {
  return [...empresas].sort(
    (a, b) => (b.pontuacao ?? -Infinity) - (a.pontuacao ?? -Infinity) || a.id - b.id,
  );
}

/** Iniciais das duas primeiras palavras do nome, para o avatar. */
export function iniciais(nome: string): string {
  const palavras = nome
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter(Boolean);
  return palavras
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

/** Texto da coluna Próximo. A situação (atrasado, hoje) vem calculada pela API. */
export function textoPrazo(prazo: Prazo | null): string {
  if (!prazo) return '—';
  if (prazo.situacao === 'atrasado') return `Atrasado ${-prazo.dias} d`;
  if (prazo.situacao === 'hoje') return 'Hoje';
  const [, mes, dia] = prazo.data.split('-');
  return `${dia}/${mes}`;
}

/**
 * Telefone mascarado para o cabeçalho do detalhe: "(19) 9····-412".
 * Aceita o Número WhatsApp (55 + DDD + número) ou o telefone como a planilha mostra.
 */
export function mascararTelefone(numero: string): string {
  let digitos = numero.replace(/\D/g, '');
  if (digitos.length >= 12 && digitos.startsWith('55')) digitos = digitos.slice(2);
  if (digitos.length < 10) return digitos ? `····${digitos.slice(-3)}` : '';
  const ddd = digitos.slice(0, 2);
  const resto = digitos.slice(2);
  return `(${ddd}) ${resto[0]}····-${resto.slice(-3)}`;
}

/** Só devolve o endereço se for http(s): texto da planilha nunca vira link perigoso. */
export function linkSeguro(texto: string): string | null {
  const valor = texto.trim();
  if (!/^https?:\/\//i.test(valor)) return null;
  try {
    return new URL(valor).href;
  } catch {
    return null;
  }
}
