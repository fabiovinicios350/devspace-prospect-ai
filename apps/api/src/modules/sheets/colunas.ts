/**
 * Mapa das colunas da planilha (docs/SPREADSHEET_SCHEMA.md). A ordem aqui é a ordem na
 * planilha: índice 0 = coluna A. Antes de ler, o painel confere se o cabeçalho real bate
 * com `cabecalho`; se alguém mover ou renomear uma coluna, a leitura para com erro claro
 * em vez de ler o campo errado.
 */

export interface Coluna<C extends string> {
  letra: string;
  /** Texto esperado no cabeçalho. null = coluna não usada pelo painel (não é conferida). */
  cabecalho: string | null;
  campo: C | null;
}

export const ABA_BASE = 'Base de leads';
/** Linha do cabeçalho na Base; os dados começam na seguinte. */
export const LINHA_CABECALHO_BASE = 4;

export const ABA_HISTORICO = 'Histórico de Prospecção';
export const LINHA_CABECALHO_HISTORICO = 1;

export const COLUNAS_BASE = [
  { letra: 'A', cabecalho: 'ID', campo: 'id' },
  { letra: 'B', cabecalho: 'Empresa', campo: 'empresa' },
  { letra: 'C', cabecalho: 'Status', campo: 'status' },
  { letra: 'D', cabecalho: 'Último contato', campo: 'ultimoContato' },
  { letra: 'E', cabecalho: 'Próxima ação', campo: 'proximaAcao' },
  { letra: 'F', cabecalho: 'Pontuação', campo: 'pontuacao' },
  { letra: 'G', cabecalho: 'Classificação', campo: 'classificacao' },
  { letra: 'H', cabecalho: 'Segmento', campo: 'segmento' },
  { letra: 'I', cabecalho: 'Grupo de segmento', campo: 'grupoSegmento' },
  { letra: 'J', cabecalho: 'Cidade', campo: 'cidade' },
  { letra: 'K', cabecalho: 'Bairro', campo: 'bairro' },
  { letra: 'L', cabecalho: 'Endereço', campo: 'endereco' },
  { letra: 'M', cabecalho: 'Telefone', campo: 'telefone' },
  { letra: 'N', cabecalho: 'WhatsApp', campo: 'whatsappAnalise' },
  { letra: 'O', cabecalho: 'Site', campo: 'site' },
  { letra: 'P', cabecalho: 'Instagram', campo: 'instagram' },
  { letra: 'Q', cabecalho: 'Facebook', campo: 'facebook' },
  { letra: 'R', cabecalho: 'Google Maps', campo: 'googleMaps' },
  { letra: 'S', cabecalho: 'Presença digital', campo: 'presencaDigital' },
  { letra: 'T', cabecalho: 'Oportunidade identificada', campo: 'oportunidade' },
  { letra: 'U', cabecalho: 'Solução (categoria)', campo: 'solucaoCategoria' },
  { letra: 'V', cabecalho: 'Solução recomendada', campo: 'solucaoRecomendada' },
  { letra: 'W', cabecalho: 'Justificativa da solução', campo: 'justificativa' },
  { letra: 'X', cabecalho: 'Benefício potencial', campo: 'beneficio' },
  // Y a AE: critérios e pontos, base das fórmulas de pontuação. O painel não usa.
  { letra: 'Y', cabecalho: null, campo: null },
  { letra: 'Z', cabecalho: null, campo: null },
  { letra: 'AA', cabecalho: null, campo: null },
  { letra: 'AB', cabecalho: null, campo: null },
  { letra: 'AC', cabecalho: null, campo: null },
  { letra: 'AD', cabecalho: null, campo: null },
  { letra: 'AE', cabecalho: null, campo: null },
  { letra: 'AF', cabecalho: 'Evidências / observações da análise', campo: 'evidencias' },
  { letra: 'AG', cabecalho: 'Nota Google', campo: 'notaGoogle' },
  { letra: 'AH', cabecalho: 'Nº avaliações', campo: 'numeroAvaliacoes' },
  { letra: 'AI', cabecalho: 'Fonte das informações', campo: 'fonte' },
  { letra: 'AJ', cabecalho: 'Data da verificação', campo: 'dataVerificacao' },
  { letra: 'AK', cabecalho: 'Lote', campo: 'lote' },
  { letra: 'AL', cabecalho: 'Anotações da prospecção', campo: 'anotacoes' },
  { letra: 'AM', cabecalho: 'Número WhatsApp', campo: 'numeroWhatsapp' },
  { letra: 'AN', cabecalho: 'Contato atual', campo: 'contatoAtual' },
  { letra: 'AO', cabecalho: 'Data de prospecção', campo: 'dataProspeccao' },
  { letra: 'AP', cabecalho: 'Última ação', campo: 'ultimaAcao' },
  { letra: 'AQ', cabecalho: 'Data do próximo contato', campo: 'dataProximoContato' },
  { letra: 'AR', cabecalho: 'Não contatar', campo: 'naoContatar' },
  { letra: 'AS', cabecalho: 'Atualizado em', campo: 'atualizadoEm' },
] as const satisfies readonly Coluna<string>[];

