import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { empresaFicticia, respostaJson } from '../../test/dados';
import { EmpresasPage } from './EmpresasPage';

function renderizar(url = '/empresas') {
  return render(
    <MemoryRouter initialEntries={[url]}>
      <EmpresasPage />
    </MemoryRouter>,
  );
}

function simularApi(...respostas: (Response | Error)[]) {
  const fetch = vi.fn<typeof globalThis.fetch>();
  for (const r of respostas) {
    if (r instanceof Error) fetch.mockRejectedValueOnce(r);
    else fetch.mockResolvedValueOnce(r);
  }
  vi.stubGlobal('fetch', fetch);
  return fetch;
}

describe('EmpresasPage', () => {
  it('mostra o carregamento e depois as empresas ordenadas por pontuação', async () => {
    simularApi(
      respostaJson({
        total: 2,
        linhasIgnoradas: [],
        empresas: [
          empresaFicticia({ id: 1, empresa: 'Oficina Teste', pontuacao: 30 }),
          empresaFicticia({ id: 2, empresa: 'Clínica Modelo', pontuacao: 90, status: 'Em negociação' }),
        ],
      }),
    );
    renderizar();

    expect(screen.getByRole('status')).toHaveTextContent('Lendo a planilha');
    const linhas = await screen.findAllByRole('row');
    expect(linhas).toHaveLength(3); // cabeçalho + 2
    expect(within(linhas[1]!).getByText('Clínica Modelo')).toBeInTheDocument();
    expect(within(linhas[1]!).getByText('Em negociação')).toBeInTheDocument();
    expect(within(linhas[2]!).getByText('Oficina Teste')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Empresas/ })).toHaveTextContent('2');
  });

  it('prazo atrasado aparece em vermelho; Não contatar tem selo próprio', async () => {
    simularApi(
      respostaJson({
        total: 1,
        linhasIgnoradas: [],
        empresas: [
          empresaFicticia({
            naoContatar: true,
            prazo: { data: '2027-01-08', situacao: 'atrasado', dias: -2 },
          }),
        ],
      }),
    );
    renderizar();

    const prazo = await screen.findByText('Atrasado 2 d');
    expect(prazo).toHaveClass('text-danger');
    expect(screen.getByText('Não contatar')).toBeInTheDocument();
  });

  it('erro da planilha mostra a mensagem da API e "Tentar de novo" recarrega', async () => {
    const fetch = simularApi(
      respostaJson(
        { erro: { codigo: 'SERVICO_INDISPONIVEL', mensagem: 'A planilha não respondeu. Tente de novo em instantes.' } },
        503,
      ),
      respostaJson({ total: 1, linhasIgnoradas: [], empresas: [empresaFicticia()] }),
    );
    renderizar();

    expect(await screen.findByRole('alert')).toHaveTextContent('A planilha não respondeu');
    await userEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }));
    expect(await screen.findByText('Padaria Exemplo')).toBeInTheDocument();
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it('sem conexão: mensagem clara com opção de repetir', async () => {
    simularApi(new TypeError('Failed to fetch'));
    renderizar();
    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível falar com o servidor');
    expect(screen.getByRole('button', { name: 'Tentar de novo' })).toBeInTheDocument();
  });

  it('planilha sem empresas mostra o estado vazio', async () => {
    simularApi(respostaJson({ total: 0, linhasIgnoradas: [], empresas: [] }));
    renderizar();
    expect(await screen.findByText('Nenhuma empresa na planilha')).toBeInTheDocument();
  });

  it('avisa as linhas que ficaram de fora por falta de ID', async () => {
    simularApi(respostaJson({ total: 1, linhasIgnoradas: [9, 12], empresas: [empresaFicticia()] }));
    renderizar();
    expect(await screen.findByText(/ficaram de fora/)).toHaveTextContent('9, 12');
  });

  it('sem sessão (401) vai para o login Google', async () => {
    const assign = vi.fn();
    vi.stubGlobal('location', { ...window.location, assign });
    simularApi(respostaJson({ erro: { codigo: 'NAO_AUTENTICADO', mensagem: 'x' } }, 401));
    renderizar();
    await screen.findByRole('alert');
    expect(assign).toHaveBeenCalledWith('/auth/google');
  });
});

