/** O que fica guardado neste aparelho. Sem armazenamento, vale só até fechar. */
const solto = new Map<string, string>()
export const le = (nome: string) => {
  try {
    return localStorage.getItem(nome)
  } catch {
    return solto.get(nome) ?? null
  }
}
export const grava = (nome: string, valor: string) => {
  try {
    localStorage.setItem(nome, valor)
  } catch {
    solto.set(nome, valor)
  }
}

/** Prova de que é a mesma pessoa voltando. */
export function minhaChave() {
  let chave = le('chave')
  if (!chave) {
    // randomUUID não existe em página sem https, como a do link da rede de casa
    chave = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('')
    grava('chave', chave)
  }
  return chave
}
export const meuApelido = () => le('apelido') ?? ''
export const lembraApelido = (apelido: string) => grava('apelido', apelido)
