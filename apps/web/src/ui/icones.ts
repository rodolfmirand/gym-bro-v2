// Único ponto de import de ícones do app (ADR-0016).
// Coleção Phosphor via unplugin-icons: `bold` é o padrão, `fill` é o estado ativo.
// Exceção: equipamentos vêm do Iconoven, que tem itens de academia que o Phosphor não tem (ADR-0026).
// Use sempre os nomes semânticos daqui; nunca importe `~icons/...` em outro arquivo.

// Navegação
export { default as IconeTreinar } from '~icons/ph/barbell-bold'
export { default as IconeTreinarAtivo } from '~icons/ph/barbell-fill'
export { default as IconeFichas } from '~icons/ph/clipboard-text-bold'
export { default as IconeFichasAtivo } from '~icons/ph/clipboard-text-fill'
export { default as IconeHistorico } from '~icons/ph/calendar-blank-bold'
export { default as IconeHistoricoAtivo } from '~icons/ph/calendar-blank-fill'
export { default as IconeProgresso } from '~icons/ph/chart-line-up-bold'
export { default as IconeProgressoAtivo } from '~icons/ph/chart-line-up-fill'
export { default as IconeAjustes } from '~icons/ph/gear-bold'
export { default as IconeAjustesAtivo } from '~icons/ph/gear-fill'

// Ações
export { default as IconeMais } from '~icons/ph/plus-bold'
export { default as IconeMenos } from '~icons/ph/minus-bold'
export { default as IconeFechar } from '~icons/ph/x-bold'
export { default as IconeConfirmar } from '~icons/ph/check-bold'
export { default as IconeVoltar } from '~icons/ph/caret-left-bold'
export { default as IconeAvancar } from '~icons/ph/caret-right-bold'
export { default as IconeAtualizar } from '~icons/ph/arrow-clockwise-bold'
export { default as IconeBusca } from '~icons/ph/magnifying-glass-bold'
export { default as IconeLimpar } from '~icons/ph/x-circle-fill'
export { default as IconeRemover } from '~icons/ph/trash-bold'
export { default as IconeEditar } from '~icons/ph/pencil-simple-bold'
export { default as IconeArquivar } from '~icons/ph/archive-bold'
export { default as IconeRestaurar } from '~icons/ph/arrow-counter-clockwise-bold'
export { default as IconeVariacao } from '~icons/ph/git-fork-bold'
export { default as IconeMostrar } from '~icons/ph/eye-bold'
export { default as IconeOcultar } from '~icons/ph/eye-slash-bold'
export { default as IconeMenu } from '~icons/ph/dots-three-vertical-bold'
export { default as IconeArrastar } from '~icons/ph/dots-six-vertical-bold'
export { default as IconeDuplicar } from '~icons/ph/copy-bold'
export { default as IconeNota } from '~icons/ph/note-pencil-bold'
export { default as IconeSubir } from '~icons/ph/arrow-up-bold'
export { default as IconeDescer } from '~icons/ph/arrow-down-bold'
export { default as IconeJuntar } from '~icons/ph/link-simple-bold'
export { default as IconeSeparar } from '~icons/ph/link-break-bold'
export { default as IconeCopiarSemanas } from '~icons/ph/arrows-clockwise-bold'
export { default as IconeSelecionado } from '~icons/ph/check-circle-fill'
export { default as IconeNaoSelecionado } from '~icons/ph/circle-bold'

// Treino
export { default as IconeExercicios } from '~icons/ph/books-bold'
export { default as IconeModelo } from '~icons/ph/sparkle-bold'
export { default as IconeTimer } from '~icons/ph/timer-bold'
export { default as IconeRecorde } from '~icons/ph/trophy-bold'
export { default as IconeRecordeAtivo } from '~icons/ph/trophy-fill'
export { default as IconeSerieConcluida } from '~icons/ph/check-circle-fill'
export { default as IconeSeriePendente } from '~icons/ph/circle-bold'

// Estado e sistema
export { default as IconeSincronizado } from '~icons/ph/cloud-check-bold'
export { default as IconeOffline } from '~icons/ph/cloud-slash-bold'
export { default as IconeChave } from '~icons/ph/key-bold'
export { default as IconeAviso } from '~icons/ph/warning-bold'
export { default as IconeInfo } from '~icons/ph/info-bold'
export { default as IconeComponentes } from '~icons/ph/squares-four-bold'
export { default as IconeArmazenamento } from '~icons/ph/database-bold'

// Equipamento (Iconoven, traço 1,5 engrossado com a classe `traco-forte`; ADR-0026)
export { default as IconeEquipBarra } from '~icons/iconoven/barbell'
export { default as IconeEquipHalteres } from '~icons/iconoven/dumbbell'
export { default as IconeEquipKettlebell } from '~icons/iconoven/kettlebell'
export { default as IconeEquipMaquina } from '~icons/iconoven/lever-pulley'
export { default as IconeEquipPolia } from '~icons/iconoven/hanging-weight'
export { default as IconeEquipSmith } from '~icons/iconoven/squat-rack'
export { default as IconeEquipPesoCorporal } from '~icons/iconoven/pull-up-bar'
export { default as IconeEquipElastico } from '~icons/iconoven/skipping-rope'
export { default as IconeEquipOutro } from '~icons/ph/dots-three-circle-bold'