describe('EmpresasPage: abas, busca e filtros', () => {
  const lista = () =>
    respostaJson({
      total: 4,
      linhasIgnoradas: [],
      empresas: [
        empresaFicticia({ id: 1, empresa: 'Clínica Alfa', cidade: 'Campinas', pontuacao: 90, comecarPorAqui: true, numeroWhatsapp: '5511900000001' }),
        empresaFicticia({ id: 2, empresa: 'Oficina Beta', cidade: 'Sumaré', pontuacao: 80, status: 'Em negociação', grupo: 'em-negociacao', numeroWhatsapp: '5511900000002' }),
        empresaFicticia({ id: 3, empresa: 'Gráfica Gama', cidade: 'Campinas', pontuacao: 40, bairro: 'Jardim Flores' }),
        empresaFicticia({ id: 4, empresa: 'Padaria Delta', cidade: 'Sumaré', pontuacao: 20, duplicidade: { porNumero: [], porNome: [9] } }),
      ],
    });

  function nomesVisiveis() {
    return screen.getAllByRole('row').slice(1).map((linha) => linha.querySelector('p')?.textContent);
  }

  it('abas mostram contagens e filtram', async () => {
    simularApi(lista());
    renderizar();
    const aba = await screen.findByRole('tab', { name: /Em negociação/ });
    expect(aba).toHaveTextContent('1');
    expect(screen.getByRole('tab', { name: /Começar por aqui/ })).toHaveTextContent('1');
    await userEvent.click(aba);
    expect(nomesVisiveis()).toEqual(['Oficina Beta']);
  });

  it('a busca acha por nome ou bairro, sem acento', async () => {
    simularApi(lista());
    renderizar();
    await userEvent.type(await screen.findByRole('searchbox'), 'grafica');
    expect(nomesVisiveis()).toEqual(['Gráfica Gama']);
    await userEvent.clear(screen.getByRole('searchbox'));
    await userEvent.type(screen.getByRole('searchbox'), 'flores');
    expect(nomesVisiveis()).toEqual(['Gráfica Gama']);
  });

  it('filtro de cidade com contagem; Limpar filtros quando nada sobra', async () => {
    simularApi(lista());
    renderizar();
    await userEvent.click(await screen.findByRole('button', { name: /Cidade/ }));
    const campinas = screen.getByRole('checkbox', { name: /Campinas/ });
    expect(campinas.closest('label')).toHaveTextContent('2');
    await userEvent.click(campinas);
    expect(nomesVisiveis()).toEqual(['Clínica Alfa', 'Gráfica Gama']);

    await userEvent.click(screen.getByRole('tab', { name: /Em negociação/ }));
    expect(screen.getByText('Nenhuma empresa com esses filtros')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Limpar filtros' }));
    expect(nomesVisiveis()).toEqual(['Oficina Beta']);
  });

  it('mais filtros: sem WhatsApp e possível duplicidade', async () => {
    simularApi(lista());
    renderizar();
    await userEvent.click(await screen.findByRole('button', { name: /Mais filtros/ }));
    await userEvent.click(screen.getByRole('checkbox', { name: /Possível duplicidade/ }));
    expect(nomesVisiveis()).toEqual(['Padaria Delta']);
    expect(screen.getAllByText('Possível duplicidade').length).toBeGreaterThan(0);
  });

  it('os filtros vêm da URL (voltar do detalhe mantém a lista)', async () => {
    simularApi(lista());
    renderizar('/empresas?aba=nao-abordadas&cidade=Sumar%C3%A9');
    await screen.findAllByRole('row');
    expect(nomesVisiveis()).toEqual(['Padaria Delta']);
    expect(screen.getByRole('tab', { name: /Não abordadas/ })).toHaveAttribute('aria-selected', 'true');
  });
});
