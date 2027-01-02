import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Empresa } from '../../../api/tipos';
import { detalheFicticio, empresaFicticia, respostaJson } from '../../../test/dados';
import { EmpresasPage } from '../EmpresasPage';
import { DetalhePainel } from './DetalhePainel';

const original = () =>
  empresaFicticia({
    id: 7,
    empresa: 'Oficina Exemplo',
    cidade: 'Cidade A',
    contatoAtual: 'Pessoa Um',
    fonte: 'Google Maps',
    atualizadoEm: '02/01/2027 10:00',
  });

/** API simulada: GET da lista e do detalhe; o PATCH responde com `aoEditar`. */
function simularApi(aoEditar: (corpo: unknown) => Response, empresaDepois?: Partial<Empresa>) {
  let editado = false;
  const fetch = vi.fn<typeof globalThis.fetch>(async (entrada, init) => {
    const url = String(entrada);
    if (url === '/api/empresas/7' && init?.method === 'PATCH') {
      const resposta = aoEditar(JSON.parse(String(init.body)));
      editado = resposta.ok;
      return resposta;
    }
    const empresa = { ...original(), ...(editado ? empresaDepois : {}) };
    if (url === '/api/empresas') return respostaJson({ total: 1, linhasIgnoradas: [], empresas: [empresa] });
    if (url === '/api/empresas/7') return respostaJson(detalheFicticio({ empresa }));
    throw new Error(`rota inesperada: ${url}`);
  });
  vi.stubGlobal('fetch', fetch);
  return fetch;
}

function renderizar() {
  return render(
    <MemoryRouter initialEntries={['/empresas/7']}>
      <Routes>
        <Route path="/empresas" element={<EmpresasPage />}>
          <Route path=":id" element={<DetalhePainel />} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

async function abrirEdicao() {
  const usuario = userEvent.setup();
  renderizar();
  const painel = await screen.findByRole('dialog');
  await usuario.click(await within(painel).findByRole('button', { name: 'Editar' }));
  return { usuario, painel };
}

afterEach(() => vi.unstubAllGlobals());

describe('Editar dados da empresa', () => {
  it('envia só o que mudou, com o "Atualizado em" lido, e mostra o aviso de gravado', async () => {
    const fetch = simularApi(() => respostaJson({ gravado: true, idRegistro: 'H-000012' }), { cidade: 'Cidade B' });
    const { usuario, painel } = await abrirEdicao();

    const cidade = within(painel).getByLabelText('Cidade');
    await usuario.clear(cidade);
    await usuario.type(cidade, 'Cidade B');
    await usuario.click(within(painel).getByRole('button', { name: 'Salvar na planilha' }));

    expect(await within(painel).findByRole('status')).toHaveTextContent('Dados salvos na planilha (registro H-000012).');
    const patch = fetch.mock.calls.find(([, init]) => init?.method === 'PATCH');
    expect(JSON.parse(String(patch?.[1]?.body))).toEqual({
      atualizadoEm: '02/01/2027 10:00',
      alteracoes: { cidade: { antes: 'Cidade A', depois: 'Cidade B' } },
    });
    // Volta para a leitura, com o dado novo lido de novo da API.
    expect((await within(painel).findAllByText(/Cidade B/)).length).toBeGreaterThan(0);
    expect(within(painel).queryByRole('form')).not.toBeInTheDocument();
  });

  it('sem mudança: não chama a API e avisa que nada foi gravado', async () => {
    const fetch = simularApi(() => respostaJson({ gravado: false }));
    const { usuario, painel } = await abrirEdicao();
    await usuario.click(within(painel).getByRole('button', { name: 'Salvar na planilha' }));
    expect(await within(painel).findByRole('status')).toHaveTextContent('Nada mudou');
    expect(fetch.mock.calls.some(([, init]) => init?.method === 'PATCH')).toBe(false);
  });

  it('Cancelar descarta a edição', async () => {
    simularApi(() => respostaJson({ gravado: true, idRegistro: 'H-1' }));
    const { usuario, painel } = await abrirEdicao();
    await usuario.type(within(painel).getByLabelText('Cidade'), ' X');
    await usuario.click(within(painel).getByRole('button', { name: 'Cancelar' }));
    expect(within(painel).getByRole('button', { name: 'Editar' })).toBeInTheDocument();
    expect(within(painel).queryByDisplayValue('Cidade A X')).not.toBeInTheDocument();
  });

  it('conflito: mostra o que mudou na planilha e não dá nada como gravado', async () => {
    simularApi(() =>
      respostaJson(
        {
          erro: {
            codigo: 'CONFLITO',
            mensagem: 'Esta empresa foi alterada na planilha depois que você abriu a tela.',
            detalhes: { atual: { ...original(), contatoAtual: 'Pessoa Três' } },
          },
        },
        409,
      ),
    );
    const { usuario, painel } = await abrirEdicao();
    await usuario.type(within(painel).getByLabelText('Cidade'), ' B');
    await usuario.click(within(painel).getByRole('button', { name: 'Salvar na planilha' }));

    const alerta = await within(painel).findByRole('alert');
    expect(alerta).toHaveTextContent('alterada na planilha');
    expect(alerta).toHaveTextContent('Contato atual: você viu Pessoa Um; na planilha agora está Pessoa Três.');
    expect(within(painel).getByRole('button', { name: 'Salvar na planilha' })).toBeDisabled();
    expect(within(painel).queryByRole('status')).not.toBeInTheDocument();

    await usuario.click(within(alerta).getByRole('button', { name: 'Ver dados atuais' }));
    expect(await within(painel).findByRole('button', { name: 'Editar' })).toBeInTheDocument();
  });

  it('erro da planilha: mantém o formulário com o que foi digitado e a mensagem', async () => {
    simularApi(() =>
      respostaJson(
        { erro: { codigo: 'SERVICO_INDISPONIVEL', mensagem: 'A planilha não respondeu e nada foi registrado.' } },
        503,
      ),
    );
    const { usuario, painel } = await abrirEdicao();
    await usuario.type(within(painel).getByLabelText('Cidade'), ' B');
    await usuario.click(within(painel).getByRole('button', { name: 'Salvar na planilha' }));
    expect(await within(painel).findByRole('alert')).toHaveTextContent('nada foi registrado');
    expect(within(painel).getByDisplayValue('Cidade A B')).toBeInTheDocument();
    expect(within(painel).getByRole('button', { name: 'Salvar na planilha' })).toBeEnabled();
  });
});
