import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { detalheFicticio, empresaFicticia, respostaJson } from '../../../test/dados';
import { EmpresasPage } from '../EmpresasPage';
import { linkSeguro, mascararTelefone } from '../formato';
import { DetalhePainel } from './DetalhePainel';

function Endereco() {
  const { pathname, search } = useLocation();
  return <output data-testid="endereco">{pathname + search}</output>;
}

function renderizar(url: string) {
  return render(
    <MemoryRouter initialEntries={[url]}>
      <Routes>
        <Route path="/empresas" element={<EmpresasPage />}>
          <Route path=":id" element={<DetalhePainel />} />
        </Route>
      </Routes>
      <Endereco />
    </MemoryRouter>,
  );
}

/** Responde conforme a URL pedida. */
function simularApi(rotas: Record<string, () => Response>) {
  const fetch = vi.fn<typeof globalThis.fetch>(async (entrada) => {
    const url = String(entrada);
    const resposta = rotas[url];
    if (!resposta) throw new Error(`rota inesperada: ${url}`);
    return resposta();
  });
  vi.stubGlobal('fetch', fetch);
  return fetch;
}

const lista = () =>
  respostaJson({
    total: 1,
    linhasIgnoradas: [],
    empresas: [empresaFicticia({ id: 7, empresa: 'Caçambas Exemplo', cidade: 'Sumaré' })],
  });

const detalhe = () =>
  respostaJson(
    detalheFicticio({
      empresa: empresaFicticia({
        id: 7,
        empresa: 'Caçambas Exemplo',
        status: 'Aguardando responsável',
        numeroWhatsapp: '5519988887412',
        contatoAtual: 'Maria',
        site: 'https://exemplo.com.br',
        instagram: 'javascript:alert(1)',
        presencaDigital: 'Presença digital muito limitada',
        prazo: { data: '2027-01-08', situacao: 'atrasado', dias: -2 },
      }),
      contatosAnteriores: ['Recepção'],
      historico: [
        {
          linha: 3, idRegistro: 'H-2', dataHora: '05/01/2027 14:10', idEmpresa: 7, empresa: 'Caçambas Exemplo',
          tipoAcao: 'Responsável solicitado', mensagem: 'Mensagem fictícia', statusAnterior: 'Saudação enviada',
          novoStatus: 'Aguardando responsável', contato: 'Recepção', telefone: '', observacoes: '', proximaEtapa: '',
          dataProximoContato: '', envioRegistrado: true, registroDesfeito: '',
        },
      ],
      estrategia: {
        segmento: 'Caçambas (locação, fabricação e reforma)', problemas: 'Sem site', solucoes: 'LP de locação',
        beneficios: 'Pedido direto', argumento: 'Pesquisa no celular', exemplo: 'Olá…',
      },
      principios: ['Uma mensagem, uma pergunta.'],
    }),
  );

describe('DetalhePainel', () => {
  it('abre pela lista, mantém os filtros na URL e fecha com Esc voltando à lista filtrada', async () => {
    simularApi({ '/api/empresas': lista, '/api/empresas/7': detalhe });
    renderizar('/empresas?cidade=Sumar%C3%A9');

    await userEvent.click(await screen.findByRole('link', { name: 'Caçambas Exemplo' }));
    const painel = await screen.findByRole('dialog', { name: 'Caçambas Exemplo' });
    expect(screen.getByTestId('endereco')).toHaveTextContent('/empresas/7?cidade=Sumar%C3%A9');
    expect(within(painel).getByText('Aguardando responsável')).toBeInTheDocument();
    expect(within(painel).getByText('(19) 9····-412')).toBeInTheDocument();
    expect(within(painel).getByText(/atrasado 2 dias/)).toHaveClass('text-danger');

    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByTestId('endereco')).toHaveTextContent('/empresas?cidade=Sumar%C3%A9');
  });

  it('aba Dados: contatos, número completo e só links http(s)', async () => {
    simularApi({ '/api/empresas': lista, '/api/empresas/7': detalhe });
    renderizar('/empresas/7');
    const painel = await screen.findByRole('dialog', { name: 'Caçambas Exemplo' });
    expect(within(painel).getByText('Recepção')).toBeInTheDocument();
    expect(within(painel).getByText('5519988887412')).toBeInTheDocument();
    expect(within(painel).getByRole('link', { name: /exemplo\.com\.br/ })).toHaveAttribute('rel', 'noopener noreferrer');
    expect(within(painel).queryByRole('link', { name: /alert/ })).not.toBeInTheDocument();
    expect(within(painel).getByText('javascript:alert(1)')).toBeInTheDocument();
  });

  it('abas Análise (com estratégia e princípios) e Histórico', async () => {
    simularApi({ '/api/empresas': lista, '/api/empresas/7': detalhe });
    renderizar('/empresas/7');
    const painel = await screen.findByRole('dialog', { name: 'Caçambas Exemplo' });

    await userEvent.click(within(painel).getByRole('tab', { name: 'Análise' }));
    expect(within(painel).getByText('Presença digital muito limitada')).toBeInTheDocument();
    expect(within(painel).getByText('Pesquisa no celular')).toBeInTheDocument();
    expect(within(painel).getByText('Uma mensagem, uma pergunta.')).toBeInTheDocument();

    await userEvent.click(within(painel).getByRole('tab', { name: /Histórico/ }));
    expect(within(painel).getByText('Responsável solicitado')).toBeInTheDocument();
    expect(within(painel).getByText('Saudação enviada → Aguardando responsável')).toBeInTheDocument();
  });

  it('sem histórico e sem estratégia: mensagens claras', async () => {
    simularApi({
      '/api/empresas': lista,
      '/api/empresas/7': () =>
        respostaJson(detalheFicticio({ empresa: empresaFicticia({ id: 7, empresa: 'Imobiliária Teste', segmento: 'Imobiliária' }) })),
    });
    renderizar('/empresas/7');
    const painel = await screen.findByRole('dialog', { name: 'Imobiliária Teste' });
    await userEvent.click(within(painel).getByRole('tab', { name: 'Análise' }));
    expect(within(painel).getByText(/não tem uma linha para o segmento “Imobiliária”/)).toBeInTheDocument();
    await userEvent.click(within(painel).getByRole('tab', { name: /Histórico/ }));
    expect(within(painel).getByText('Nenhuma ação registrada ainda')).toBeInTheDocument();
  });

  it('empresa inexistente: erro da API com "Tentar de novo"', async () => {
    simularApi({
      '/api/empresas': lista,
      '/api/empresas/99': () =>
        respostaJson({ erro: { codigo: 'NAO_ENCONTRADO', mensagem: 'Empresa não encontrada na planilha.' } }, 404),
    });
    renderizar('/empresas/99');
    const painel = await screen.findByRole('dialog');
    expect(await within(painel).findByRole('alert')).toHaveTextContent('Empresa não encontrada na planilha.');
    expect(within(painel).getByRole('button', { name: 'Tentar de novo' })).toBeInTheDocument();
  });
});

describe('formatos do detalhe', () => {
  it('mascararTelefone', () => {
    expect(mascararTelefone('5519988887412')).toBe('(19) 9····-412');
    expect(mascararTelefone('(19) 3333-4444')).toBe('(19) 3····-444');
    expect(mascararTelefone('')).toBe('');
  });

  it('linkSeguro só aceita http(s)', () => {
    expect(linkSeguro('https://exemplo.com.br/a')).toBe('https://exemplo.com.br/a');
    expect(linkSeguro('javascript:alert(1)')).toBeNull();
    expect(linkSeguro('@perfil')).toBeNull();
  });
});
