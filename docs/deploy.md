# Deploy na Railway

Um serviço (API + app web, pelo `Dockerfile` da raiz) e um Postgres da Railway (ADR-0003, ADR-0004, ADR-0018).
A configuração fica no painel da Railway: o `railway.json` foi descontinuado pela Railway e não é usado.

## 1. Criar o projeto

1. Envie o repositório para o GitHub (`git push`).
2. Na Railway: **New Project → Deploy from GitHub repo** e escolha `gym-bro-v2`.
   A Railway encontra o `Dockerfile` na raiz e usa ele para o build.
3. No mesmo projeto: **New → Database → PostgreSQL**.

## 2. Variáveis do serviço do app

Em **Variables** do serviço do app:

| Variável | Valor |
|---|---|
| `DATABASE_URL` | `${{Postgres.DATABASE_URL}}` (referência ao banco do projeto) |
| `GYMBRO_API_KEY` | Uma chave longa e aleatória (veja abaixo). É a mesma que você digita em **Ajustes** no app. |

`PORT` é definida pela própria Railway e `NODE_ENV=production` já vem do `Dockerfile`.

Para gerar a chave no PowerShell:

```powershell
[Convert]::ToHexString([System.Security.Cryptography.RandomNumberGenerator]::GetBytes(32))
```

Guarde a chave num gerenciador de senhas: ela não pode ser recuperada pelo app.

## 3. Ajustes do serviço

Em **Settings** do serviço do app:

- **Healthcheck Path:** `/api/saude`
- **Serverless** (suspensão por inatividade): ligado. O serviço dorme sem tráfego e acorda na próxima requisição
  (a primeira pode levar alguns segundos).
- **Restart Policy:** On Failure.
- **Networking → Generate Domain:** gera a URL pública `https://<nome>.up.railway.app`.

## 4. Conferir

1. Abra `https://<seu-domínio>/api/saude` — deve responder `"banco":"conectado"`.
2. No Chrome do Android, abra `https://<seu-domínio>`, toque em **Instalar app** (ou menu ⋮ → **Instalar app**).
3. No app instalado: **Ajustes → Sincronização**, cole a chave e toque em **Salvar e testar** — deve aparecer "Conectado".
4. Ative o modo avião e abra o app: ele deve abrir normalmente.

## Custo

Medido localmente com a imagem de produção: o serviço usa cerca de **70 MB de RAM** parado. Na Railway a memória
custa cerca de US$ 10 por GB/mês, então o serviço sozinho fica perto de US$ 0,70/mês ligado o tempo todo, e menos
com a suspensão ligada. Somado ao Postgres, deve caber nos US$ 5 incluídos no plano Hobby. Confira o painel
**Usage** depois da primeira semana.

## Atualizar

Cada `git push` na branch configurada gera um novo deploy. As migrations do banco rodam sozinhas na subida.
O app instalado mostra "Nova versão disponível" e só atualiza quando você toca em **Atualizar**.
