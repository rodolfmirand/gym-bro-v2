# ADR-0006: Acesso sem login, protegido por chave de API

- **Status:** Proposta
- **Data:** 2026-12-02
- **Decisores:** Usuário (sem login); Claude (proposta: chave de API)
- **Relacionadas:** ADR-0002, ADR-0005

## Contexto

O usuário não quer autenticação por enquanto. Porém a API de sync fica exposta na internet; sem proteção,
qualquer pessoa com a URL poderia ler ou apagar os dados de treino.

## Decisão (proposta)

- Sem tela de login nem contas.
- A API exige uma **chave secreta** (variável de ambiente na Railway), enviada em um header em toda requisição.
- O usuário digita a chave uma vez por dispositivo; ela fica salva localmente.
- Sem a chave, o app funciona 100% local, só sem sincronizar.

## Alternativas consideradas

- **API aberta:** expõe os dados pessoais.
- **Login completo (OAuth, magic link):** desnecessário para um único usuário agora.

## Consequências

- Positivas: proteção mínima com custo quase zero de implementação.
- Negativas: abrir ao público exigirá login real e dados isolados por usuário (novo ADR).

## Pendências

- Confirmação do usuário.
