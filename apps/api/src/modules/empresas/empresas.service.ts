import type { Empresa, LeituraBase } from '../sheets/planilha.js';
import { comecarPorAqui, grupoDoStatus, type Grupo } from './classificacao.js';
import { encontrarDuplicidades, type Duplicidade } from './duplicidade.js';
import { calcularPrazo, type Prazo } from './prazo.js';

/** Empresa como a API entrega: os dados da planilha mais o que as regras calculam. */
export type EmpresaResposta = Empresa & {
  prazo: Prazo | null;
  grupo: Grupo | null;
  comecarPorAqui: boolean;
  duplicidade: Duplicidade | null;
};

export function montarEmpresas({ empresas }: LeituraBase, agora: number): EmpresaResposta[] {
  const duplicidades = encontrarDuplicidades(empresas);
  return empresas.map((empresa) => ({
    ...empresa,
    prazo: calcularPrazo(empresa.dataProximoContato, agora),
    grupo: grupoDoStatus(empresa.status),
    comecarPorAqui: comecarPorAqui(empresa),
    duplicidade: duplicidades.get(empresa.id) ?? null,
  }));
}
