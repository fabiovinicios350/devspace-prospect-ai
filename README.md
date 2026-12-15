<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="identidade-visual/marca/prospect-ai-horizontal-assinatura-negativa.svg">
    <img src="identidade-visual/marca/prospect-ai-horizontal-assinatura.svg" alt="Prospect AI, por DevSpace Web" width="360">
  </picture>
</p>

<p align="center">
  <strong>Painel de prospecção comercial que transforma uma planilha em uma rotina de vendas organizada.</strong><br>
  Mensagem pronta, WhatsApp aberto e histórico registrado em poucos cliques.
</p>

<p align="center">
  <img alt="React" src="https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white">
  <img alt="Vite" src="https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white">
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white">
  <img alt="Node.js" src="https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white">
  <img alt="Fastify" src="https://img.shields.io/badge/Fastify-000000?style=flat-square&logo=fastify&logoColor=white">
  <img alt="Zod" src="https://img.shields.io/badge/Zod-3E67B1?style=flat-square&logo=zod&logoColor=white">
  <img alt="Vitest" src="https://img.shields.io/badge/Vitest-6E9F18?style=flat-square&logo=vitest&logoColor=white">
  <img alt="Google Sheets API" src="https://img.shields.io/badge/Google_Sheets_API-34A853?style=flat-square&logo=googlesheets&logoColor=white">
  <img alt="Google Cloud Run" src="https://img.shields.io/badge/Cloud_Run-4285F4?style=flat-square&logo=googlecloud&logoColor=white">
</p>

<p align="center">
  <a href="#-sobre-o-projeto">Sobre</a> ·
  <a href="#-telas">Telas</a> ·
  <a href="#-funcionalidades">Funcionalidades</a> ·
  <a href="#-tecnologias">Tecnologias</a> ·
  <a href="#-arquitetura">Arquitetura</a> ·
  <a href="#-design">Design</a>
</p>

---

## 💡 Sobre o projeto

