# Configuração do Google Cloud

> **Responsável por:** o passo a passo para preparar uma conta Google do zero para o painel: projeto, APIs, conta de serviço, acesso à planilha, login Google e o arquivo `.env`.
> **Não cobre:** o porquê de cada escolha (INTEGRATIONS.md, DECISIONS.md R1, R27 e R28) nem o deploy no Cloud Run, que tem guia próprio quando for feito.
>
> Última revisão: 01/01/2027. Vale para qualquer empresa ou conta: troque os valores entre `< >`.

Este repositório é público. **Nenhum valor real preenchido aqui vai para o git**: ID do projeto, e-mails, ID da planilha, Client ID e Client Secret ficam só no `.env` da máquina (ignorado pelo `.gitignore`).

## Valores que você vai usar

| Marcador | O que é | Exemplo fictício |
| --- | --- | --- |
| `<PROJETO>` | ID do projeto no Google Cloud (único no mundo, minúsculas e hífens) | `empresa-prospect-ai` |
| `<EMAIL_DONO>` | Conta Google de quem vai usar o painel (o único e-mail aceito no login) | `dono@empresa.com.br` |
| `<CONTA_SERVICO>` | E-mail da conta de serviço, gerado no passo 3 | `prospect-api@<PROJETO>.iam.gserviceaccount.com` |
| `<ID_PLANILHA>` | O trecho entre `/d/` e `/edit` no link da planilha | `1AbC...xyz` |

Pré-requisitos: a planilha já existe com a estrutura de `SPREADSHEET_SCHEMA.md` (abas Base de leads e Histórico de Prospecção), e quem configura é o dono dela.

**Custo:** nada deste guia exige cartão. Faturamento só é necessário para publicar no Cloud Run.

## 1. Instalar o gcloud e entrar

Windows:

```powershell
winget install --id Google.CloudSDK -e
```

macOS ou Linux: https://cloud.google.com/sdk/docs/install

Depois, em um terminal novo:

```bash
gcloud auth login            # abre o navegador: entre com <EMAIL_DONO>
```

## 2. Criar o projeto e ativar as APIs

```bash
gcloud projects create <PROJETO> --name="Prospect AI"
gcloud config set project <PROJETO>
gcloud services enable sheets.googleapis.com iamcredentials.googleapis.com
```

- `sheets.googleapis.com`: leitura e gravação na planilha.
- `iamcredentials.googleapis.com`: permite usar a conta de serviço na máquina local sem arquivo de chave.

Se o ID do projeto já existir no mundo, o comando recusa: escolha outro.

## 3. Criar a conta de serviço

```bash
gcloud iam service-accounts create prospect-api --display-name="Prospect AI - API (acesso so a planilha)"
```

O e-mail dela é `prospect-api@<PROJETO>.iam.gserviceaccount.com` (`<CONTA_SERVICO>`).

**Não dê nenhum papel no projeto** para ela e **não crie chave**. O único acesso que ela tem é o compartilhamento da planilha (passo 5).

## 4. Permitir que o dono use a conta de serviço na máquina local

Em vez de arquivo de chave, o dono "personifica" a conta de serviço:

```bash
gcloud iam service-accounts add-iam-policy-binding <CONTA_SERVICO> \
  --member="user:<EMAIL_DONO>" \
  --role="roles/iam.serviceAccountTokenCreator"

gcloud auth application-default login --impersonate-service-account=<CONTA_SERVICO>
```

O segundo comando abre o navegador de novo: entre com `<EMAIL_DONO>` e permita. A credencial fica no perfil do usuário (fora do repositório), e o código usa a mesma identidade que terá no Cloud Run.

No PowerShell, troque a `\` do fim das linhas por `` ` `` ou escreva o comando em uma linha só.

## 5. Compartilhar a planilha com a conta de serviço

Na planilha: **Compartilhar** → adicione `<CONTA_SERVICO>` como **Editor** → desmarque **Notificar pessoas** → **Enviar**.

Revogar o acesso do painel à planilha = remover esse compartilhamento.

## 6. Tela de consentimento do login Google

Console: `https://console.cloud.google.com/auth/overview?project=<PROJETO>` → **Começar**.

1. Nome do app: `Prospect AI`; e-mail de suporte: `<EMAIL_DONO>`.
2. Público: **Externo**.
3. Dados de contato: `<EMAIL_DONO>`. Aceite a política e crie.
4. Menu **Público**: deixe o status **Em teste** e, em **Usuários de teste**, adicione `<EMAIL_DONO>`.

