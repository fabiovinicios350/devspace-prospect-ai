import type { Empresa } from '../api/tipos';

/** Empresa fictícia para testes. */
export function empresaFicticia(parcial: Partial<Empresa> = {}): Empresa {
  return {
    linha: 5,
    id: 1,
    empresa: 'Padaria Exemplo',
    status: 'Não abordado',
    segmento: 'Padaria',
    grupoSegmento: 'Comércio e outros',
    cidade: 'Cidade Fictícia',
    bairro: 'Centro',
    classificacao: 'Prioridade alta',
    telefone: '',
    presencaDigital: 'Presença digital básica',
    lote: 'Lote 1',
    solucaoCategoria: 'Landing Page',
    oportunidade: 'Texto fictício',
    pontuacao: 50,
    numeroWhatsapp: '',
    naoContatar: false,
    dataProximoContato: '',
    atualizadoEm: '',
    prazo: null,
    grupo: 'nao-abordadas',
    comecarPorAqui: false,
    duplicidade: null,
    ...parcial,
  };
}

export function respostaJson(corpo: unknown, status = 200): Response {
  return new Response(JSON.stringify(corpo), { status, headers: { 'content-type': 'application/json' } });
}
