# Checklist: sincronização e conflito entre dois aparelhos (S5.5)

Confere na prática as regras do ADR-0005 e do ADR-0050: a última edição vence, por registro; exclusões
sincronizam; aparelho novo baixa tudo; alterações feitas offline sobem quando a conexão volta.

## Preparação

- Dois aparelhos com o app instalado e a **mesma chave** em **Ajustes → Sincronização** (por exemplo, o celular e
  o navegador do computador).
- Os dois com o ícone de nuvem com check no cabeçalho ("Sincronizado").
- Um treino já finalizado, que apareça no **Histórico** dos dois.

Para simular "offline": modo avião no celular; no computador, desligar o Wi-Fi ou usar **DevTools → Network →
Offline**. Offline, o cabeçalho mostra o aviso "Offline".

## Passos

| # | Passo | Esperado |
|---|---|---|
| 1 | Aparelho novo: instalar, digitar a chave em Ajustes. | Em poucos segundos o Histórico mostra todos os treinos. |
| 2 | No aparelho A, online, finalizar um treino. | O treino aparece no B depois do próximo sync do B (abrir o app, voltar para ele ou "Sincronizar agora"). |
| 3 | Deixar A e B offline. No A, editar a nota de um treino ("A"). Depois, no B, editar a nota do mesmo treino ("B"). | Os dois mostram a própria nota; em Ajustes, "1 alteração para enviar". |
| 4 | Voltar a conexão do A e depois a do B. Abrir o A de novo (ou "Sincronizar agora"). | Os dois terminam com a nota **"B"** (a edição mais recente). Nenhum fica com alteração para enviar. |
| 5 | Repetir o 3, mas voltar a conexão do **B primeiro** e depois a do A. | Os dois terminam com a nota **"B"**. A alteração do A sai da fila sem subir. |
| 6 | No A, excluir um treino (Histórico → treino → menu → Excluir treino). Sincronizar o B. | O treino some do B; aberto no B, mostra "Treino não encontrado". |
| 7 | No A, offline, corrigir uma série de um treino passado. Voltar a conexão. | Sem tocar em nada, o ícone passa por "Sincronizando" e volta a "Sincronizado". O B recebe a correção no próximo sync. |
| 8 | Em Ajustes, trocar a chave por uma errada e tocar em "Sincronizar agora". Depois voltar a chave certa. | Com a errada: ícone de nuvem com aviso, na cor de alerta, e "Chave inválida.". Com a certa: "Sincronizado". |

## Execuções

| Data | Aparelhos | Resultado |
|---|---|---|
| 2026-12-06 | Dois navegadores com bancos locais separados (app em dev em `localhost:5174` e build servido pela API em `localhost:3000`), API local com Postgres 17 | Passos 1 a 6 e 8 passaram; o 7 foi coberto pelo evento de volta da conexão do passo 4. O banco do servidor também foi recriado de propósito: o aparelho percebeu o servidor novo e subiu tudo de novo. |
