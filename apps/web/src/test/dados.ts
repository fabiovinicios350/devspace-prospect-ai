import type { DetalheEmpresa, Empresa } from '../api/tipos';

/** Empresa fictícia para testes. */
export function empresaFicticia(parcial: Partial<Empresa> = {}): Empresa {
  return {
    linha: 5,
    id: 1,
    empresa: 'Padaria Exemplo',
    status: 'Não abordado',
    ultimoContato: '',
    proximaAcao: '',
    pontuacao: 50,
    classificacao: 'Prioridade alta',
    segmento: 'Padaria',
    grupoSegmento: 'Comércio e outros',
    cidade: 'Cidade Fictícia',
    bairro: 'Centro',
    endereco: 'Rua Fictícia, 100',
    telefone: '',
    whatsappAnalise: '',
    site: '',
    instagram: '',
    facebook: '',
    googleMaps: '',
    presencaDigital: 'Presença digital básica',
    oportunidade: 'Texto fictício',
    solucaoCategoria: 'Landing Page',
    solucaoRecomendada: '',
    justificativa: '',
    beneficio: '',
    evidencias: '',
    notaGoogle: '',
    numeroAvaliacoes: '',
    fonte: 'Google Maps',
    dataVerificacao: '',
    lote: 'Lote 1',
    anotacoes: '',
    numeroWhatsapp: '',
    contatoAtual: '',
    dataProspeccao: '',
    ultimaAcao: '',
    dataProximoContato: '',
    naoContatar: false,
    atualizadoEm: '',
    prazo: null,
    grupo: 'nao-abordadas',
    comecarPorAqui: false,
    duplicidade: null,
    ...parcial,
  };
}

export function detalheFicticio(parcial: Partial<DetalheEmpresa> = {}): DetalheEmpresa {
  return {
    empresa: empresaFicticia(),
    historico: [],
    contatosAnteriores: [],
    estrategia: null,
    principios: [],
    ...parcial,
  };
}

export function respostaJson(corpo: unknown, status = 200): Response {
  return new Response(JSON.stringify(corpo), { status, headers: { 'content-type': 'application/json' } });
}
