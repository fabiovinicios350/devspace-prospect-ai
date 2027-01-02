import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { detalheFicticio, empresaFicticia, respostaJson } from '../../../test/dados';
import { EmpresasPage } from '../EmpresasPage';
import { DetalhePainel } from './DetalhePainel';
import { NovaEmpresaPainel } from './NovaEmpresaPainel';

function Endereco() {
  const { pathname } = useLocation();
  return <output data-testid="endereco">{pathname}</output>;
}

const existentes = [
  empresaFicticia({ id: 3, empresa: 'Oficina Exemplo', cidade: 'Cidade A', lote: 'Lote 1' }),
  empresaFicticia({ id: 12, empresa: 'Padaria Fictícia', cidade: 'Cidade B', lote: 'Lote 2' }),
];

function simularApi({ aoCadastrar, parecidas = [] }: { aoCadastrar?: (corpo: unknown) => Response; parecidas?: unknown[] } = {}) {
  const fetch = vi.fn<typeof globalThis.fetch>(async (entrada, init) => {
    const url = String(entrada);
    if (url === '/api/empresas' && init?.method === 'POST') {
      return (aoCadastrar ?? (() => respostaJson({ id: 13, idRegistro: 'H-000001' }, 201)))(JSON.parse(String(init.body)));
    }
    if (url === '/api/empresas') return respostaJson({ total: 2, linhasIgnoradas: [], empresas: existentes });
    if (url.startsWith('/api/empresas/parecidas?')) return respostaJson({ parecidas });
    if (url === '/api/empresas/13') {
      return respostaJson(detalheFicticio({ empresa: empresaFicticia({ id: 13, empresa: 'Auto Center Exemplo' }) }));
    }
    throw new Error(`rota inesperada: ${url}`);
  });
  vi.stubGlobal('fetch', fetch);
  return fetch;
}

function renderizar(url = '/empresas/nova') {
  return render(
    <MemoryRouter initialEntries={[url]}>
      <Routes>
        <Route path="/empresas" element={<EmpresasPage />}>
          <Route path="nova" element={<NovaEmpresaPainel />} />
          <Route path=":id" element={<DetalhePainel />} />
        </Route>
      </Routes>
      <Endereco />
    </MemoryRouter>,
  );
}

afterEach(() => vi.unstubAllGlobals());

describe('Nova empresa', () => {
  it('o botão Nova empresa da lista abre o painel de cadastro', async () => {
    simularApi();
    const usuario = userEvent.setup();
    renderizar('/empresas');
    await usuario.click(await screen.findByRole('link', { name: 'Nova empresa' }));
    expect(await screen.findByRole('dialog', { name: 'Nova empresa' })).toBeInTheDocument();
    expect(screen.getByTestId('endereco')).toHaveTextContent('/empresas/nova');
  });

  it('mostra o próximo ID e o status inicial', async () => {
    simularApi();
    renderizar();
    const painel = await screen.findByRole('dialog', { name: 'Nova empresa' });
    expect(await within(painel).findByText('ID 13')).toBeInTheDocument();
    expect(within(painel).getByText('Não abordado')).toBeInTheDocument();
  });

  it('sem nome e sem fonte: avisa nos campos e não chama a API', async () => {
    const fetch = simularApi();
    const usuario = userEvent.setup();
    renderizar();
    const painel = await screen.findByRole('dialog', { name: 'Nova empresa' });
    await usuario.click(within(painel).getByRole('button', { name: 'Cadastrar na planilha' }));
    expect(within(painel).getByText('Informe o nome da empresa.')).toBeInTheDocument();
    expect(within(painel).getByText('Informe a fonte das informações.')).toBeInTheDocument();
    expect(within(painel).getByLabelText(/Nome da empresa/)).toHaveAttribute('aria-invalid', 'true');
    expect(fetch.mock.calls.some(([, init]) => init?.method === 'POST')).toBe(false);
  });

  it('cadastra só os campos preenchidos e abre o detalhe da empresa nova com o aviso', async () => {
    const fetch = simularApi();
    const usuario = userEvent.setup();
    renderizar();
    const painel = await screen.findByRole('dialog', { name: 'Nova empresa' });
    await usuario.type(within(painel).getByLabelText(/Nome da empresa/), 'Auto Center Exemplo');
    await usuario.type(within(painel).getByLabelText('Site'), 'https://exemplo.com.br');
    await usuario.type(within(painel).getByLabelText('Lote'), 'Lote 2');
    await usuario.type(within(painel).getByLabelText(/Fonte das informações/), 'Google Maps');
    await usuario.click(within(painel).getByRole('button', { name: 'Cadastrar na planilha' }));

    expect(await screen.findByText('Empresa cadastrada na planilha (ID 13).')).toHaveAttribute('role', 'status');
    expect(screen.getByTestId('endereco')).toHaveTextContent('/empresas/13');
    const post = fetch.mock.calls.find(([, init]) => init?.method === 'POST');
    expect(JSON.parse(String(post?.[1]?.body))).toEqual({
      empresa: 'Auto Center Exemplo',
      site: 'https://exemplo.com.br',
      fonte: 'Google Maps',
      lote: 'Lote 2',
    });
  });

  it('número já cadastrado: avisa com link para a empresa existente, sem bloquear', async () => {
    simularApi({ parecidas: [{ id: 3, empresa: 'Oficina Exemplo', por: 'numero' }] });
    const usuario = userEvent.setup();
    renderizar();
    const painel = await screen.findByRole('dialog', { name: 'Nova empresa' });
    await usuario.type(within(painel).getByLabelText('Número WhatsApp'), '(19) 99999-0000');
    await usuario.tab();
    expect(await within(painel).findByText(/Este número já está em/)).toBeInTheDocument();
    expect(within(painel).getByRole('link', { name: 'Oficina Exemplo (ID 3)' })).toHaveAttribute('href', '/empresas/3');
    expect(within(painel).getByRole('button', { name: 'Cadastrar na planilha' })).toBeEnabled();
  });

  it('erro da planilha: mantém o que foi digitado e mostra a mensagem', async () => {
    simularApi({
      aoCadastrar: () =>
        respostaJson({ erro: { codigo: 'SERVICO_INDISPONIVEL', mensagem: 'A planilha não respondeu e nada foi registrado.' } }, 503),
    });
    const usuario = userEvent.setup();
    renderizar();
    const painel = await screen.findByRole('dialog', { name: 'Nova empresa' });
    await usuario.type(within(painel).getByLabelText(/Nome da empresa/), 'Auto Center Exemplo');
    await usuario.type(within(painel).getByLabelText(/Fonte das informações/), 'Google Maps');
    await usuario.click(within(painel).getByRole('button', { name: 'Cadastrar na planilha' }));
    expect(await within(painel).findByRole('alert')).toHaveTextContent('nada foi registrado');
    expect(within(painel).getByDisplayValue('Auto Center Exemplo')).toBeInTheDocument();
  });
});
