import type { Estrategia } from '../sheets/planilha.js';

/**
 * Qual linha da aba "Estratégia comercial" vale para cada segmento da Base de leads.
 * A Base usa nomes livres (39 em 01/01/2027) e a Estratégia tem 10 linhas mais gerais.
 * Arquivo versionado de propósito: conferido pelo Fábio; ao cadastrar um segmento novo,
 * inclua aqui. Segmento sem correspondência mostra só os princípios da abordagem.
 */
export const ESTRATEGIA_POR_SEGMENTO: Record<string, string> = {
  // Clínicas odontológicas
  'Clínica odontológica': 'Clínicas odontológicas',
  'Clínica odontológica (rede)': 'Clínicas odontológicas',
  // Clínicas veterinárias
  'Clínica veterinária': 'Clínicas veterinárias',
  'Clínica veterinária 24h': 'Clínicas veterinárias',
  'Clínica veterinária (4 unidades, 24h)': 'Clínicas veterinárias',
  // Fisioterapia, pilates e estética
  'Clínica de estética': 'Fisioterapia, pilates e estética',
  Fisioterapia: 'Fisioterapia, pilates e estética',
  'Fisioterapia e pilates': 'Fisioterapia, pilates e estética',
  'Fisioterapia / estética': 'Fisioterapia, pilates e estética',
  // Escritórios de advocacia
  'Escritório de advocacia': 'Escritórios de advocacia',
  // Contabilidades
  Contabilidade: 'Contabilidades',
  // Energia solar
  'Energia solar': 'Energia solar',
  'Energia solar / aquecimento de piscina': 'Energia solar',
  // Climatização, mecânica, serralheria, piscinas, dedetização
  Climatização: 'Climatização, mecânica, serralheria, piscinas, dedetização',
  'Oficina mecânica': 'Climatização, mecânica, serralheria, piscinas, dedetização',
  Serralheria: 'Climatização, mecânica, serralheria, piscinas, dedetização',
  'Piscinas (produtos e serviços)': 'Climatização, mecânica, serralheria, piscinas, dedetização',
  Dedetizadora: 'Climatização, mecânica, serralheria, piscinas, dedetização',
  // Marcenaria, construção e reformas
  Marcenaria: 'Marcenaria, construção e reformas',
  'Marcenaria / planejados': 'Marcenaria, construção e reformas',
  'Móveis planejados': 'Marcenaria, construção e reformas',
  Construtora: 'Marcenaria, construção e reformas',
  'Construção e reformas': 'Marcenaria, construção e reformas',
  'Engenharia civil': 'Marcenaria, construção e reformas',
  // Eventos, buffets, escolas e gráficas
  'Buffet / eventos': 'Eventos, buffets, escolas e gráficas',
  'Espaço para eventos': 'Eventos, buffets, escolas e gráficas',
  'Escola de idiomas': 'Eventos, buffets, escolas e gráficas',
  'Gráfica / comunicação': 'Eventos, buffets, escolas e gráficas',
  'Comunicação visual': 'Eventos, buffets, escolas e gráficas',
  // Caçambas (locação, fabricação e reforma)
  'Locação de caçambas': 'Caçambas (locação, fabricação e reforma)',
  'Caçambas e terraplanagem': 'Caçambas (locação, fabricação e reforma)',
  'Caçambas e coleta de resíduos': 'Caçambas (locação, fabricação e reforma)',
  'Fabricação e reforma de caçambas': 'Caçambas (locação, fabricação e reforma)',
  'Mini caçambas': 'Caçambas (locação, fabricação e reforma)',
  'Remoção de entulho (barril)': 'Caçambas (locação, fabricação e reforma)',
  'Gestão de resíduos': 'Caçambas (locação, fabricação e reforma)',
  // Sem estratégia específica na planilha: Imobiliária, Segurança eletrônica,
  // Segurança eletrônica / telecom.
};

const normalizar = (texto: string) => texto.normalize('NFC').replace(/\s+/g, ' ').trim().toLowerCase();

/** Estratégia do segmento da empresa, ou null se o segmento não tiver correspondência. */
export function estrategiaDoSegmento(segmento: string, estrategias: Estrategia[]): Estrategia | null {
  const alvo = Object.entries(ESTRATEGIA_POR_SEGMENTO).find(([seg]) => normalizar(seg) === normalizar(segmento))?.[1];
  if (!alvo) return null;
  return estrategias.find((e) => normalizar(e.segmento) === normalizar(alvo)) ?? null;
}
