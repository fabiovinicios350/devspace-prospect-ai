/**
 * Formato das respostas da API (apps/api). Só tipos: as regras ficam no back-end.
 * Quando a API mudar, atualize aqui junto.
 */

export type SituacaoPrazo = 'atrasado' | 'hoje' | 'futuro';

export interface Prazo {
  /** "AAAA-MM-DD" */
  data: string;
  situacao: SituacaoPrazo;
  /** Negativo = atrasado há N dias; 0 = hoje. */
  dias: number;
}

export type Grupo = 'nao-abordadas' | 'em-andamento' | 'em-negociacao' | 'futuros' | 'encerradas';

export interface Duplicidade {
  porNumero: number[];
  porNome: number[];
}

/** Uma linha da Base de leads, como a planilha mostra, mais o que a API calcula. */
export interface Empresa {
  linha: number;
  id: number;
  empresa: string;
  status: string;
  ultimoContato: string;
  proximaAcao: string;
  pontuacao: number | null;
  classificacao: string;
  segmento: string;
  grupoSegmento: string;
  cidade: string;
  bairro: string;
  endereco: string;
  telefone: string;
  whatsappAnalise: string;
  site: string;
  instagram: string;
  facebook: string;
  googleMaps: string;
  presencaDigital: string;
  oportunidade: string;
  solucaoCategoria: string;
  solucaoRecomendada: string;
  justificativa: string;
  beneficio: string;
  evidencias: string;
  notaGoogle: string;
  numeroAvaliacoes: string;
  fonte: string;
  dataVerificacao: string;
  lote: string;
  anotacoes: string;
  numeroWhatsapp: string;
  contatoAtual: string;
  dataProspeccao: string;
  ultimaAcao: string;
  dataProximoContato: string;
  naoContatar: boolean;
  atualizadoEm: string;
  prazo: Prazo | null;
  /** Aba da tela Empresas (null = status fora dos 8). */
  grupo: Grupo | null;
  comecarPorAqui: boolean;
  duplicidade: Duplicidade | null;
}

export interface RespostaEmpresas {
  total: number;
  empresas: Empresa[];
  linhasIgnoradas: number[];
}

export interface RegistroHistorico {
  linha: number;
  idRegistro: string;
  dataHora: string;
  idEmpresa: number | null;
  empresa: string;
  tipoAcao: string;
  mensagem: string;
  statusAnterior: string;
  novoStatus: string;
  contato: string;
  telefone: string;
  observacoes: string;
  proximaEtapa: string;
  dataProximoContato: string;
  envioRegistrado: boolean;
  registroDesfeito: string;
}

export interface Estrategia {
  segmento: string;
  problemas: string;
  solucoes: string;
  beneficios: string;
  argumento: string;
  exemplo: string;
}

export interface DetalheEmpresa {
  empresa: Empresa;
  historico: RegistroHistorico[];
  contatosAnteriores: string[];
  estrategia: Estrategia | null;
  principios: string[];
}

export interface RespostaMe {
  email: string;
}

export interface CorpoErro {
  erro: { codigo: string; mensagem: string; detalhes?: unknown };
}

/** Campos que o botão Editar pode mudar (o back-end recusa os demais). */
export type CampoEditavel =
  | 'empresa'
  | 'contatoAtual'
  | 'numeroWhatsapp'
  | 'telefone'
  | 'segmento'
  | 'grupoSegmento'
  | 'endereco'
  | 'bairro'
  | 'cidade'
  | 'anotacoes'
  | 'fonte';

/** PATCH /api/empresas/:id: o "Atualizado em" lido e, por campo mudado, o valor visto e o novo. */
export interface CorpoEdicao {
  atualizadoEm: string;
  alteracoes: Partial<Record<CampoEditavel, { antes: string; depois: string }>>;
}

export type ResultadoEdicao = { gravado: false } | { gravado: true; idRegistro: string };

/** Detalhes do erro CONFLITO: a empresa como está agora na planilha. */
export interface DetalhesConflito {
  atual?: Empresa;
}

/** Campos do cadastro: os do Editar mais Site, Instagram, Google Maps e Lote. */
export type CampoCadastro = CampoEditavel | 'site' | 'instagram' | 'googleMaps' | 'lote';
export type CorpoCadastro = Partial<Record<CampoCadastro, string>>;
export interface ResultadoCadastro {
  id: number;
  idRegistro: string;
}

/** Empresa existente parecida com a que está sendo cadastrada (aviso de duplicidade). */
export interface EmpresaParecida {
  id: number;
  empresa: string;
  por: 'numero' | 'nome';
}
