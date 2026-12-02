# Deploy na Railway

Um serviço (API + app web, pelo `Dockerfile` da raiz) e um Postgres da Railway (ADR-0003, ADR-0004, ADR-0018).
O deploy é feito da sua máquina com a **Railway CLI**, sem conectar o GitHub (ADR-0020).

Os comandos abaixo são para o PowerShell, rodados na raiz do projeto.

## 1. Instalar a CLI e entrar

```powershell
npm i -g @railway/cli
```

```powershell
railway login
```

O login abre o navegador; se você ainda não tem conta, ela é criada nesse fluxo. Sem GitHub conectado, a conta
fica no **Limited Trial** (saída de rede para a internet restrita, 1 GB de RAM). O GymBro não chama serviços
externos, então isso não deve atrapalhar.

## 2. Criar o projeto, o banco e o serviço

```powershell
railway init --name gymbro
```

```powershell
railway add --database postgres
```

```powershell
railway add --service gymbro
```

O último comando cria o serviço do app e liga esta pasta a ele.

## 3. Variáveis do serviço

`DATABASE_URL` aponta para o Postgres do projeto (as aspas simples evitam que o PowerShell troque o `$`):

```powershell
railway variable set 'DATABASE_URL=${{Postgres.DATABASE_URL}}' --service gymbro --skip-deploys
```

`GYMBRO_API_KEY` é a chave que você vai digitar em **Ajustes** no app. Gere uma nova (não reaproveite a do
`.env` local), envie para a Railway e guarde num gerenciador de senhas:

```powershell
$chave = [Convert]::ToHexString([System.Security.Cryptography.RandomNumberGenerator]::GetBytes(32)); $chave | railway variable set GYMBRO_API_KEY --stdin --service gymbro --skip-deploys; Set-Clipboard $chave; Remove-Variable chave
```

A chave fica na área de transferência: cole no gerenciador de senhas. Ela não pode ser recuperada pelo app.

Para conferir (deve listar `DATABASE_URL` e `GYMBRO_API_KEY`):

```powershell
railway variable list --service gymbro
```

`PORT` é definida pela própria Railway e `NODE_ENV=production` já vem do `Dockerfile`.
Se `DATABASE_URL` aparecer sem a referência ao Postgres, ajuste no painel: serviço **gymbro → Variables →
DATABASE_URL → Add Reference → Postgres → DATABASE_URL**.

## 4. Ajustes no painel

No painel da Railway (railway.com), em **Settings** do serviço `gymbro`:

- **Healthcheck Path:** `/api/saude`
- **Serverless** (suspensão por inatividade): ligado. O serviço dorme sem tráfego e acorda na próxima requisição
  (a primeira pode levar alguns segundos).
- **Restart Policy:** On Failure.

## 5. Subir e publicar

```powershell
pnpm publicar
```

Envia a pasta (respeitando o `.gitignore`: `.env`, `node_modules` e `dist` ficam de fora) e mostra o build.
Depois gere a URL pública:

```powershell
railway domain --service gymbro
```

## 6. Conferir

1. Abra `https://<seu-domínio>/api/saude` — deve responder `"banco":"conectado"`.
2. No Chrome do Android, abra `https://<seu-domínio>`, toque em **Instalar app** (ou menu ⋮ → **Instalar app**).
3. No app instalado: **Ajustes → Sincronização**, cole a chave e toque em **Salvar e testar** — deve aparecer "Conectado".
4. Ative o modo avião e abra o app: ele deve abrir normalmente.

Logs, se algo falhar:

```powershell
railway logs --service gymbro
```

## Atualizar

Não há deploy automático: depois de cada mudança, rode `pnpm publicar`. As migrations do banco rodam sozinhas na
subida. O app instalado mostra "Nova versão disponível" e só atualiza quando você toca em **Atualizar**.

## Custo e fim do Trial

Medido localmente com a imagem de produção: o serviço usa cerca de **70 MB de RAM** parado. Na Railway a memória
custa cerca de US$ 10 por GB/mês, então o serviço sozinho fica perto de US$ 0,70/mês ligado o tempo todo, e menos
com a suspensão ligada. Somado ao Postgres, deve caber nos créditos do Trial e, depois, nos US$ 5 do Hobby.
Confira o painel **Usage** depois da primeira semana.

Quando o Trial acabar (prazo ou créditos), os deploys param. Para continuar, assine o Hobby no painel; o
projeto, o banco e as variáveis continuam os mesmos.
