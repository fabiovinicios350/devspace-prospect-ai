/**
 * Número WhatsApp (coluna AM): só dígitos, 55 + DDD + número (SPREADSHEET_SCHEMA §2.2,
 * INTEGRATIONS §3). Aceita o que se digita no dia a dia: "(19) 99999-8888",
 * "19 3333-4444", "+55 19 99999-8888".
 */
export type ResultadoNumero = { ok: true; numero: string } | { ok: false; mensagem: string };

const MENSAGEM_INVALIDO =
  'Número WhatsApp inválido: informe DDD e número, por exemplo (19) 99999-8888.';

export function normalizarNumeroWhatsapp(texto: string): ResultadoNumero {
  const digitos = texto.replace(/\D/g, '');
  if (digitos === '') return { ok: true, numero: '' };

  // Sem o 55: DDD (2 dígitos) + número fixo (8) ou celular (9).
  const completo =
    digitos.length === 10 || digitos.length === 11 ? `55${digitos}` : digitos;

  const partes = /^55([1-9][1-9])(\d{8,9})$/.exec(completo);
  if (!partes) return { ok: false, mensagem: MENSAGEM_INVALIDO };
  const numero = partes[2] ?? '';
  // Celular com 9 dígitos sempre começa com 9.
  if (numero.length === 9 && !numero.startsWith('9')) return { ok: false, mensagem: MENSAGEM_INVALIDO };
  return { ok: true, numero: completo };
}
