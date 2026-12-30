import type { Resultado } from '../../contratos/partida.ts'

/** Um degrau do pódio. Tempos em segundos desde o começo da cerimônia. */
export interface Passo {
  lugar: number
  quem: string[]
  /** o holofote sai procurando, para em alguém, a pessoa salta e cai no degrau */
  inicio: number
  acha: number
  salto: number
  cai: number
  engano?: { quem: string; acha: number }
}

const [ABERTURA, PROCURA, RESPIRO, ENGANO] = [2.7, 2.5, 2.5, 3.6]

/** Quando cada um é revelado. Nada aqui aparece na tela antes da hora. */
export function criaRoteiro(resultado: Resultado[]) {
  const lugares = [...new Set(resultado.map((r) => r.lugar))].filter((l) => l <= 3).sort((a, b) => b - a)
  const ultimo = resultado.at(-1)!
  const passos: Passo[] = []
  let agora = ABERTURA
  for (const lugar of lugares) {
    const quem = resultado.filter((r) => r.lugar === lugar).map((r) => r.jogador)
    const parou = agora + PROCURA
    const engana = lugar === 1 && resultado.length > 3 && ultimo.lugar > 3
    const acha = engana ? parou + ENGANO : parou
    const salto = acha + (lugar === 1 ? 1.25 : 0.55)
    const cai = salto + 0.75
    passos.push({ lugar, quem, inicio: agora, acha, salto, cai, ...(engana && { engano: { quem: ultimo.jogador, acha: parou } }) })
    agora = cai + RESPIRO
  }
  return { passos, fim: passos.at(-1)!.cai }
}
export type Roteiro = ReturnType<typeof criaRoteiro>