export const COLUNAS_HISTORICO = [
  { letra: 'A', cabecalho: 'ID do registro', campo: 'idRegistro' },
  { letra: 'B', cabecalho: 'Data e hora', campo: 'dataHora' },
  { letra: 'C', cabecalho: 'ID da empresa', campo: 'idEmpresa' },
  { letra: 'D', cabecalho: 'Empresa', campo: 'empresa' },
  { letra: 'E', cabecalho: 'Tipo de ação', campo: 'tipoAcao' },
  { letra: 'F', cabecalho: 'Mensagem utilizada', campo: 'mensagem' },
  { letra: 'G', cabecalho: 'Status anterior', campo: 'statusAnterior' },
  { letra: 'H', cabecalho: 'Novo status', campo: 'novoStatus' },
  { letra: 'I', cabecalho: 'Contato', campo: 'contato' },
  { letra: 'J', cabecalho: 'Telefone utilizado', campo: 'telefone' },
  { letra: 'K', cabecalho: 'Observações ou justificativa', campo: 'observacoes' },
  { letra: 'L', cabecalho: 'Próxima etapa', campo: 'proximaEtapa' },
  { letra: 'M', cabecalho: 'Data do próximo contato', campo: 'dataProximoContato' },
  { letra: 'N', cabecalho: 'Envio registrado', campo: 'envioRegistrado' },
  { letra: 'O', cabecalho: 'Registro desfeito', campo: 'registroDesfeito' },
] as const satisfies readonly Coluna<string>[];

export type CampoBase = NonNullable<(typeof COLUNAS_BASE)[number]['campo']>;
export type CampoHistorico = (typeof COLUNAS_HISTORICO)[number]['campo'];

export function intervaloBase(): string {
  const ultima = COLUNAS_BASE[COLUNAS_BASE.length - 1]?.letra;
  return `'${ABA_BASE}'!A${LINHA_CABECALHO_BASE}:${ultima}`;
}

export function intervaloHistorico(): string {
  const ultima = COLUNAS_HISTORICO[COLUNAS_HISTORICO.length - 1]?.letra;
  return `'${ABA_HISTORICO}'!A${LINHA_CABECALHO_HISTORICO}:${ultima}`;
}

/** Compara cabeçalhos ignorando espaços extras e quebras de linha. */
export function normalizarCabecalho(texto: string): string {
  return texto.replace(/\s+/g, ' ').trim();
}

export const ABA_ESTRATEGIA = 'Estratégia comercial';
/** Cabeçalho da tabela de estratégias; depois dela vêm os "Princípios da abordagem". */
export const LINHA_CABECALHO_ESTRATEGIA = 4;

export const COLUNAS_ESTRATEGIA = [
  { letra: 'A', cabecalho: 'Segmento', campo: 'segmento' },
  { letra: 'B', cabecalho: 'Problemas digitais mais comuns', campo: 'problemas' },
  { letra: 'C', cabecalho: 'Soluções que podem ser oferecidas', campo: 'solucoes' },
  { letra: 'D', cabecalho: 'Benefícios a destacar', campo: 'beneficios' },
  { letra: 'E', cabecalho: 'Argumento para iniciar a conversa', campo: 'argumento' },
  { letra: 'F', cabecalho: 'Exemplo de abordagem consultiva', campo: 'exemplo' },
] as const satisfies readonly Coluna<string>[];

export type CampoEstrategia = (typeof COLUNAS_ESTRATEGIA)[number]['campo'];

export function intervaloEstrategia(): string {
  return `'${ABA_ESTRATEGIA}'!A${LINHA_CABECALHO_ESTRATEGIA}:F`;
}

/** Colunas de fórmula da Base (F, G e Y a AE): o painel nunca grava nelas. */
export const COLUNAS_FORMULA_BASE: ReadonlySet<string> = new Set(['F', 'G', 'Y', 'Z', 'AA', 'AB', 'AC', 'AD', 'AE']);

/** Índice da coluna de um campo (0 = coluna A). */
export function indiceDoCampo<C extends string>(colunas: readonly Coluna<C>[], campo: C): number {
  const indice = colunas.findIndex((c) => c.campo === campo);
  if (indice < 0) throw new Error(`campo sem coluna: ${campo}`);
  return indice;
}
