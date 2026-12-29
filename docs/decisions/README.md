# Registro de decisões (ADRs)

Cada decisão relevante do projeto vira um arquivo aqui. As regras de quando e como registrar estão em
[`CLAUDE.md`](../../CLAUDE.md#registro-de-decisões-obrigatório); o modelo está em [`0000-template.md`](0000-template.md).

| ADR                                                        | Título                                                                 | Status                                                                  |
| ---------------------------------------------------------- | ---------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| [0001](0001-registrar-decisoes-com-adrs.md)                | Registrar decisões com ADRs                                            | Aceita                                                                  |
| [0002](0002-escopo-e-publico-do-produto.md)                | Escopo e público do produto                                            | Aceita (alterada por ADR-0055 e ADR-0062)                               |
| [0003](0003-hospedagem-railway-e-orcamento.md)             | Hospedagem na Railway com orçamento de até US$ 5/mês e Postgres        | Substituída por ADR-0062                                                |
| [0004](0004-stack-tecnologica.md)                          | Stack tecnológica (API própria leve em vez de BaaS)                    | Aceita (alterada por ADR-0060 e ADR-0062)                               |
| [0005](0005-offline-first-e-sincronizacao.md)              | Offline-first e estratégia de sincronização                            | Aceita (alterada por ADR-0062)                                          |
| [0006](0006-acesso-sem-login-com-chave.md)                 | Acesso sem login, protegido por chave de API                           | Substituída por ADR-0062                                                |
| [0007](0007-regras-de-treino.md)                           | Regras de negócio do treino                                            | Aceita                                                                  |
| [0008](0008-timer-de-descanso.md)                          | Timer de descanso confiável no Android                                 | Aceita (alterada por ADR-0062)                                          |
| [0009](0009-escopo-do-mvp-e-roadmap.md)                    | Escopo do MVP e roadmap                                                | Aceita (alterada por ADR-0012, ADR-0053, ADR-0055, ADR-0062, ADR-0064 e ADR-0068) |
| [0010](0010-identidade-visual-e-ux.md)                     | Identidade visual e princípios de UX                                   | Aceita                                                                  |
| [0011](0011-mascote-gymbro-e-gamificacao.md)               | Mascote GymBro e gamificação                                           | Adiada                                                                  |
| [0012](0012-adiar-o-mascote.md)                            | Adiar o mascote e focar no ícone                                       | Aceita                                                                  |
| [0013](0013-icone-do-app.md)                               | Ícone do app a partir do logo da v1                                    | Aceita (alterada por ADR-0014)                                          |
| [0014](0014-cores-do-icone-amarelo.md)                     | Cores do ícone em amarelo (preto no amarelo + ouro no preto)           | Aceita                                                                  |
| [0015](0015-organizar-em-sprints.md)                       | Organizar o trabalho em sprints                                        | Aceita                                                                  |
| [0016](0016-biblioteca-de-icones.md)                       | Biblioteca de ícones: Phosphor (bold + fill) via Iconify no build      | Aceita (alterada por ADR-0026 e ADR-0059)                               |
| [0017](0017-zod-mini-nos-schemas-compartilhados.md)        | Zod Mini nos schemas compartilhados                                    | Aceita                                                                  |
| [0018](0018-deploy-com-dockerfile-e-painel-da-railway.md)  | Deploy com Dockerfile e configuração no painel da Railway              | Substituída por ADR-0062                                                |
| [0019](0019-padrao-de-commits.md)                          | Padrão de commits (Conventional Commits, escopo, inglês, sem co-autor) | Aceita                                                                  |
| [0020](0020-deploy-pela-cli-sem-github.md)                 | Deploy pela CLI da Railway, sem conectar o GitHub                      | Substituída por ADR-0062                                                |
| [0021](0021-aba-treinar-no-centro.md)                      | Aba Treinar destacada no centro da navegação                           | Aceita (alterada por ADR-0022)                                          |
| [0022](0022-abas-so-com-icone.md)                          | Abas da navegação só com ícone                                         | Aceita                                                                  |
| [0023](0023-modelo-de-dados.md)                            | Modelo de dados local-first                                            | Aceita (alterada por ADR-0028, ADR-0031, ADR-0037, ADR-0042 e ADR-0049) |
| [0024](0024-carga-por-lado-e-unilateral.md)                | Carga total, por lado ou unilateral                                    | Aceita                                                                  |
| [0025](0025-biblioteca-dentro-da-aba-fichas.md)            | Biblioteca de exercícios dentro da aba Fichas                          | Aceita                                                                  |
| [0026](0026-icones-de-musculo-e-equipamento.md)            | Ícones de grupo muscular e de equipamento                              | Aceita (alterada por ADR-0033 e ADR-0056)                               |
| [0027](0027-exercicios-personalizados.md)                  | Exercícios e variações personalizados                                  | Aceita                                                                  |
| [0028](0028-semanas-e-dias-da-semana.md)                   | Semanas do programa e dias da semana                                   | Aceita (alterada por ADR-0069)                                          |
| [0029](0029-editor-de-ficha.md)                            | Editor de ficha                                                        | Aceita (alterada por ADR-0030)                                          |
| [0030](0030-prescricao-por-exercicio.md)                   | Prescrição por exercício                                               | Aceita                                                                  |
| [0031](0031-regra-de-progressao.md)                        | Regra de progressão por exercício                                      | Aceita                                                                  |
| [0032](0032-modelos-sugeridos.md)                          | Modelos de programa sugeridos                                          | Aceita                                                                  |
| [0033](0033-icone-de-musculo-nos-programas.md)             | Ícone do grupo muscular nos exercícios de programas e modelos          | Aceita (alterada por ADR-0056)                                          |
| [0034](0034-voltar-no-cabecalho.md)                        | Botão de voltar no cabeçalho e logo à direita                          | Aceita (alterada por ADR-0051)                                          |
| [0035](0035-programa-ativo-e-treino-do-dia.md)             | Programa ativo e treino do dia                                         | Aceita (alterada por ADR-0042)                                          |
| [0036](0036-cronometro-do-treino.md)                       | Cronômetro do treino                                                   | Aceita                                                                  |
| [0037](0037-iniciar-e-retomar-sessao.md)                   | Iniciar e retomar a sessão de treino                                   | Aceita                                                                  |
| [0038](0038-tela-de-execucao-do-treino.md)                 | Tela de execução do treino                                             | Aceita (alterada por ADR-0041, ADR-0046 e ADR-0065)                     |
| [0039](0039-rpe-tipos-de-serie-e-notas-no-treino.md)       | RPE, tipos de série e notas no treino                                  | Aceita (alterada por ADR-0043)                                          |
| [0040](0040-timer-de-descanso-na-execucao.md)              | Timer de descanso na execução do treino                                | Aceita                                                                  |
| [0041](0041-aquecimento-e-anilhas.md)                      | Gerador de aquecimento e calculadora de anilhas                        | Aceita                                                                  |
| [0042](0042-finalizar-sessao-e-treino-pulado.md)           | Finalizar a sessão, resumo e treino pulado                             | Aceita (alterada por ADR-0065)                                          |
| [0043](0043-unidade-da-carga-na-linha-da-serie.md)         | Unidade da carga na linha da série                                     | Aceita                                                                  |
| [0044](0044-biblioteca-de-calculos.md)                     | Biblioteca de cálculos (e1RM, volume, tonelagem e arredondamento)      | Aceita                                                                  |
| [0045](0045-recordes.md)                                   | Recordes (PRs)                                                         | Aceita                                                                  |
| [0046](0046-sugestao-de-carga.md)                          | Sugestão de carga pela regra de progressão                             | Aceita                                                                  |
| [0047](0047-historico-e-calendario.md)                     | Histórico, calendário e correção de treinos passados                   | Aceita (alterada por ADR-0057)                                          |
| [0048](0048-graficos-de-progresso.md)                      | Gráficos de progresso                                                  | Aceita                                                                  |
| [0049](0049-metas-de-volume.md)                            | Metas de volume por grupo muscular                                     | Aceita                                                                  |
| [0050](0050-sincronizacao-entre-dispositivos.md)           | Sincronização entre dispositivos (servidor, protocolo e cliente)       | Substituída por ADR-0062                                                |
| [0051](0051-logo-no-centro-do-cabecalho.md)                | Logo no centro do cabeçalho e sem o ícone de sincronização             | Aceita                                                                  |
| [0052](0052-push-no-fim-do-descanso.md)                    | Web Push no fim do descanso                                            | Substituída por ADR-0062                                                |
| [0053](0053-backup-manual-em-json.md)                      | Backup manual em JSON                                                  | Aceita (alterada por ADR-0064)                                          |
| [0054](0054-nome-do-app-gymceratops.md)                    | Nome do app: Gymceratops                                               | Aceita                                                                  |
| [0055](0055-versao-para-pc-do-editor-de-fichas.md)         | Versão para PC do editor de fichas                                     | Aceita                                                                  |
| [0056](0056-caixas-minimalistas.md)                        | Caixas minimalistas                                                    | Aceita                                                                  |
| [0057](0057-historico-com-lista-e-calendario-recolhido.md) | Histórico com a lista dos últimos treinos e o calendário recolhido     | Aceita                                                                  |
| [0058](0058-um-programa-ativo-apos-sincronizar.md)         | Um só programa ativo depois de sincronizar                             | Aceita (alterada por ADR-0062)                                          |
| [0059](0059-tamanho-dos-alvos-de-toque.md)                 | Tamanho dos alvos de toque                                             | Aceita                                                                  |
| [0060](0060-animacoes-em-css-sem-motion.md)                | Animações em CSS, sem a biblioteca Motion                              | Aceita                                                                  |
| [0061](0061-validacao-da-serie-prescrita.md)               | Validação da série prescrita                                           | Aceita                                                                  |
| [0062](0062-app-so-local-no-cloudflare-pages.md)           | App só local, hospedado no Cloudflare Pages                            | Aceita (alterada por ADR-0063 e ADR-0064)                               |
| [0063](0063-worker-estatico-publicado-pelo-github.md)      | Worker só com arquivos estáticos, publicado pelo GitHub                | Aceita (alterada por ADR-0066)                                          |
| [0064](0064-sem-importacao-do-backup.md)                   | Sem importação do backup                                               | Aceita                                                                  |
| [0065](0065-atualizar-a-ficha-ao-finalizar.md)             | Atualizar a ficha com o treino feito                                   | Aceita                                                                  |
| [0066](0066-arquivo-ausente-responde-404.md)               | Arquivo ausente em `/assets` responde 404                              | Aceita                                                                  |
| [0067](0067-biblioteca-ampliada.md)                        | Biblioteca de exercícios ampliada                                      | Aceita                                                                  |
| [0068](0068-exercicios-aerobicos.md)                       | Exercícios aeróbicos                                                   | Aceita                                                                  |
| [0069](0069-repeticao-de-semanas.md)                       | Escolher as semanas que se repetem no programa                         | Aceita                                                                  |
| [0070](0070-aerobico-na-ficha.md)                          | Aeróbico na ficha, com meta                                            | Aceita                                                                  |
| [0071](0071-botoes-de-icone-sem-fundo.md)                  | Botões só de ícone sem fundo                                           | Aceita                                                                  |
