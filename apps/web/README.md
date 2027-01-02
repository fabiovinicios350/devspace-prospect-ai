# Front-end (apps/web)

React + TypeScript + Tailwind CSS v4 (Vite), com React Router e ícones Lucide. Estrutura aprovada em 01/01/2027 (R33).

## Como rodar

Na raiz do repositório:

```bash
npm run build          # gera apps/web/dist; a API passa a servir o painel em http://localhost:8080
npm run dev            # API (serve o build, se existir)
npm run dev:web        # front com recarga automática em http://localhost:5173 (em outro terminal, com a API rodando)
npm test               # testes da API e do front
```

Para usar o `dev:web`, o `.env` precisa de `APP_BASE_URL=http://localhost:5173` e o cliente OAuth precisa da URI `http://localhost:5173/auth/google/callback` ([docs/SETUP_GOOGLE_CLOUD.md](../../docs/SETUP_GOOGLE_CLOUD.md), passo 7). O Vite repassa `/api` e `/auth` para a API.

## Estrutura

```
index.html
vite.config.ts           plugins, proxy de desenvolvimento e configuração dos testes
src/
  main.tsx               fontes, estilos e roteador
  App.tsx                rotas: /empresas, /painel, /em-andamento
  styles.css             importa identidade-visual/tokens/tokens.css (fonte única dos tokens)
  api/
    cliente.ts           fetch para a API; 401 leva ao login Google; erros no formato da API
    tipos.ts             tipos das respostas (só tipos; as regras ficam na API)
    useRecurso.ts        estados carregando, erro e ok, com recarregar
  components/            Layout (menu lateral), SeloStatus, estados de carregando, erro e vazio
  pages/
    empresas/            tela Empresas: lista, abas, busca e filtros (filtros.ts, na URL)
      detalhe/           painel lateral (PainelLateral.tsx): /empresas/:id com as abas Dados (com o botão Editar: FormularioDados.tsx), Análise e Histórico; /empresas/nova (NovaEmpresaPainel.tsx)
    EmBreve.tsx          Painel e Em andamento, até a F4
  test/                  configuração dos testes e dados fictícios
```

Favicons vêm direto de `identidade-visual/favicon/` (publicDir) e a logo de `identidade-visual/marca/`.

## Regras de interface

- Só nomes semânticos dos tokens (`bg-surface`, `text-muted`, `text-st-saudacao`…), nunca HEX.
- Status: selo neutro com a cor só no ícone; Não contatar em vermelho sólido; prazo atrasado em texto vermelho.
- Toda tela com estados de carregando, erro (com "Tentar de novo"), vazio e sucesso.
- Nada de regra de negócio no front: ele mostra o que a API calcula.
- Telas sem layout aprovado (Login, Fila de lote, Configurações, Ajuda, mobile, tema escuro) não são implementadas sem aprovação.
