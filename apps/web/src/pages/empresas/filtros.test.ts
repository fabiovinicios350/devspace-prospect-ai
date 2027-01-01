import { describe, expect, it } from 'vitest';
import { empresaFicticia } from '../../test/dados';
import {
  contarMaisFiltro,
  contarPorAba,
  escreverFiltros,
  filtrar,
  lerFiltros,
  opcoesDoFiltro,
  passaNaBusca,
  type Filtros,
} from './filtros';

const vazio = (): Filtros => lerFiltros(new URLSearchParams());

const empresas = [
  empresaFicticia({ id: 1, empresa: 'São Bento', cidade: 'Campinas', status: 'Não abordado', comecarPorAqui: true }),
  empresaFicticia({ id: 2, empresa: 'Norte', cidade: 'Sumaré', status: 'Em negociação', grupo: 'em-negociacao', telefone: '(19) 3333-4444' }),
  empresaFicticia({ id: 3, empresa: 'Sul', cidade: 'Campinas', status: 'Futuro cliente', grupo: 'futuros', naoContatar: true, numeroWhatsapp: '5519988887777' }),
];

describe('URL', () => {
  it('lê e escreve os mesmos filtros', () => {
    const params = new URLSearchParams('aba=futuros&q=sul&cidade=Campinas&cidade=Sumar%C3%A9&mais=nao-contatar&mais=invalido');
    const filtros = lerFiltros(params);
    expect(filtros).toMatchObject({ aba: 'futuros', busca: 'sul', mais: ['nao-contatar'] });
    expect(filtros.lista.cidade).toEqual(['Campinas', 'Sumaré']);
    expect(lerFiltros(escreverFiltros(filtros))).toEqual(filtros);
  });

  it('aba desconhecida vira Todas; filtros vazios não aparecem na URL', () => {
    expect(lerFiltros(new URLSearchParams('aba=xyz')).aba).toBe('todas');
    expect(escreverFiltros(vazio()).toString()).toBe('');
  });
});

describe('busca', () => {
  it('nome e bairro sem acento; telefone pelos dígitos', () => {
    expect(passaNaBusca(empresas[0]!, 'sao bento')).toBe(true);
    expect(passaNaBusca(empresas[1]!, '3333-44')).toBe(true);
    expect(passaNaBusca(empresas[2]!, '988887')).toBe(true);
    expect(passaNaBusca(empresas[2]!, '12')).toBe(false); // poucos dígitos não buscam telefone
  });
});

describe('filtrar e contar', () => {
  it('combina aba, lista e mais filtros', () => {
    const filtros = { ...vazio(), lista: { ...vazio().lista, cidade: ['Campinas'] }, mais: ['nao-contatar' as const] };
    expect(filtrar(empresas, filtros).map((e) => e.id)).toEqual([3]);
  });

  it('contagem das abas respeita os outros filtros', () => {
    const filtros = { ...vazio(), aba: 'futuros' as const, lista: { ...vazio().lista, cidade: ['Campinas'] } };
    const contagens = contarPorAba(empresas, filtros);
    expect(contagens).toMatchObject({ todas: 2, comecar: 1, 'nao-abordadas': 1, futuros: 1, 'em-negociacao': 0 });
  });

  it('opções de um filtro ignoram o próprio filtro e seguem a ordem dos status', () => {
    const filtros = { ...vazio(), lista: { ...vazio().lista, status: ['Futuro cliente'] } };
    expect(opcoesDoFiltro(empresas, filtros, 'status')).toEqual([
      { valor: 'Não abordado', contagem: 1 },
      { valor: 'Em negociação', contagem: 1 },
      { valor: 'Futuro cliente', contagem: 1 },
    ]);
    expect(opcoesDoFiltro(empresas, filtros, 'cidade')).toEqual([
      { valor: 'Campinas', contagem: 1 },
      { valor: 'Sumaré', contagem: 0 },
    ]);
  });

  it('contagem de "mais filtros"', () => {
    expect(contarMaisFiltro(empresas, vazio(), 'sem-whatsapp')).toBe(2);
    expect(contarMaisFiltro(empresas, vazio(), 'nao-contatar')).toBe(1);
  });
});