O **Prospect AI** nasceu de um problema real da [DevSpace Web](https://github.com/fabiovinicios350): a prospecção de novos clientes era feita à mão, com uma planilha de empresas analisadas e conversas pelo WhatsApp. Lembrar quem já tinha sido abordado, qual mensagem mandar em seguida, quem pediu retorno e quem não queria mais contato tomava mais tempo que a própria conversa.

O painel resolve isso sem trocar a ferramenta que já funcionava. A **planilha Google Sheets continua sendo a fonte oficial dos dados**, e o painel vira a camada de trabalho em cima dela:

- **organiza** a base de empresas com filtros, prioridade e status;
- **prepara** a próxima mensagem do fluxo comercial, com saudação de acordo com o horário;
- **acompanha** cada prospecção, com prazos de retorno, histórico completo e indicadores.

> **A ferramenta organiza, prepara e acompanha. A pessoa decide, envia e conduz a negociação.**

Nenhuma mensagem é enviada de forma automática. O painel abre o WhatsApp com o texto pronto e quem envia é sempre o usuário, o que mantém o contato humano e evita os riscos de disparo em massa.

## 🖥️ Telas

### Painel
Visão geral da prospecção: empresas contatadas, em andamento, em negociação e convertidas, atividade por dia, funil entre etapas e distribuição por cidade.

<img src="docs/assets/telas/painel.png" alt="Tela Painel com indicadores, gráfico de atividade, funil e mapa por cidade" width="100%">

### Em andamento
A lista de trabalho do dia. As prospecções ativas aparecem ordenadas pelo prazo de retorno: atrasadas, as que vencem hoje e as dos próximos dias.

<img src="docs/assets/telas/em-andamento.png" alt="Tela Em andamento com a lista de prospecções por prazo" width="100%">

### Detalhe da empresa
Painel lateral com a próxima ação, a mensagem pronta e o histórico da empresa. O botão **Registrar e abrir WhatsApp** grava a ação na planilha e só depois abre a conversa.

<img src="docs/assets/telas/detalhe-empresa.png" alt="Painel lateral com o detalhe da empresa e a próxima ação" width="100%">

### Empresas
A base completa, com abas por situação, filtros por cidade, segmento e oportunidade, e seleção de várias empresas para uma fila de contatos.

<img src="docs/assets/telas/empresas.png" alt="Tela Empresas com a lista de leads, filtros e seleção em lote" width="100%">

<sub>As telas são do protótipo de alta fidelidade. Nomes de empresas, contatos e telefones são fictícios.</sub>

## ✨ Funcionalidades

| | |
| --- | --- |
| 📋 **Gestão de empresas** | Busca, filtros por status, cidade, segmento e oportunidade, e pontuação de prioridade |
| 💬 **Mensagens prontas** | Modelos por etapa do fluxo comercial, com saudação automática conforme o horário |
| 🟢 **WhatsApp em um clique** | Link oficial `wa.me` com telefone e mensagem preenchidos; o envio é manual |
| 📝 **Registro no clique** | Cada ação grava status e histórico na planilha antes de abrir a conversa, com opção de **Desfazer** |
| 📦 **Fila em lote** | Sequência de contatos na mesma aba do WhatsApp, com limite diário para proteger o número |
| ⏰ **Prazos de retorno** | Cada avanço define o próximo prazo; atrasos ficam em destaque |
| 🕓 **Histórico completo** | Uma linha por ação em uma aba própria, sem sobrescrever registros |
| 📊 **Indicadores reais** | Funil, conversão e atividade calculados direto da planilha |
| 🚫 **Não contatar** | Bloqueio que vale em qualquer etapa e tem prioridade sobre todas as regras |

## 🛠️ Tecnologias

| Camada | Tecnologias |
| --- | --- |
| **Front-end** | React, TypeScript, Vite, Tailwind CSS, ícones Lucide |
| **Back-end** | Node.js, TypeScript, Fastify, validação com Zod |
| **Dados** | Google Sheets API, com a planilha como fonte oficial |
| **Autenticação** | Login com Google, restrito ao usuário autorizado |
| **Testes** | Vitest |
| **Infraestrutura** | Google Cloud Run (região São Paulo), container único, escala a zero |

## 🧩 Arquitetura

Um único serviço web, sem banco de dados próprio. O navegador fala só com o back-end, e só o back-end acessa a planilha. Nenhuma credencial chega ao front-end.

```mermaid
flowchart LR
    U([Usuário]) --> W[Front-end<br/>React + Vite]
    W -->|API REST| A[Back-end<br/>Fastify]
    A -->|conta de serviço| S[(Google Sheets<br/>Base de leads + Histórico)]
    W -.->|link wa.me com mensagem pronta| WA([WhatsApp])
    subgraph CR [Google Cloud Run]
        W
        A
    end
```

**Escolhas que guiaram o projeto**

- **Simplicidade antes de escala.** A planilha já era usada no dia a dia, então ela continua sendo a base. Sem banco, filas ou microsserviços enquanto não houver necessidade real.
- **Custo próximo de zero.** O Cloud Run escala a zero e o uso de um único usuário cabe na camada gratuita.
- **Gravar antes de abrir.** A ação é registrada antes do WhatsApp abrir; se a gravação falhar, nada acontece. Assim o histórico nunca fica para trás.
- **Segurança.** Conta de serviço com acesso só a esta planilha, sessão em cookie `httpOnly`, validação de toda entrada com Zod e proteção contra injeção de fórmulas na planilha.
- **Privacidade.** Respeito imediato a pedidos de não contato e logs sem dados pessoais de terceiros.

## 🎨 Design

O produto tem identidade visual própria, criada para o projeto: um símbolo em forma de “P” feito de células de planilha, com a célula ativa em destaque, nas cores grafite e tangerina.

<p>
  <img src="identidade-visual/marca/prospect-ai-simbolo.svg" alt="Símbolo do Prospect AI" width="72">
</p>

- Tipografia de interface **Plus Jakarta Sans** e logo em **IBM Plex**.
- Laranja reservado para ação e destaque; status em selos neutros com cor só no ícone, para listas densas continuarem legíveis.
- Contraste de acordo com a acessibilidade (texto branco em `#C94F0E`, 4,6:1).
- Tokens de design em [`identidade-visual/tokens/tokens.css`](identidade-visual/tokens/tokens.css).

## 📁 Estrutura do repositório

```
apps/
  web/               front-end (React + Vite)
  api/               back-end (Fastify)
docs/                documentação técnica e de produto
identidade-visual/   marca, favicons e tokens de design
layout-propostas/    protótipo navegável das telas
```

A documentação completa (regras de negócio, estrutura da planilha, arquitetura e integrações) está em [`docs/`](docs/).

## 👤 Autor

Desenvolvido por **Fábio** na **DevSpace Web**.

[![GitHub](https://img.shields.io/badge/GitHub-fabiovinicios350-181717?style=flat-square&logo=github)](https://github.com/fabiovinicios350)
