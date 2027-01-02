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

const formatoDataHora = new Intl.DateTimeFormat('en-CA', {
  timeZone: FUSO,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});

function partesEmSaoPaulo(agora: number): Record<'year' | 'month' | 'day' | 'hour' | 'minute' | 'second', number> {
  const partes = Object.fromEntries(
    formatoDataHora.formatToParts(new Date(agora)).map((p) => [p.type, Number(p.value)]),
  );
  return partes as Record<'year' | 'month' | 'day' | 'hour' | 'minute' | 'second', number>;
}

/** Dia zero das datas da planilha (Google Sheets e Excel): 30/12/1899. */
const DIA_ZERO_PLANILHA = Date.UTC(1899, 11, 30);

/**
 * Data e hora de São Paulo como número de série da planilha (dias desde 30/12/1899, com a
 * hora como fração). Gravado assim, vale a mesma data seja qual for o fuso ou o idioma da
 * planilha; a formatação da coluna (dd/mm/aaaa hh:mm) cuida da exibição.
 */
export function serialPlanilha(agora: number): number {
  const p = partesEmSaoPaulo(agora);
  const relogioLocal = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return (relogioLocal - DIA_ZERO_PLANILHA) / 86_400_000;
}

/** Número de série da planilha como "dd/mm/aaaa hh:mm" (como a planilha mostra). */
export function textoDoSerial(serial: number): string {
  const data = new Date(DIA_ZERO_PLANILHA + Math.round(serial * 86_400_000));
  const dois = (n: number) => String(n).padStart(2, '0');
  return (
    `${dois(data.getUTCDate())}/${dois(data.getUTCMonth() + 1)}/${data.getUTCFullYear()} ` +
    `${dois(data.getUTCHours())}:${dois(data.getUTCMinutes())}`
  );
}