Em teste, só os usuários de teste conseguem entrar: é uma segunda trava além da checagem de e-mail no back-end. Os escopos usados (`openid`, `email`, `profile`) não exigem verificação do Google.

## 7. Cliente OAuth

Menu **Clientes** → **Criar cliente**:

1. Tipo: **Aplicativo da Web**. Nome: `Prospect AI local`.
2. URIs de redirecionamento autorizados: `http://localhost:8080/auth/google/callback` e, para desenvolver o front com recarga automática (Vite), também `http://localhost:5173/auth/google/callback`.
3. Criar. Copie o **Client ID** e o **Client Secret** direto para o `.env` (passo 8). O Secret só aparece nessa hora; se perder, gere outro no mesmo cliente.

Quando houver deploy, o endereço do Cloud Run entra como um segundo URI de redirecionamento.

## 8. Arquivo `.env`

Na raiz do repositório, copie `.env.example` para `.env` e preencha:

```ini
GOOGLE_CLIENT_ID=<do passo 7>
GOOGLE_CLIENT_SECRET=<do passo 7>
ALLOWED_EMAIL=<EMAIL_DONO>
SESSION_SECRET=<gere com o comando abaixo>
SPREADSHEET_ID=<ID_PLANILHA>
```

Para gerar o `SESSION_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

Confira que o `.env` está ignorado: `git check-ignore -v .env` deve citar o `.gitignore`.

## 9. Conferir que a conta de serviço lê a planilha

Lê só o cabeçalho da Base de leads (linha 4), sem dados de empresas.

PowerShell:

```powershell
$tok = (gcloud auth application-default print-access-token --scopes=https://www.googleapis.com/auth/spreadsheets).Trim()
$r = Invoke-RestMethod -Uri "https://sheets.googleapis.com/v4/spreadsheets/<ID_PLANILHA>/values/'Base de leads'!A4:AS4" -Headers @{ Authorization = "Bearer $tok" }
$r.values[0].Count   # deve ser 45 (colunas A a AS)
```

bash:

```bash
TOK=$(gcloud auth application-default print-access-token --scopes=https://www.googleapis.com/auth/spreadsheets)
curl -s -H "Authorization: Bearer $TOK" \
  "https://sheets.googleapis.com/v4/spreadsheets/<ID_PLANILHA>/values/'Base%20de%20leads'!A4:AS4"
```

## Problemas comuns

| Sintoma | Causa | Solução |
| --- | --- | --- |
| 403 `ACCESS_TOKEN_SCOPE_INSUFFICIENT` no teste do passo 9 | Token pedido sem o escopo do Sheets | Use `--scopes=https://www.googleapis.com/auth/spreadsheets`. O painel pede o escopo sozinho |
| 403 `PERMISSION_DENIED` com escopo certo | Planilha não compartilhada com `<CONTA_SERVICO>` | Refaça o passo 5 |
| 403 ao gerar token da conta de serviço | Falta o papel do passo 4, ou a API `iamcredentials` | Refaça os passos 2 e 4; a permissão pode levar alguns minutos para valer |
| Login Google mostra `redirect_uri_mismatch` | URI do passo 7 diferente do usado pelo painel | Confira porta e caminho exatos: `http://localhost:8080/auth/google/callback` |
| Login Google mostra "acesso bloqueado" ou "app não verificado" para outro e-mail | O e-mail não é usuário de teste | Esperado: só `<EMAIL_DONO>` entra |
| Painel recusa o login com 403 | E-mail diferente de `ALLOWED_EMAIL` | Confira o `.env` |
| Login termina em "Não foi possível concluir o login com o Google" e o log do servidor mostra `SELF_SIGNED_CERT_IN_CHAIN` | Rede da empresa ou antivírus inspeciona HTTPS com certificado próprio, que o Windows conhece e o Node.js não | O `npm run dev` já usa `--use-system-ca` (certificados do sistema). Se rodar o Node de outro jeito, passe a mesma opção. **Nunca** use `NODE_TLS_REJECT_UNAUTHORIZED=0` |
| `redirect_uri_mismatch` mesmo com o endereço certo | O endereço foi posto em "Origens JavaScript autorizadas", ou a mudança ainda não propagou | O campo certo é "URIs de redirecionamento autorizados"; depois de salvar, espere alguns minutos |

## Trocar de conta ou de empresa

1. Repita os passos 1 a 8 com a nova conta e o novo `<PROJETO>`.
2. Remova o compartilhamento da planilha antiga com a conta de serviço antiga.
3. Se o projeto antigo não for mais usado: `gcloud projects delete <PROJETO_ANTIGO>`.
4. Na máquina, apague a credencial local antiga: `gcloud auth application-default revoke`.
