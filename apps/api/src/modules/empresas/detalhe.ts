import type { Estrategia, RegistroHistorico } from '../sheets/planilha.js';
import type { EmpresaResposta } from './empresas.service.js';

export interface DetalheEmpresa {
  empresa: EmpresaResposta;
  /** Ações da empresa, da mais recente para a mais antiga. */
  historico: RegistroHistorico[];
  /** Pessoas com quem já se falou, vindas do Histórico, sem o contato atual. */
  contatosAnteriores: string[];
  estrategia: Estrategia | null;
  principios: string[];
}

export function historicoDaEmpresa(registros: RegistroHistorico[], idEmpresa: number): RegistroHistorico[] {
  // O Histórico só recebe inclusões no fim: a ordem das linhas é a ordem das ações.
  return registros.filter((r) => r.idEmpresa === idEmpresa).sort((a, b) => b.linha - a.linha);
}

export function contatosAnteriores(historico: RegistroHistorico[], contatoAtual: string): string[] {
  const atual = contatoAtual.trim().toLowerCase();
  const vistos = new Set<string>();
  const nomes: string[] = [];
  for (const { contato } of historico) {
    const nome = contato.trim();
    const chave = nome.toLowerCase();
    if (nome === '' || chave === atual || vistos.has(chave)) continue;
    vistos.add(chave);
    nomes.push(nome);
  }
  return nomes;
}
