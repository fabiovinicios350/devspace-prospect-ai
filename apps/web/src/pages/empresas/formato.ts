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
