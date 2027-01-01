/**
 * Datas sempre no fuso de São Paulo (CLAUDE.md §3): o Cloud Run roda em UTC.
 * Datas de calendário circulam como texto ISO "AAAA-MM-DD".
 */
export const FUSO = 'America/Sao_Paulo';

const formatoDia = new Intl.DateTimeFormat('en-CA', {
  timeZone: FUSO,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

/** Dia de hoje em São Paulo, como "AAAA-MM-DD". */
export function hojeEmSaoPaulo(agora: number): string {
  return formatoDia.format(new Date(agora));
}

function diaValido(ano: number, mes: number, dia: number): string | null {
  const data = new Date(Date.UTC(ano, mes - 1, dia));
  if (data.getUTCFullYear() !== ano || data.getUTCMonth() !== mes - 1 || data.getUTCDate() !== dia) {
    return null;
  }
  return `${String(ano).padStart(4, '0')}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
}

/**
 * Lê uma data da planilha. Aceita "dd/mm/aaaa" (como a planilha mostra), com hora opcional,
 * e "aaaa-mm-dd". Devolve "AAAA-MM-DD" ou null se não for uma data válida.
 */
export function lerDataPlanilha(texto: string): string | null {
  const limpo = texto.trim();
  const br = /^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s.*)?$/.exec(limpo);
  if (br) return diaValido(Number(br[3]), Number(br[2]), Number(br[1]));
  const iso = /^(\d{4})-(\d{2})-(\d{2})(?:[T\s].*)?$/.exec(limpo);
  if (iso) return diaValido(Number(iso[1]), Number(iso[2]), Number(iso[3]));
  return null;
}

/** Dias de calendário de `de` até `ate` (ambos "AAAA-MM-DD"). */
export function diasEntre(de: string, ate: string): number {
  return Math.round((Date.parse(`${ate}T00:00:00Z`) - Date.parse(`${de}T00:00:00Z`)) / 86_400_000);
}
