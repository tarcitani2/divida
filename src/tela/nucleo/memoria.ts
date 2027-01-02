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

/** Como esta aba entrou na sala. Celular recarrega a página sozinho, e ninguém quer digitar a senha de novo no meio da partida. Some quando a aba fecha. */
export interface Entrada {
  apelido: string
  senha: string
}
export function entradaDaAba(): Entrada | null {
  try {
    return JSON.parse(sessionStorage.getItem('entrada') ?? 'null') as Entrada | null
  } catch {
    return null
  }
}
export function guardaEntrada(e: Entrada | null) {
  try {
    if (e) sessionStorage.setItem('entrada', JSON.stringify(e))
    else sessionStorage.removeItem('entrada')
  } catch {
    // sem armazenamento, a pessoa digita de novo
  }
}
