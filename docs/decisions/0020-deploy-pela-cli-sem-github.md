# ADR-0020: Deploy pela CLI da Railway, sem conectar o GitHub

- **Status:** Substituída por ADR-0062
- **Data:** 2026-12-02
- **Decisores:** Usuário (sem GitHub, plano Trial no primeiro mês); Claude (delegado: fluxo pela CLI)
- **Relacionadas:** ADR-0003, ADR-0018

## Contexto

O guia de deploy (ADR-0018) previa criar o serviço a partir do repositório do GitHub, com deploy a cada `git push`.
O usuário não quer conectar o GitHub à Railway e vai começar com o plano **Trial** (um mês) antes de decidir pelo
Hobby (ADR-0003).

Pela documentação da Railway, uma conta sem GitHub conectado entra no **Limited Trial**: dá para subir código e
bancos, mas com saída de rede para a internet restrita e só algumas portas disponíveis. O Trial também limita o
serviço a 1 GB de RAM e para os deploys quando os créditos ou o prazo acabam.

## Decisão

- O deploy é feito da máquina local com a **Railway CLI**: `railway up` envia a pasta do projeto e a Railway
  faz o build pelo `Dockerfile` da raiz (ADR-0018 continua valendo para o build e a configuração no painel).
- Projeto, Postgres, serviço, variáveis e domínio são criados pela CLI; healthcheck, suspensão por inatividade e
  política de reinício continuam no painel. Passo a passo em [`docs/deploy.md`](../deploy.md).
- Atalho na raiz: `pnpm publicar` (= `railway up --service gymbro`).
- `railway up` respeita o `.gitignore`, então `apps/api/.env`, `node_modules` e `dist` não são enviados.

## Alternativas consideradas

- **Deploy pelo GitHub:** deploy automático a cada push, mas o usuário não quer dar acesso ao repositório.
- **Imagem Docker publicada num registry:** exige conta e credenciais em outro serviço, sem ganho para um app pessoal.

## Consequências

- Positivas: nenhum acesso da Railway ao GitHub; o deploy acontece só quando o usuário decide.
- Negativas: não há deploy automático; é preciso rodar `pnpm publicar` depois de cada mudança. As restrições do
  Limited Trial não devem afetar o app (ele não chama serviços externos e fala com o Postgres pela rede privada
  da Railway), mas isso só se confirma no primeiro deploy.
- Ao fim do Trial os deploys param; para continuar, assinar o Hobby (ADR-0003). Conectar o GitHub depois
  continua possível e seria um novo ADR.
