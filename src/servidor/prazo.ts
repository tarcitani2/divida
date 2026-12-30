const PRAZO = 45_000

/** Conta o tempo de quem precisa jogar e avisa quando ele acaba. */
export function criaPrazo(aoVencer: () => void) {
  let relogio: NodeJS.Timeout | undefined
  let vence: number | null = null
  return {
    /** milissegundos que faltam; nulo quando ninguém está sendo cobrado */
    falta: () => vence && vence - Date.now(),
    /** `animacao` é o que a pessoa ainda vai assistir antes de poder jogar; nulo para de cobrar */
    marca(animacao: number | null) {
      clearTimeout(relogio)
      vence = null
      if (animacao === null) return
      vence = Date.now() + PRAZO + animacao
      relogio = setTimeout(aoVencer, PRAZO + animacao)
    },
  }
}
