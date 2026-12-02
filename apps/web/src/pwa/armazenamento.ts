// Pede ao navegador para não apagar os dados locais por falta de espaço (ADR-0005).
// No Chrome do Android, costuma ser concedido para PWAs instalados.

export async function pedirArmazenamentoPersistente(): Promise<boolean | null> {
  if (!navigator.storage?.persist) return null
  try {
    if (await navigator.storage.persisted()) return true
    return await navigator.storage.persist()
  } catch {
    return null
  }
}

export async function armazenamentoPersistente(): Promise<boolean | null> {
  if (!navigator.storage?.persisted) return null
  try {
    return await navigator.storage.persisted()
  } catch {
    return null
  }
}
