import type { Empresa, Grupo } from '../../api/tipos';

/**
 * Filtros da tela Empresas. As regras (aba de cada status, Começar por aqui, duplicidade)
 * vêm calculadas da API; aqui só se compara. Os filtros vivem na URL.
 */

export type Aba = 'todas' | 'comecar' | Grupo;

export const ABAS: { id: Aba; rotulo: string }[] = [
  { id: 'todas', rotulo: 'Todas' },
  { id: 'comecar', rotulo: 'Começar por aqui' },
  { id: 'nao-abordadas', rotulo: 'Não abordadas' },
  { id: 'em-andamento', rotulo: 'Em andamento' },
  { id: 'em-negociacao', rotulo: 'Em negociação' },
  { id: 'futuros', rotulo: 'Futuros clientes' },
  { id: 'encerradas', rotulo: 'Encerradas' },
];

/** Filtros de lista (seleção múltipla), na ordem em que aparecem na tela. */
export const CAMPOS_LISTA = {
  status: { rotulo: 'Status', valor: (e: Empresa) => e.status },
  cidade: { rotulo: 'Cidade', valor: (e: Empresa) => e.cidade },
  segmento: { rotulo: 'Segmento', valor: (e: Empresa) => e.segmento },
  oportunidade: { rotulo: 'Oportunidade', valor: (e: Empresa) => e.solucaoCategoria },
  prioridade: { rotulo: 'Prioridade', valor: (e: Empresa) => e.classificacao },
  lote: { rotulo: 'Lote', valor: (e: Empresa) => e.lote },
} as const;

export type CampoLista = keyof typeof CAMPOS_LISTA;
export const CAMPOS: CampoLista[] = ['status', 'cidade', 'segmento', 'oportunidade', 'prioridade', 'lote'];

export const MAIS_FILTROS = {
  'sem-whatsapp': { rotulo: 'Sem WhatsApp', passa: (e: Empresa) => e.numeroWhatsapp.trim() === '' },
  'nao-contatar': { rotulo: 'Não contatar', passa: (e: Empresa) => e.naoContatar },
  duplicidade: { rotulo: 'Possível duplicidade', passa: (e: Empresa) => e.duplicidade !== null },
} as const;

export type MaisFiltro = keyof typeof MAIS_FILTROS;
const CHAVES_MAIS = Object.keys(MAIS_FILTROS) as MaisFiltro[];

export interface Filtros {
  aba: Aba;
  busca: string;
  lista: Record<CampoLista, string[]>;
  mais: MaisFiltro[];
}

/** O que um filtro pode ignorar ao contar as opções dele mesmo. */
export type Ignorar = 'aba' | CampoLista;

// ---------- URL ----------

export function lerFiltros(params: URLSearchParams): Filtros {
  const aba = params.get('aba');
  return {
    aba: ABAS.some((a) => a.id === aba) ? (aba as Aba) : 'todas',
    busca: params.get('q') ?? '',
    lista: Object.fromEntries(CAMPOS.map((c) => [c, params.getAll(c)])) as Record<CampoLista, string[]>,
    mais: params.getAll('mais').filter((m): m is MaisFiltro => (CHAVES_MAIS as string[]).includes(m)),
  };
}

export function escreverFiltros(filtros: Filtros): URLSearchParams {
  const params = new URLSearchParams();
  if (filtros.aba !== 'todas') params.set('aba', filtros.aba);
  if (filtros.busca.trim()) params.set('q', filtros.busca);
  for (const campo of CAMPOS) for (const valor of filtros.lista[campo]) params.append(campo, valor);
  for (const m of filtros.mais) params.append('mais', m);
  return params;
}

export function temFiltroAtivo(filtros: Filtros): boolean {
  return filtros.busca.trim() !== '' || filtros.mais.length > 0 || CAMPOS.some((c) => filtros.lista[c].length > 0);
}

// ---------- comparação ----------

export function normalizarTexto(texto: string): string {
  return texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();
}

