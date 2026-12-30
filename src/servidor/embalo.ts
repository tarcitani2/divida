const RITMO = 100
const GANHO = 0.2

/** Os toques de todos na mesma animação de loading. Cai pela metade a cada segundo. */
export function criaEmbalo(avisa: (v: number) => void) {
  let v = 0
  let antes = 0
  let marcado: NodeJS.Timeout | undefined
  return {
    /** Dividido pela raiz do número de pessoas: 12 não chegam ao máximo num instante. */
    soma(toques: number, pessoas: number) {
      const agora = Date.now()
      v *= 0.5 ** ((agora - antes) / 1000)
      antes = agora
      v = Math.min(1, v + ((GANHO * toques) / Math.sqrt(pessoas)) * (1.15 - v))
      marcado ??= setTimeout(() => {
        marcado = undefined
        avisa(v)
      }, RITMO)
    },
  }
}
