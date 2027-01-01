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

export interface Empresa {
  linha: number;
  id: number;
  empresa: string;
  status: string;
  segmento: string;
  grupoSegmento: string;
  cidade: string;
  bairro: string;
  classificacao: string;
  telefone: string;
  presencaDigital: string;
  lote: string;
  solucaoCategoria: string;
  oportunidade: string;
  pontuacao: number | null;
  numeroWhatsapp: string;
  naoContatar: boolean;
  dataProximoContato: string;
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

export interface RespostaMe {
  email: string;
}

export interface CorpoErro {
  erro: { codigo: string; mensagem: string };
}