/** Busca por nome, telefone (só dígitos, em Telefone ou Número WhatsApp) ou bairro. */
export function passaNaBusca(empresa: Empresa, busca: string): boolean {
  const termo = normalizarTexto(busca);
  if (termo === '') return true;
  if ([empresa.empresa, empresa.bairro].some((campo) => normalizarTexto(campo).includes(termo))) return true;
  const digitos = termo.replace(/\D/g, '');
  return (
    digitos.length >= 3 &&
    [empresa.telefone, empresa.numeroWhatsapp].some((campo) => campo.replace(/\D/g, '').includes(digitos))
  );
}

export function passaNaAba(empresa: Empresa, aba: Aba): boolean {
  if (aba === 'todas') return true;
  if (aba === 'comecar') return empresa.comecarPorAqui;
  return empresa.grupo === aba;
}

export function passa(empresa: Empresa, filtros: Filtros, ignorar?: Ignorar): boolean {
  if (ignorar !== 'aba' && !passaNaAba(empresa, filtros.aba)) return false;
  if (!passaNaBusca(empresa, filtros.busca)) return false;
  for (const campo of CAMPOS) {
    const escolhidos = filtros.lista[campo];
    if (campo !== ignorar && escolhidos.length > 0 && !escolhidos.includes(CAMPOS_LISTA[campo].valor(empresa))) {
      return false;
    }
  }
  return filtros.mais.every((m) => MAIS_FILTROS[m].passa(empresa));
}

export function filtrar(empresas: Empresa[], filtros: Filtros): Empresa[] {
  return empresas.filter((e) => passa(e, filtros));
}

// ---------- contagens ----------

/** Quantas empresas cada aba teria com os demais filtros aplicados. */
export function contarPorAba(empresas: Empresa[], filtros: Filtros): Record<Aba, number> {
  const base = empresas.filter((e) => passa(e, filtros, 'aba'));
  return Object.fromEntries(ABAS.map((a) => [a.id, base.filter((e) => passaNaAba(e, a.id)).length])) as Record<
    Aba,
    number
  >;
}

export interface Opcao {
  valor: string;
  contagem: number;
}

const ORDEM_PRIORIDADE = ['Prioridade muito alta', 'Prioridade alta', 'Prioridade média', 'Prioridade baixa'];
const ORDEM_STATUS = [
  'Não abordado',
  'Saudação enviada',
  'Aguardando responsável',
  'Em prospecção',
  'Em negociação',
  'Cliente conquistado',
  'Futuro cliente',
  'Não interessado',
];

function posicao(ordem: string[], valor: string): number {
  const i = ordem.indexOf(valor);
  return i === -1 ? ordem.length : i;
}

/**
 * Opções de um filtro de lista com a contagem de cada uma, considerando os outros filtros.
 * Opções já escolhidas aparecem mesmo com contagem zero, para poderem ser desmarcadas.
 */
export function opcoesDoFiltro(empresas: Empresa[], filtros: Filtros, campo: CampoLista): Opcao[] {
  const valor = CAMPOS_LISTA[campo].valor;
  const contagens = new Map<string, number>();
  for (const e of empresas) if (valor(e) !== '') contagens.set(valor(e), 0);
  for (const e of empresas.filter((x) => passa(x, filtros, campo))) {
    if (valor(e) !== '') contagens.set(valor(e), (contagens.get(valor(e)) ?? 0) + 1);
  }
  const ordem = campo === 'status' ? ORDEM_STATUS : campo === 'prioridade' ? ORDEM_PRIORIDADE : [];
  return [...contagens.entries()]
    .map(([v, contagem]) => ({ valor: v, contagem }))
    .sort((a, b) => posicao(ordem, a.valor) - posicao(ordem, b.valor) || a.valor.localeCompare(b.valor, 'pt-BR'));
}

export function contarMaisFiltro(empresas: Empresa[], filtros: Filtros, filtro: MaisFiltro): number {
  const semEste = { ...filtros, mais: filtros.mais.filter((m) => m !== filtro) };
  return empresas.filter((e) => passa(e, semEste) && MAIS_FILTROS[filtro].passa(e)).length;
}
