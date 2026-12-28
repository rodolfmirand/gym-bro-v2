# Deploy na Cloudflare

O app é um site estático: não há API nem banco, e os dados ficam só no aparelho (ADR-0062). Ele é servido pelo Worker
`gym-bro-v2`, ligado ao repositório do GitHub (ADR-0063). A configuração está em [`wrangler.jsonc`](../wrangler.jsonc).

## 1. Escolher o subdomínio (uma vez, antes de instalar o app)

O endereço é `https://gym-bro-v2.<subdomínio>.workers.dev`. O subdomínio vale para a conta toda e é trocado no painel da
Cloudflare, em **Workers & Pages**. Trocar depois de instalar o app faz ele abrir vazio, porque os dados ficam presos
ao endereço.

## 2. Publicar

Rode as verificações e dê push na `main`:

```powershell
pnpm typecheck
```

```powershell
pnpm test
```

```powershell
git push
```

A Cloudflare compila e publica sozinha. O andamento aparece no painel, no Worker `gym-bro-v2`, em **Deployments**. O app
instalado mostra "Nova versão disponível" e só atualiza quando você toca em **Atualizar**.

No painel, o build usa estes comandos, na raiz do repositório:

| Campo          | Valor                 |
| -------------- | --------------------- |
| Build command  | `pnpm run build`      |
| Deploy command | `npx wrangler deploy` |
| Branch         | `main`                |

### Publicar da máquina local (alternativa)

Serve para quando o build da Cloudflare falhar. O login é feito uma vez e abre o navegador.

```powershell
npx --yes wrangler@4 login
```

```powershell
pnpm publicar
```

## 3. Conferir no celular

1. No Chrome do Android, abra o endereço do app e toque em **Instalar app** (ou menu ⋮ → **Instalar app**).
2. Ative o modo avião e abra o app: ele deve abrir normalmente.
3. Em **Ajustes → Aplicativo**, veja se "Dados protegidos contra limpeza" está em "Sim".

## Cópia de segurança

Os dados não saem do aparelho. Em **Ajustes → Backup**, exporte o arquivo de vez em quando e guarde fora do celular.
O arquivo serve só para consulta: o app não importa dados (ADR-0064).

## Cache

O arquivo [`apps/web/public/_headers`](../apps/web/public/_headers) guarda por 1 ano os arquivos com hash no nome. O
resto (HTML, service worker e manifest) é revalidado sempre, para o aviso de nova versão funcionar.
